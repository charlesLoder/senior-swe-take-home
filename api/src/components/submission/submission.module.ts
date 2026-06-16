import { Module } from '@nestjs/common';
import { SubmissionResolver } from './submission.resolver';
import { SubmissionService } from './submission.service';
import { SubmissionRepository } from './submission.repository';
import { SurveyFieldsResolver } from './survey-fields.resolver';
import { WriteSubmissionAuditHandler } from './write-submission-audit.handler';
import { SurveyModule } from '../survey/survey.module';

@Module({
  imports: [SurveyModule],
  providers: [
    SubmissionResolver,
    SubmissionService,
    SubmissionRepository,
    SurveyFieldsResolver,
    WriteSubmissionAuditHandler,
  ],
})
export class SubmissionModule {}
