import 'dotenv/config';
import postgres from 'postgres';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';

/**
 * Standalone migration runner — `npm run db:migrate`.
 * Mirrors the logic in DrizzleMigrator but doesn't require booting Nest.
 */
async function main(): Promise<void> {
  const folder = path.join(process.cwd(), 'src/core/drizzle/migrations');
  const files = (await fs.readdir(folder))
    .filter((f) => f.endsWith('.sql'))
    .sort();

  const client = postgres(process.env.DATABASE_URL!, {
    max: 1,
    onnotice: () => {},
  });
  try {
    for (const file of files) {
      const sql = await fs.readFile(path.join(folder, file), 'utf8');
      await client.unsafe(sql);
      console.log(`Applied ${file}`);
    }
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
