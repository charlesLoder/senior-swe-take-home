CREATE TABLE IF NOT EXISTS "submissions" (
  "id" text PRIMARY KEY,
  "survey_id" text NOT NULL REFERENCES "surveys" ("id"),
  "team_member" text NOT NULL,
  "due_date" text NOT NULL,
  "finalized_at" timestamptz,
  "created_at" timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "submissions_survey_id_idx" ON "submissions" ("survey_id");
CREATE UNIQUE INDEX IF NOT EXISTS "submissions_open_draft_idx" ON "submissions" ("survey_id", "team_member") WHERE "finalized_at" IS NULL;
