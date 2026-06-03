import { Module } from '@nestjs/common';

/**
 * Your task lives here.
 *
 * Build out the Submission domain by following the Survey domain as a reference:
 *
 *   ../survey/
 *     dto/                          // Submission @ObjectType, StartSubmissionInput
 *     submission.repository.ts      // returns UnsecuredDto<Submission>
 *     submission.service.ts         // orchestrates, fires SubmissionStartedHook
 *     submission.resolver.ts        // startSubmission, finalizeSubmission, submissions, etc.
 *
 * Plus:
 *   - The `submissions` table in src/core/drizzle/schema.ts and a new migration
 *     file in src/core/drizzle/migrations/
 *   - A SubmissionStartedHook event class + a handler (decorated with @OnHook)
 *     that writes an audit_events row
 *   - A survey.activeDraft @ResolveField on SurveyResolver (or a separate
 *     SurveyFieldsResolver)
 *
 * See the root README.md for the full brief.
 */
@Module({
  providers: [],
})
export class SubmissionModule {}
