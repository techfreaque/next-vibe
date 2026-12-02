-- Per-key monthly spend caps for the /v1 API (src/api-keys/spend.ts).
-- IF NOT EXISTS: dev databases may already carry the columns from manual testing.
ALTER TABLE "user_api_keys" ADD COLUMN IF NOT EXISTS "monthly_spend_limit" double precision;--> statement-breakpoint
ALTER TABLE "user_api_keys" ADD COLUMN IF NOT EXISTS "spend_period" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "user_api_keys" ADD COLUMN IF NOT EXISTS "spend_in_period" double precision DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "user_api_keys" ADD COLUMN IF NOT EXISTS "spent_total" double precision DEFAULT 0 NOT NULL;
