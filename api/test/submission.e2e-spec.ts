import 'dotenv/config';
import { Test } from '@nestjs/testing';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import postgres from 'postgres';
import { AppModule } from '../src/app.module';

/**
 * This file is the spec for your Submission feature. The README enumerates the
 * GraphQL surface in prose; these tests pin it down concretely. Your job is to
 * make every test in this file pass. You are not expected to add tests of your
 * own; feel free to write extras for your own verification, but only the
 * shipped tests are evaluated.
 *
 * Test ordering note: tests are independent (each truncates and re-seeds the
 * surveys table in `beforeEach`). If you see "happy path" fail and the others
 * also fail in odd ways, fix the happy path first — many downstream
 * assertions assume `startSubmission` works at the mutation level.
 */

const gql = async (
  app: NestFastifyApplication,
  query: string,
  variables?: Record<string, unknown>,
) => {
  const res = await app.inject({
    method: 'POST',
    url: '/graphql',
    payload: { query, variables },
    headers: { 'content-type': 'application/json' },
  });
  return res.json() as {
    data?: Record<string, { id: string; [key: string]: unknown }>;
    errors?: Array<{ message: string }>;
  };
};

describe('Submission (e2e)', () => {
  let app: NestFastifyApplication;
  let sql: ReturnType<typeof postgres>;
  let surveyId: string;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication<NestFastifyApplication>(
      new FastifyAdapter(),
    );
    await app.init();
    await app.getHttpAdapter().getInstance().ready();
    sql = postgres(process.env.DATABASE_URL!, { max: 1 });

    // Defensive: a previous crashed run could have left the rollback test's
    // trigger installed. Clean it up so the audit-row tests can write.
    await sql`DROP TRIGGER IF EXISTS test_audit_fail ON audit_events`;
    await sql`DROP FUNCTION IF EXISTS test_fail_audit_insert()`;
  });

  beforeEach(async () => {
    // CASCADE handles cleanup of submissions once the candidate's FK is in
    // place. audit_events doesn't FK to anything so it's truncated directly.
    await sql`TRUNCATE TABLE audit_events, surveys RESTART IDENTITY CASCADE`;

    const createRes = await gql(
      app,
      `mutation ($input: CreateSurveyInput!) {
         createSurvey(input: $input) { id }
       }`,
      { input: { name: 'Test Survey', category: 'health', code: 'TEST-001' } },
    );
    surveyId = createRes.data!.createSurvey.id;
  });

  afterAll(async () => {
    if (sql) await sql`TRUNCATE TABLE audit_events, surveys RESTART IDENTITY CASCADE`;
    await sql?.end();
    await app?.close();
  });

  const startSubmission = (vars: {
    surveyId: string;
    teamMember: string;
    dueDate: string;
  }) =>
    gql(
      app,
      `mutation ($input: StartSubmissionInput!) {
         startSubmission(input: $input) { id }
       }`,
      { input: vars },
    );

  const finalizeSubmission = (submissionId: string) =>
    gql(
      app,
      `mutation ($submissionId: ID!) {
         finalizeSubmission(submissionId: $submissionId) { id finalizedAt }
       }`,
      { submissionId },
    );

  it('starts a submission and writes the audit row', async () => {
    const res = await startSubmission({
      surveyId,
      teamMember: 'alice',
      dueDate: '2026-06-01',
    });
    expect(res.errors).toBeUndefined();
    const submissionId = res.data!.startSubmission.id;
    expect(submissionId).toBeTruthy();

    const audits = await sql<
      Array<{ kind: string; payload: Record<string, unknown> }>
    >`SELECT kind, payload FROM audit_events WHERE kind = 'submission.started'`;
    expect(audits).toHaveLength(1);
    expect(audits[0].payload).toMatchObject({
      submissionId,
      surveyId,
      teamMember: 'alice',
    });
  });

  it('blocks a second open draft for the same (survey, team_member)', async () => {
    const first = await startSubmission({
      surveyId,
      teamMember: 'alice',
      dueDate: '2026-06-01',
    });
    expect(first.errors).toBeUndefined();

    const second = await startSubmission({
      surveyId,
      teamMember: 'alice',
      dueDate: '2026-06-02',
    });
    expect(second.errors).toBeDefined();
  });

  it('allows separate team members to have open drafts on the same survey', async () => {
    const alice = await startSubmission({
      surveyId,
      teamMember: 'alice',
      dueDate: '2026-06-01',
    });
    expect(alice.errors).toBeUndefined();

    const bob = await startSubmission({
      surveyId,
      teamMember: 'bob',
      dueDate: '2026-06-02',
    });
    expect(bob.errors).toBeUndefined();
  });

  it('allows a new draft once the previous is finalized', async () => {
    const first = await startSubmission({
      surveyId,
      teamMember: 'alice',
      dueDate: '2026-06-01',
    });
    expect(first.errors).toBeUndefined();
    const firstId = first.data!.startSubmission.id;

    const finalized = await finalizeSubmission(firstId);
    expect(finalized.errors).toBeUndefined();
    expect(finalized.data!.finalizeSubmission.finalizedAt).not.toBeNull();

    const second = await startSubmission({
      surveyId,
      teamMember: 'alice',
      dueDate: '2026-06-02',
    });
    expect(second.errors).toBeUndefined();
  });

  /**
   * Proves the hook handler runs inside the mutation transaction.
   *
   * Mechanism: install a Postgres BEFORE-INSERT trigger on audit_events that
   * always raises. When the candidate's hook handler tries to INSERT INTO
   * audit_events, the trigger fires and the handler throws. If the handler
   * is wired correctly (using the tx-aware `db.tx` client inside `Hooks.run`,
   * which runs inside the mutation's `inTx`), the throw rolls back the entire
   * mutation tx — and the submission row is gone.
   *
   * If the handler runs OUTSIDE the tx (e.g. opens its own connection, or
   * runs after the mutation commits), the submission row will persist even
   * though the audit insert failed, and the assertion below fails.
   */
  it('rolls back the submission insert when the audit write fails', async () => {
    await sql`CREATE OR REPLACE FUNCTION test_fail_audit_insert() RETURNS trigger AS $$
      BEGIN
        RAISE EXCEPTION 'test-induced audit failure';
      END;
    $$ LANGUAGE plpgsql`;
    await sql`CREATE TRIGGER test_audit_fail BEFORE INSERT ON audit_events
              FOR EACH ROW EXECUTE FUNCTION test_fail_audit_insert()`;

    try {
      const res = await startSubmission({
        surveyId,
        teamMember: 'alice',
        dueDate: '2026-06-01',
      });
      expect(res.errors).toBeDefined();

      const submissions = await sql`SELECT * FROM submissions WHERE survey_id = ${surveyId}`;
      expect(submissions).toHaveLength(0);
    } finally {
      await sql`DROP TRIGGER IF EXISTS test_audit_fail ON audit_events`;
      await sql`DROP FUNCTION IF EXISTS test_fail_audit_insert()`;
    }
  });
});
