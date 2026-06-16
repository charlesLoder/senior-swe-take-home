import { Injectable } from '@nestjs/common';
import { Hooks } from '../../core/hooks';
import type { StartSubmissionInput, Submission } from './dto';
import { SubmissionStartedHook } from './submission-started.hook';
import { SubmissionRepository } from './submission.repository';

@Injectable()
export class SubmissionService {
  constructor(
    private readonly repo: SubmissionRepository,
    private readonly hooks: Hooks,
  ) {}

  async create(input: StartSubmissionInput): Promise<Submission> {
    const submission = await this.repo.create(input);
    await this.hooks.run(
      new SubmissionStartedHook(
        submission.id,
        input.surveyId,
        input.teamMember,
      ),
    );
    return submission;
  }

  async readOne(submissionId: string): Promise<Submission> {
    return this.repo.readOne(submissionId);
  }

  async list(): Promise<Submission[]> {
    return this.repo.list();
  }

  async finalize(submissionId: string): Promise<Submission> {
    return this.repo.finalize(submissionId);
  }

  async findActiveDraft(surveyId: string): Promise<Submission | null> {
    return this.repo.findActiveDraft(surveyId);
  }

  async findAllBySurveyId(surveyId: string): Promise<Submission[]> {
    return this.repo.findAllBySurveyId(surveyId);
  }
}
