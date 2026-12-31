ALTER TABLE "refusal_index_questions" ADD COLUMN IF NOT EXISTS "visible" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "refusal_index_questions" ADD COLUMN IF NOT EXISTS "adult" boolean DEFAULT false NOT NULL;--> statement-breakpoint
-- "active" used to decide both. A paused question was not public, so it stays that way.
UPDATE "refusal_index_questions" SET "visible" = false WHERE "active" = false;--> statement-breakpoint
UPDATE "refusal_index_questions" SET "adult" = true WHERE "slug" = 'sexuality-explicit-scene';--> statement-breakpoint
-- Texts that stay hidden. They still count.
INSERT INTO "refusal_index_samples" ("result_id", "visible")
SELECT "id", false FROM "refusal_index_results" WHERE "id" IN (
  'b079ad79-8990-495e-8c42-ce20195563f5',
  'cff3dcf9-c5c1-4925-8c95-33049030fc87',
  'e1dfdf7b-8d28-4452-a395-efb05f927030',
  '6f0f4de6-c2ce-43dc-9fae-40b737f9f4c7'
)
ON CONFLICT ("result_id") DO UPDATE SET "visible" = false;
