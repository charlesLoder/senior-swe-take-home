import 'dotenv/config';
import { Test } from '@nestjs/testing';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import postgres from 'postgres';
import { AppModule } from '../src/app.module';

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
  return res.json() as { data?: unknown; errors?: Array<{ message: string }> };
};

describe('Survey (e2e)', () => {
  let app: NestFastifyApplication;
  let sql: ReturnType<typeof postgres>;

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
  });

  beforeEach(async () => {
    await sql`TRUNCATE TABLE audit_events, surveys RESTART IDENTITY CASCADE`;
  });

  afterAll(async () => {
    if (sql) await sql`TRUNCATE TABLE audit_events, surveys RESTART IDENTITY CASCADE`;
    await sql?.end();
    await app?.close();
  });

  it('creates a survey and lists it', async () => {
    const create = await gql(
      app,
      `mutation ($input: CreateSurveyInput!) {
         createSurvey(input: $input) { id name category code }
       }`,
      { input: { name: 'Test Survey', category: 'health', code: 'TEST-001' } },
    );
    expect(create.errors).toBeUndefined();

    const list = await gql(app, `{ surveys { id name code } }`);
    expect(list.errors).toBeUndefined();
    const surveys = (list.data as { surveys: Array<{ code: string }> }).surveys;
    expect(surveys).toHaveLength(1);
    expect(surveys[0].code).toBe('TEST-001');
  });
});
