import { Field, ID, InputType } from '@nestjs/graphql';

@InputType()
export class StartSubmissionInput {
  @Field(() => ID)
  surveyId: string;

  @Field()
  teamMember: string;

  @Field(() => Date)
  dueDate: Date;
}
