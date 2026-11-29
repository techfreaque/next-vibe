ALTER TABLE "subscriptions" ADD COLUMN "cancellation_feedback" text;--> statement-breakpoint
ALTER TABLE "subscriptions" ADD COLUMN "cancellation_comment" text;--> statement-breakpoint
ALTER TABLE "subscriptions" ADD COLUMN "cancellation_trigger" text;--> statement-breakpoint
ALTER TABLE "subscriptions" ADD COLUMN "cancellation_source" text;--> statement-breakpoint
ALTER TABLE "subscriptions" ADD COLUMN "cancellation_alerted_at" timestamp with time zone;--> statement-breakpoint
-- Cancellations from before the churn alert existed never get one later
-- (e.g. when a scheduled cancel finally ends).
UPDATE "subscriptions" SET "cancellation_alerted_at" = coalesce("canceled_at", "ended_at", now())
WHERE "status" = 'enums.status.canceled'
   OR "cancel_at_period_end" = true
   OR "cancel_at" IS NOT NULL
   OR "canceled_at" IS NOT NULL;
