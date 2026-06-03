import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import postgres from 'postgres';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';

/**
 * Runs DDL migrations on startup. Reads all `*.sql` files in
 * `migrations/` in lexical order and executes each in a single connection.
 *
 * The seed migrations are written `CREATE TABLE IF NOT EXISTS ...` so this
 * is safe to run repeatedly. Candidates writing new migrations should do
 * the same, or graduate to drizzle-kit's journal-tracked approach.
 *
 * In production this would be a separate CI step; on-boot is fine for a
 * take-home.
 */
@Injectable()
export class DrizzleMigrator implements OnModuleInit {
  private readonly logger = new Logger(DrizzleMigrator.name);

  async onModuleInit(): Promise<void> {
    const folder = path.join(process.cwd(), 'src/core/drizzle/migrations');
    const files = (await fs.readdir(folder))
      .filter((f) => f.endsWith('.sql'))
      .sort();

    if (files.length === 0) {
      this.logger.warn('No migrations found');
      return;
    }

    // onnotice: postgres-js logs every NOTICE (e.g. "table already exists,
    // skipping" from our idempotent CREATE TABLE IF NOT EXISTS) to console
    // by default. They're not actionable on a re-boot, so swallow them.
    const client = postgres(process.env.DATABASE_URL!, {
      max: 1,
      onnotice: () => {},
    });
    try {
      for (const file of files) {
        const sql = await fs.readFile(path.join(folder, file), 'utf8');
        await client.unsafe(sql);
        this.logger.log(`Applied ${file}`);
      }
    } finally {
      await client.end();
    }
  }
}
