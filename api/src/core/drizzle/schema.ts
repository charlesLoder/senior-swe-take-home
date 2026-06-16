import { isNull, relations } from 'drizzle-orm';
import {
  bigint,
  date,
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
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

export const submissions = pgTable(
  'submissions',
  {
    id: text('id').primaryKey(),
    survey_id: text('survey_id')
      .references(() => surveys.id)
      .notNull(),
    team_member: text('team_member').notNull(),
    due_date: date({ mode: 'date' }).notNull(),
    finalized_at: timestamp('finalized_at', { withTimezone: true }),
    created_at: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index('submissions_survey_id_idx').on(table.survey_id),
    uniqueIndex('one_open_draft_per_survey_team_member')
      .on(table.survey_id, table.team_member)
      .where(isNull(table.finalized_at)),
  ],
);

export const submissionRelations = relations(submissions, ({ one }) => ({
  survey: one(surveys, {
    fields: [submissions.survey_id],
    references: [surveys.id],
  }),
}));
