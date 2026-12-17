ALTER TABLE "thread_reports" DROP CONSTRAINT "thread_reports_message_id_chat_messages_id_fk";
--> statement-breakpoint
DROP INDEX "thread_reports_thread_reporter_idx";--> statement-breakpoint
ALTER TABLE "thread_reports" ADD CONSTRAINT "thread_reports_target_reporter_unique" UNIQUE NULLS NOT DISTINCT("thread_id","reporter_key","message_id");