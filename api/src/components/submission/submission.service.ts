import { Injectable } from '@nestjs/common';
import { Hooks } from '../../core/hooks/hooks.service';
import { SubmissionRepository } from './submission.repository';
import { SubmissionStartedHook } from './submission-started.hook';
import type { Submission, StartSubmissionInput } from './dto';
import type { ID } from '../../core/common/id';
import { SurveyService } from '../survey/survey.service';

@Injectable()
export class SubmissionService {
  constructor(
    private readonly repo: SubmissionRepository,
    private readonly hooks: Hooks,
    private readonly surveyService: SurveyService,
  ) {}

  async start(input: StartSubmissionInput): Promise<Submission> {
    const submission = await this.repo.create(input);

    await this.hooks.run(
      new SubmissionStartedHook(
        submission.id,
        submission.surveyId,
        submission.teamMember,
      ),
    );

    return {
      ...submission,
      survey: await this.surveyService.readOne(submission.surveyId),
    };
  }

  async finalize(submissionId: ID): Promise<Submission> {
    const submission = await this.repo.finalize(submissionId);
    return {
      ...submission,
      survey: await this.surveyService.readOne(submission.surveyId),
    };
  }

  async list(surveyId?: string): Promise<Submission[]> {
    const rows = surveyId
      ? await this.repo.findBySurvey(surveyId)
      : await this.repo.listAll();
    return await Promise.all(
      rows.map(async (r) => ({
        ...r,
        survey: await this.surveyService.readOne(r.surveyId),
      })),
    );
  }

  async findOpenDraft(
    surveyId: string,
    teamMember: string,
  ): Promise<Submission | null> {
    const row = await this.repo.findOpenDraft(surveyId, teamMember);
    if (!row) return null;
    return {
      ...row,
      survey: await this.surveyService.readOne(row.surveyId),
    };
  }
}
