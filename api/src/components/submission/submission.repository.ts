import { Injectable, NotFoundException } from '@nestjs/common';
import { and, eq, isNull } from 'drizzle-orm';
import { DrizzleService } from '../../core/drizzle/drizzle.service';
import { submissions } from '../../core/drizzle/schema';
import type { UnsecuredDto } from '../../core/common/unsecured-dto';
import { generateId, type ID } from '../../core/common/id';
import type { Submission } from './dto';

@Injectable()
export class SubmissionRepository {
  constructor(private readonly db: DrizzleService) {}

  async create(data: {
    surveyId: string;
    teamMember: string;
    dueDate: string;
  }): Promise<UnsecuredDto<Submission>> {
    const [row] = await this.db.tx
      .insert(submissions)
      .values({
        id: generateId(),
        surveyId: data.surveyId,
        teamMember: data.teamMember,
        dueDate: data.dueDate,
      })
      .returning();
    return row;
  }

  async readOne(id: ID): Promise<UnsecuredDto<Submission>> {
    const [row] = await this.db.tx
      .select()
      .from(submissions)
      .where(eq(submissions.id, id))
      .limit(1);
    if (!row) throw new NotFoundException(`Submission ${id} not found`);
    return row;
  }

  async findBySurvey(
    surveyId: string,
  ): Promise<Array<UnsecuredDto<Submission>>> {
    return await this.db.tx
      .select()
      .from(submissions)
      .where(eq(submissions.surveyId, surveyId));
  }

  async listAll(): Promise<Array<UnsecuredDto<Submission>>> {
    return await this.db.tx.select().from(submissions);
  }

  async findOpenDraft(
    surveyId: string,
    teamMember: string,
  ): Promise<UnsecuredDto<Submission> | null> {
    const [row] = await this.db.tx
      .select()
      .from(submissions)
      .where(
        and(
          eq(submissions.surveyId, surveyId),
          eq(submissions.teamMember, teamMember),
          isNull(submissions.finalizedAt),
        ),
      )
      .limit(1);
    return row ?? null;
  }

  async finalize(id: ID): Promise<UnsecuredDto<Submission>> {
    const [row] = await this.db.tx
      .update(submissions)
      .set({ finalizedAt: new Date() })
      .where(eq(submissions.id, id))
      .returning();
    if (!row) throw new NotFoundException(`Submission ${id} not found`);
    return row;
  }
}
