import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { SurveyService } from './survey.service';
import { Survey, CreateSurveyInput } from './dto';

/**
 * Resolvers are thin: parse args, call service, return result.
 * No business logic, no repo calls.
 */
@Resolver(() => Survey)
export class SurveyResolver {
  constructor(private readonly service: SurveyService) {}

  @Query(() => [Survey])
  async surveys(): Promise<Survey[]> {
    return await this.service.list();
  }

  @Query(() => Survey)
  async survey(@Args('id', { type: () => ID }) id: string): Promise<Survey> {
    return await this.service.readOne(id);
  }

  @Mutation(() => Survey)
  async createSurvey(
    @Args('input') input: CreateSurveyInput,
  ): Promise<Survey> {
    return await this.service.create(input);
  }
}
