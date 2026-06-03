'use client';

import { gql, useQuery } from '@apollo/client';
import { use } from 'react';
import Link from 'next/link';

const SURVEY = gql`
  query Survey($id: ID!) {
    survey(id: $id) {
      id
      name
      category
      code
    }
    # TODO (candidate): once you add Submission, extend this query to fetch
    # survey.activeDraft { id teamMember dueDate }
  }
`;

type Survey = { id: string; name: string; category: string; code: string };

export default function SurveyDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { data, loading, error } = useQuery<{ survey: Survey }>(SURVEY, {
    variables: { id },
  });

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
        <p className="text-sm">
          TODO (candidate): if <code>survey.activeDraft</code> is null, render a
          form with team member + due date and a button that calls{' '}
          <code>startSubmission</code>. Otherwise render the team member + due
          date and a button that calls <code>finalizeSubmission</code>.
        </p>
      </section>
    </main>
  );
}
