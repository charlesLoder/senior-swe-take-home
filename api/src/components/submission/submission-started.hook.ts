export class SubmissionStartedHook {
  constructor(
    public readonly submissionId: string,
    public readonly surveyId: string,
    public readonly teamMember: string,
  ) {}
}
