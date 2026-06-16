import { Field, ID, ObjectType } from '@nestjs/graphql';
import { Survey } from '../../survey/dto';

@ObjectType()
export class Submission {
  @Field(() => ID)
  id: string;

  @Field(() => Survey)
  survey: Survey;

  @Field()
  teamMember: string;

  @Field()
  dueDate: Date;

  @Field(() => Date, { nullable: true })
  finalizedAt: Date | null;

  @Field()
  createdAt: Date;
}
