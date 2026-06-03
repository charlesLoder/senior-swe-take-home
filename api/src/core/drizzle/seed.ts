import 'dotenv/config';
import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import * as schema from './schema';
import { generateId } from '../common/id';

const samples = [
  { name: 'Q1 Child Mortality Assessment', category: 'health', code: 'HEALTH-2026-Q1-CM' },
  { name: 'Water Source Quality Audit', category: 'water', code: 'WATER-2026-Q1' },
  { name: 'School Enrollment Census', category: 'education', code: 'EDU-2026-CENSUS-01' },
  { name: 'Vaccination Coverage Snapshot', category: 'health', code: 'HEALTH-2026-IMM' },
  { name: 'Food Security Indicator Survey', category: 'nutrition', code: 'NUTR-2026-FSI' },
  { name: 'Sanitation Facility Inventory', category: 'water', code: 'WATER-2026-SAN' },
  { name: 'Maternal Health Baseline', category: 'health', code: 'HEALTH-2026-MAT' },
  { name: 'Primary Care Access Audit', category: 'health', code: 'HEALTH-2026-PCA' },
  { name: 'Adult Literacy Pulse', category: 'education', code: 'EDU-2026-LIT' },
  { name: 'Household Income Snapshot', category: 'economic', code: 'ECON-2026-HHI' },
];

async function main(): Promise<void> {
  const client = postgres(process.env.DATABASE_URL!, { max: 1 });
  const db = drizzle(client, { schema });

  const inserted = await db
    .insert(schema.surveys)
    .values(samples.map((s) => ({ id: generateId(), ...s })))
    .onConflictDoNothing({ target: schema.surveys.code })
    .returning({ id: schema.surveys.id });

  const skipped = samples.length - inserted.length;
  console.log(
    skipped === 0
      ? `Seeded ${inserted.length} surveys`
      : `Seeded ${inserted.length} new surveys (${skipped} already present)`,
  );
  await client.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
