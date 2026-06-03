import { Field, InputType } from '@nestjs/graphql';

@InputType()
export class CreateSurveyInput {
  @Field()
  name: string;

  @Field()
  category: string;

  @Field()
  code: string;
}
