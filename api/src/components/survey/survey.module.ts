import { Module } from '@nestjs/common';
import { SubmissionModule } from '../submission/submission.module';
import { SurveyRepository } from './survey.repository';
import { SurveyResolver } from './survey.resolver';
import { SurveyService } from './survey.service';

@Module({
  imports: [SubmissionModule],
  providers: [SurveyResolver, SurveyService, SurveyRepository],
  exports: [SurveyService],
})
export class SurveyModule {}
