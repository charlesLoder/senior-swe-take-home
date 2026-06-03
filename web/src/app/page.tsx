'use client';

import { gql, useQuery } from '@apollo/client';
import Link from 'next/link';

const SURVEYS = gql`
  query Surveys {
    surveys {
      id
      name
      category
      code
    }
  }
`;

type Survey = { id: string; name: string; category: string; code: string };

export default function Home() {
  const { data, loading, error } = useQuery<{ surveys: Survey[] }>(SURVEYS);

  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="mb-6 text-2xl font-semibold">Surveys</h1>
      {loading && <p className="text-gray-500">Loading…</p>}
      {error && (
        <p className="text-red-600">Error: {error.message}</p>
      )}
      <ul className="divide-y rounded border">
        {data?.surveys.map((s) => (
          <li key={s.id} className="p-4 hover:bg-gray-50">
            <Link href={`/surveys/${s.id}`} className="block">
              <div className="font-medium">{s.name}</div>
              <div className="text-sm text-gray-600">{s.category}</div>
              <div className="mt-1 text-xs text-gray-400">Code {s.code}</div>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
