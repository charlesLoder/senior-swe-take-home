import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { StartSubmissionInput, Submission } from './dto';
import { SubmissionService } from './submission.service';

@Resolver(() => Submission)
export class SubmissionResolver {
  constructor(private readonly service: SubmissionService) {}

  @Query(() => [Submission])
  async submissions(
    @Args('surveyId', { type: () => ID, nullable: true }) surveyId?: string,
  ): Promise<Submission[]> {
    return surveyId
      ? await this.service.findAllBySurveyId(surveyId)
      : await this.service.list();
  }

  @Mutation(() => Submission)
  async startSubmission(
    @Args('input') input: StartSubmissionInput,
  ): Promise<Submission> {
    return await this.service.create(input);
  }

  @Mutation(() => Submission)
  async finalizeSubmission(
    @Args('submissionId', { type: () => ID }) id: string,
  ): Promise<Submission> {
    return await this.service.finalize(id);
  }
}
