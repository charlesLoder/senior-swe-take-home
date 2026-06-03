import {
  pgTable,
  text,
  timestamp,
  jsonb,
  bigint,
  index,
} from 'drizzle-orm/pg-core';

export const surveys = pgTable('surveys', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  category: text('category').notNull(),
  code: text('code').notNull().unique(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const auditEvents = pgTable(
  'audit_events',
  {
    id: bigint('id', { mode: 'bigint' })
      .primaryKey()
      .generatedAlwaysAsIdentity(),
    kind: text('kind').notNull(),
    payload: jsonb('payload').notNull(),
    at: timestamp('at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('audit_events_kind_idx').on(t.kind)],
);

// NOTE: the `submissions` table is part of the candidate's task.
// Define it here when you build the Submission domain.
