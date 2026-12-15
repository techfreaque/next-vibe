ALTER TABLE "contact" ADD COLUMN "feedback_impact" text;--> statement-breakpoint
ALTER TABLE "contact" ADD COLUMN "feedback_task_ids" uuid[] DEFAULT '{}'::uuid[] NOT NULL;--> statement-breakpoint
ALTER TABLE "contact" ADD COLUMN "feedback_summary" text;--> statement-breakpoint
ALTER TABLE "contact" ADD COLUMN "feedback_top_up_promised" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "contact" ADD COLUMN "feedback_legacy_grant_id" uuid;--> statement-breakpoint
CREATE INDEX "contact_feedback_task_ids_idx" ON "contact" USING gin ("feedback_task_ids");--> statement-breakpoint
ALTER TABLE "contact" ADD CONSTRAINT "contact_feedback_impact_check" CHECK ("contact"."feedback_impact" IN ('feedback.impact.criticalBug', 'feedback.impact.bug', 'feedback.impact.feature', 'feedback.impact.smallFix', 'feedback.impact.none'));