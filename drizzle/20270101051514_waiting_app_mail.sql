ALTER TABLE "emails" ADD COLUMN "waiting_mail" jsonb;--> statement-breakpoint
ALTER TABLE "emails" ADD COLUMN "next_attempt_at" timestamp;