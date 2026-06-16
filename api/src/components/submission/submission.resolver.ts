import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { SubmissionService } from './submission.service';
import { Submission, StartSubmissionInput } from './dto';

@Resolver(() => Submission)
export class SubmissionResolver {
  constructor(private readonly service: SubmissionService) {}

  @Query(() => [Submission])
  async submissions(
    @Args('surveyId', { type: () => ID, nullable: true }) surveyId?: string,
  ): Promise<Submission[]> {
    return await this.service.list(surveyId);
  }

  @Mutation(() => Submission)
  async startSubmission(
    @Args('input') input: StartSubmissionInput,
  ): Promise<Submission> {
    return await this.service.start(input);
  }

  @Mutation(() => Submission)
  async finalizeSubmission(
    @Args('submissionId', { type: () => ID }) submissionId: string,
  ): Promise<Submission> {
    return await this.service.finalize(submissionId);
  }
}
