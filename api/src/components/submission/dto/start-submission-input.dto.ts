import { Field, InputType } from '@nestjs/graphql';

@InputType()
export class StartSubmissionInput {
  @Field()
  surveyId: string;

  @Field()
  teamMember: string;

  @Field()
  dueDate: string;
}
