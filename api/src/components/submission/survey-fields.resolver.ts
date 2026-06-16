import { ResolveField, Resolver } from '@nestjs/graphql';
import { Survey } from '../survey/dto/survey.dto';
import { SubmissionService } from './submission.service';
import { Submission } from './dto';

@Resolver(() => Survey)
export class SurveyFieldsResolver {
  constructor(private readonly service: SubmissionService) {}

  @ResolveField(() => Submission, { nullable: true })
  async activeDraft(parent: Survey): Promise<Submission | null> {
    return await this.service.findOpenDraft(parent.id, 'alice');
  }
}
