import { YogaDriver, type YogaDriverConfig } from '@graphql-yoga/nestjs';
import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { GraphQLModule } from '@nestjs/graphql';
import { join } from 'node:path';
import { SubmissionModule } from './components/submission/submission.module';
import { SurveyModule } from './components/survey/survey.module';
import { DrizzleModule } from './core/drizzle/drizzle.module';
import { DrizzleTransactionalMutationsInterceptor } from './core/drizzle/transactional-mutations.interceptor';
import { HooksModule } from './core/hooks/hooks.module';

@Module({
  imports: [
    GraphQLModule.forRoot<YogaDriverConfig>({
      driver: YogaDriver,
      autoSchemaFile: join(process.cwd(), 'src/schema.graphql'),
      sortSchema: true,
      graphiql: true,
    }),
    DrizzleModule,
    HooksModule,
    SurveyModule,
    SubmissionModule,
  ],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: DrizzleTransactionalMutationsInterceptor,
    },
  ],
})
export class AppModule {}
