CREATE TABLE "peer_media_jobs" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"call_id" text NOT NULL,
	"requester" text NOT NULL,
	"kind" text NOT NULL,
	"provider_job_id" text NOT NULL,
	"receipt" jsonb NOT NULL,
	"outcome" jsonb,
	"decision" text,
	"decided_at" timestamp,
	"heartbeat_at" timestamp,
	"claimed_at" timestamp,
	"next_poll_at" timestamp DEFAULT now() NOT NULL,
	"settled_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "peer_media_jobs" ADD CONSTRAINT "peer_media_jobs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "peer_media_jobs_account_call_idx" ON "peer_media_jobs" USING btree ("user_id","requester","call_id");--> statement-breakpoint
CREATE INDEX "peer_media_jobs_due_idx" ON "peer_media_jobs" USING btree ("settled_at","next_poll_at");