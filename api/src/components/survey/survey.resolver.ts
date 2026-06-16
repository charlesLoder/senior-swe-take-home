import {
  Args,
  ID,
  Mutation,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { SubmissionService } from '../submission/submission.service';
import { CreateSurveyInput, Survey } from './dto';
import { SurveyService } from './survey.service';

/**
 * Resolvers are thin: parse args, call service, return result.
 * No business logic, no repo calls.
 */
@Resolver(() => Survey)
export class SurveyResolver {
  constructor(
    private readonly service: SurveyService,
    private readonly submissionService: SubmissionService,
  ) {}

  @Query(() => [Survey])
  async surveys(): Promise<Survey[]> {
    return await this.service.list();
  }

  @Query(() => Survey)
  async survey(@Args('id', { type: () => ID }) id: string): Promise<Survey> {
    return await this.service.readOne(id);
  }

  @Mutation(() => Survey)
  async createSurvey(@Args('input') input: CreateSurveyInput): Promise<Survey> {
    return await this.service.create(input);
  }

  @ResolveField()
  async activeDraft(@Parent() survey: Survey) {
    return await this.submissionService.findActiveDraft(survey.id);
  }
}
