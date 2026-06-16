'use client';

import { gql, useMutation, useQuery } from '@apollo/client';
import Link from 'next/link';
import { use, useState } from 'react';

const SURVEY = gql`
  query Survey($id: ID!) {
    survey(id: $id) {
      id
      name
      category
      code
      activeDraft {
        id
        teamMember
        dueDate
      }
    }
  }
`;

const START_SUBMISSION = gql`
  mutation StartSubmission($surveyId: ID!, $teamMember: String!, $dueDate: DateTime!) {
    startSubmission(input: { surveyId: $surveyId, teamMember: $teamMember, dueDate: $dueDate }) {
      teamMember
      dueDate
    }
  }
`

const FINALIZE_SUBMISSION = gql`
  mutation FinalizeSubmission($submissionId: ID!) {
    finalizeSubmission(submissionId: $submissionId) {
      id
    }
  }
`

type Survey = { id: string; name: string; category: string; code: string, activeDraft: { id: string, teamMember: string, dueDate: string } | null };

type Submission = { id: string; survey: Survey; teamMember: string; dueDate: string; finalizedAt: string | null; createdAt: string };

export default function SurveyDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { data, loading, error } = useQuery<{ survey: Survey }>(SURVEY, {
    variables: { id },
  });
  const activeDraft = data?.survey.activeDraft;

  const [submissionStatus, setSubmissionStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [startSubmissionMutation, {data: mutationData, loading: mutationLoading,}] = useMutation<{ startSubmission: Submission }>(START_SUBMISSION, {
      variables: { surveyId: id },
      onCompleted: () => setSubmissionStatus("success"),
      onError: (err) => {
        console.error('Error starting submission', err?.message);
        setSubmissionStatus("error");
      }
    });
  const [finalizeSubmissionMutation] = useMutation(FINALIZE_SUBMISSION);


  async function startSubmission(formData: FormData) {
    setSubmissionStatus("loading");
    const teamMember = formData.get('team-member');
    const dueDate = formData.get('due-date');
    const response = await startSubmissionMutation({ variables: { teamMember, dueDate } });
    console.log(response.data);
  }

  async function finalizeSubmission(submissionId: string) {
      const response = await finalizeSubmissionMutation({ variables: { submissionId } });
      console.log(response.data);
  }
    
  if (loading) return <main className="p-8">Loading…</main>;
  if (error) return <main className="p-8 text-red-600">{error.message}</main>;
  if (!data) return null;

  return (
    <main className="mx-auto max-w-2xl p-8">
      <Link href="/" className="text-sm text-blue-600 hover:underline">
        ← All surveys
      </Link>
      <h1 className="mt-4 text-2xl font-semibold">{data.survey.name}</h1>
      <p className="text-gray-600">{data.survey.category}</p>
      <p className="mt-1 text-sm text-gray-400">Code {data.survey.code}</p>

      <section className="mt-8 rounded border border-dashed p-6 text-gray-500">
        <h2 className="mb-2 font-medium text-gray-700">Draft status</h2>
        {!activeDraft ? 
          <form className='flex flex-col gap-4' action={startSubmission}>
            <label htmlFor="team-member">Team Member</label>
            <input type="text" name="team-member" className="border border-gray-300 rounded p-2 bg-gray-300 text-black"  required/>
            <label htmlFor="due-date">Due Date</label>
            <input type="date" name="due-date" className="border border-gray-300 rounded p-2 bg-gray-300 text-black" required />
            <button 
              type="submit" 
              className="self-start rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed "
              disabled={submissionStatus === "loading"}
            >
              {(() => {
                switch(submissionStatus) {
                  case "idle": return "Start Submission";
                  case "loading": return "Starting...";
                  case "success": return "Submission Entered!";
                  case "error": return "Error Starting Submission";
                }
              })()}
            </button>
          </form> :
          <form action={() => finalizeSubmission(activeDraft.id)}>
            <p>Team Member: {activeDraft.teamMember}</p>
            <p>Due Date: {new Date(activeDraft.dueDate).toLocaleDateString()}</p>
            <button 
              type="submit" 
              className="mt-4 rounded bg-green-600 px-4 py-2 text-white hover:bg-green-700"
            >Finalize Submission</button>
          </form>
        }
      </section>
    </main>
  );
}
