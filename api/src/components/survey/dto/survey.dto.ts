import { Field, ID, ObjectType } from '@nestjs/graphql';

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
}
