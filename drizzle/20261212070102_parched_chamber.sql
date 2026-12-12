CREATE TABLE IF NOT EXISTS "native_agent_sessions" (
	"thread_id" uuid NOT NULL,
	"instance_id" text NOT NULL,
	"cli" text NOT NULL,
	"model" text NOT NULL,
	"workspace" text NOT NULL,
	"session_id" text,
	"head_message_id" uuid,
	"cursor" text,
	"compaction_generation" text,
	"status" text NOT NULL,
	"lease_run_id" text,
	"cumulative_cost_usd" double precision,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "native_agent_sessions_thread_id_instance_id_cli_pk" PRIMARY KEY("thread_id","instance_id","cli"),
	CONSTRAINT "native_agent_sessions_thread_id_chat_threads_id_fk" FOREIGN KEY ("thread_id") REFERENCES "public"."chat_threads"("id") ON DELETE cascade ON UPDATE no action
);
--> statement-breakpoint
-- Earlier native sessions predate history digests. Preserve their checkpoints.
ALTER TABLE "native_agent_sessions" ADD COLUMN IF NOT EXISTS "history_digest" text;
