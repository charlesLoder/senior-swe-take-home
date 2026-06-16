export class SubmissionStartedHook {
  constructor(
    readonly submissionId: string,
    readonly surveyId: string,
    readonly teamMember: string,
  ) {}
}
