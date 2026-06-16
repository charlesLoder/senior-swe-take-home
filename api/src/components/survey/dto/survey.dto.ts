import { Field, ID, ObjectType } from '@nestjs/graphql';
import { Submission } from '../../submission/dto';

@ObjectType()
export class Survey {
  @Field(() => ID)
  id: string;

  @Field()
  name: string;

  @Field()
  category: string;

  @Field()
  code: string;

  @Field()
  createdAt: Date;

  @Field(() => Submission, { nullable: true })
  activeDraft?: Submission;
}
