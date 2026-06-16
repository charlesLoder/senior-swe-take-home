import { DrizzleService } from '../../core/drizzle/drizzle.service';
import { auditEvents } from '../../core/drizzle/schema';
import { OnHook, type HookHandler } from '../../core/hooks/on-hook.decorator';
import { SubmissionStartedHook } from './submission-started.hook';

@OnHook(SubmissionStartedHook)
export class WriteSubmissionAuditHandler
  implements HookHandler<SubmissionStartedHook>
{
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
