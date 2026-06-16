'use client';

import { gql, useMutation, useQuery } from '@apollo/client';
import { use } from 'react';
import { useState } from 'react';
import Link from 'next/link';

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
        finalizedAt
      }
    }
  }
`;

const START_SUBMISSION = gql`
  mutation StartSubmission($input: StartSubmissionInput!) {
    startSubmission(input: $input) {
      id
      teamMember
      dueDate
    }
  }
`;

const FINALIZE_SUBMISSION = gql`
  mutation FinalizeSubmission($submissionId: ID!) {
    finalizeSubmission(submissionId: $submissionId) {
      id
      finalizedAt
    }
  }
`;

type Survey = {
  id: string;
  name: string;
  category: string;
  code: string;
  activeDraft: { id: string; teamMember: string; dueDate: string; finalizedAt: string | null } | null;
};

export default function SurveyDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [teamMember, setTeamMember] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const { data, loading, error, refetch } = useQuery<{ survey: Survey }>(SURVEY, {
    variables: { id },
  });

  const [startSubmission, { loading: starting }] = useMutation(START_SUBMISSION, {
    onError: (err) => setErrorMsg(err.message),
    onCompleted: () => {
      setTeamMember('');
      setDueDate('');
      setErrorMsg('');
      refetch();
    },
  });

  const [finalizeSubmission, { loading: finalizing }] = useMutation(FINALIZE_SUBMISSION, {
    onError: (err) => setErrorMsg(err.message),
    onCompleted: () => {
      setErrorMsg('');
      refetch();
    },
  });

  const activeDraft = data?.survey.activeDraft;

  const handleStart = () => {
    setErrorMsg('');
    startSubmission({ variables: { input: { surveyId: id, teamMember, dueDate } } });
  };

  const handleFinalize = () => {
    setErrorMsg('');
    finalizeSubmission({ variables: { submissionId: activeDraft!.id } });
  };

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

      <section className="mt-8 rounded border p-6">
        <h2 className="mb-4 font-medium text-gray-700">Draft status</h2>

        {errorMsg && (
          <p className="mb-3 text-sm text-red-600">{errorMsg}</p>
        )}

        {activeDraft ? (
          <div>
            <p className="text-sm">
              <span className="font-medium">Team member:</span> {activeDraft.teamMember}
            </p>
            <p className="mt-1 text-sm">
              <span className="font-medium">Due date:</span> {activeDraft.dueDate}
            </p>
            <button
              onClick={handleFinalize}
              disabled={finalizing}
              className="mt-4 rounded bg-green-600 px-4 py-2 text-sm text-white hover:bg-green-700 disabled:opacity-50"
            >
              {finalizing ? 'Finalizing…' : 'Finalize'}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700">Team member</label>
              <input
                type="text"
                value={teamMember}
                onChange={(e) => setTeamMember(e.target.value)}
                className="mt-1 w-full rounded border px-3 py-2 text-sm"
                placeholder="e.g. alice"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Due date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="mt-1 w-full rounded border px-3 py-2 text-sm"
              />
            </div>
            <button
              onClick={handleStart}
              disabled={starting || !teamMember || !dueDate}
              className="rounded bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {starting ? 'Starting…' : 'Start submission'}
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
