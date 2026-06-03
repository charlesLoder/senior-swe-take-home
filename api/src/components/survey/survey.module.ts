import { Module } from '@nestjs/common';
import { SurveyResolver } from './survey.resolver';
import { SurveyService } from './survey.service';
import { SurveyRepository } from './survey.repository';

@Module({
  providers: [SurveyResolver, SurveyService, SurveyRepository],
  exports: [SurveyService],
})
export class SurveyModule {}
