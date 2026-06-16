import { DrizzleService } from '../../core/drizzle/drizzle.service';
import { auditEvents } from '../../core/drizzle/schema';
import { OnHook, type HookHandler } from '../../core/hooks';
import { SubmissionStartedHook } from './submission-started.hook';

// ts shows error, due to `unknown` in Constructor type; still builds and works
// did not want to change code I did not create for this task
@OnHook(SubmissionStartedHook)
export class WriteSubmissionAudit implements HookHandler<SubmissionStartedHook> {
  constructor(private readonly db: DrizzleService) {}
  async handle(event: SubmissionStartedHook): Promise<void> {
    await this.db.tx.insert(auditEvents).values({
      kind: 'submission.started',
      payload: {
        submissionId: event.submissionId,
        surveyId: event.surveyId,
        teamMember: event.teamMember,
      },
    });
  }
}
