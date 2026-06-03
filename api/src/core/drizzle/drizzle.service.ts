import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { AsyncLocalStorage } from 'node:async_hooks';
import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

export type Db = PostgresJsDatabase<typeof schema>;

/**
 * Wraps Drizzle with two responsibilities:
 *   1. Owning the connection pool.
 *   2. Threading transaction context via AsyncLocalStorage so that any
 *      repository call inside a mutation (including hook handlers) sees the
 *      same `tx` client. This is how transactional hooks become "free":
 *      handlers call `this.db.tx`, which returns the active tx if one is
 *      bound to the ALS context, otherwise the base pool.
 */
@Injectable()
export class DrizzleService implements OnModuleDestroy {
  private readonly client = postgres(process.env.DATABASE_URL!, { max: 10 });
  private readonly base: Db = drizzle(this.client, { schema });
  private readonly als = new AsyncLocalStorage<Db>();

  /** The transaction-aware client. Use this in all repositories. */
  get tx(): Db {
    return this.als.getStore() ?? this.base;
  }

  /** Run `fn` inside a transaction. The tx client is bound to ALS. */
  async inTx<T>(fn: () => Promise<T>): Promise<T> {
    return await this.base.transaction(async (tx) => {
      return await this.als.run(tx, fn);
    });
  }

  async onModuleDestroy(): Promise<void> {
    await this.client.end({ timeout: 5 });
  }
}
