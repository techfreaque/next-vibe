ALTER TABLE "error_logs" ADD COLUMN "resolution_note" text;--> statement-breakpoint
ALTER TABLE "error_logs" ADD COLUMN "resolved_by" text;--> statement-breakpoint
ALTER TABLE "error_logs" ADD COLUMN "resolved_at" timestamp;