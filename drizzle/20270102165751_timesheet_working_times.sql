ALTER TABLE "timesheet_entries" ADD COLUMN "start_time" time;--> statement-breakpoint
ALTER TABLE "timesheet_entries" ADD COLUMN "end_time" time;--> statement-breakpoint
ALTER TABLE "timesheet_entries" ADD COLUMN "break_minutes" integer DEFAULT 0 NOT NULL;