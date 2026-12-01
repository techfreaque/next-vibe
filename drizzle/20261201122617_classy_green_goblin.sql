ALTER TABLE "subscription_switch_notices" ADD COLUMN "reminder_status" text;--> statement-breakpoint
ALTER TABLE "subscription_switch_notices" ADD COLUMN "reminder_sent_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "subscription_switch_notices" ADD COLUMN "past_due_status" text;--> statement-breakpoint
ALTER TABLE "subscription_switch_notices" ADD COLUMN "past_due_sent_at" timestamp with time zone;