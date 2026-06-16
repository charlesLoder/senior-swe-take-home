import { Field, ID, ObjectType } from '@nestjs/graphql';
import { Survey } from '../../survey/dto/survey.dto';

@ObjectType()
export class Submission {
  @Field(() => ID)
  id: string;

  @Field(() => Survey)
  survey: Survey;

  @Field()
  teamMember: string;

  @Field()
  dueDate: string;

  @Field({ nullable: true })
  finalizedAt?: Date;
}
