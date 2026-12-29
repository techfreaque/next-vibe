CREATE TABLE "media_call_jobs" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"thread_id" uuid NOT NULL,
	"tool_message_id" uuid NOT NULL,
	"run_id" text,
	"background_task_id" text,
	"kind" text NOT NULL,
	"model" text NOT NULL,
	"api_provider" text NOT NULL,
	"provider_job_id" text,
	"credits" double precision NOT NULL,
	"locale" text NOT NULL,
	"heartbeat_at" timestamp,
	"handed_over_at" timestamp,
	"outcome" jsonb,
	"settled_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "media_call_jobs" ADD CONSTRAINT "media_call_jobs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "media_call_jobs" ADD CONSTRAINT "media_call_jobs_thread_id_chat_threads_id_fk" FOREIGN KEY ("thread_id") REFERENCES "public"."chat_threads"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "media_call_jobs_thread_id_idx" ON "media_call_jobs" USING btree ("thread_id");--> statement-breakpoint
CREATE INDEX "media_call_jobs_background_task_id_idx" ON "media_call_jobs" USING btree ("background_task_id");--> statement-breakpoint
CREATE INDEX "media_call_jobs_settled_at_idx" ON "media_call_jobs" USING btree ("settled_at");