import { Injectable, NotFoundException } from '@nestjs/common';
import { eq, InferSelectModel } from 'drizzle-orm';
import { generateId } from '../../core/common/id';
import type { UnsecuredDto } from '../../core/common/unsecured-dto';
import { DrizzleService } from '../../core/drizzle/drizzle.service';
import { submissions, surveys } from '../../core/drizzle/schema';
import type { StartSubmissionInput, Submission } from './dto';

@Injectable()
export class SubmissionRepository {
  constructor(private readonly db: DrizzleService) {}

  #mapFields(
    submission: InferSelectModel<typeof submissions> & {
      survey: InferSelectModel<typeof surveys>;
    },
  ): UnsecuredDto<Submission> {
    return {
      id: submission.id,
      survey: submission.survey,
      teamMember: submission.team_member,
      dueDate: submission.due_date,
      finalizedAt: submission.finalized_at,
      createdAt: submission.created_at,
    };
  }

  async create(input: StartSubmissionInput): Promise<UnsecuredDto<Submission>> {
    const [row] = await this.db.tx
      .insert(submissions)
      .values({
        id: generateId(),
        survey_id: input.surveyId,
        team_member: input.teamMember,
        due_date: input.dueDate,
        finalized_at: null,
      })
      .returning();

    return await this.readOne(row.id);
  }

  async readOne(id: string): Promise<UnsecuredDto<Submission>> {
    const submission = await this.db.tx.query.submissions.findFirst({
      where: eq(submissions.id, id),
      with: {
        survey: true,
      },
    });

    if (!submission) {
      throw new NotFoundException(`Submission ${id} not found`);
    }

    return this.#mapFields(submission);
  }

  async list(): Promise<Array<UnsecuredDto<Submission>>> {
    const submissions = await this.db.tx.query.submissions.findMany({
      with: {
        survey: true,
      },
    });

    return submissions.map((submission) => this.#mapFields(submission));
  }

  async finalize(id: string): Promise<UnsecuredDto<Submission>> {
    const [row] = await this.db.tx
      .update(submissions)
      .set({ finalized_at: new Date() })
      .where(eq(submissions.id, id))
      .returning();

    return await this.readOne(row.id);
  }

  async findActiveDraft(
    surveyId: string,
  ): Promise<UnsecuredDto<Submission> | null> {
    const submission = await this.db.tx.query.submissions.findFirst({
      where: (submission, { and, isNull }) =>
        and(
          eq(submission.survey_id, surveyId),
          isNull(submission.finalized_at),
        ),
      with: {
        survey: true,
      },
    });

    if (!submission) {
      return null;
    }

    return this.#mapFields(submission);
  }

  async findAllBySurveyId(
    surveyId: string,
  ): Promise<Array<UnsecuredDto<Submission>>> {
    const submissions = await this.db.tx.query.submissions.findMany({
      where: (submission) => eq(submission.survey_id, surveyId),
      with: {
        survey: true,
      },
    });

    return submissions.map((submission) => this.#mapFields(submission));
  }
}
