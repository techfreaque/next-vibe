CREATE TABLE "cortex_audits" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"thread_id" uuid NOT NULL,
	"folder" text NOT NULL,
	"findings" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "cortex_audits" ADD CONSTRAINT "cortex_audits_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cortex_audits" ADD CONSTRAINT "cortex_audits_thread_id_chat_threads_id_fk" FOREIGN KEY ("thread_id") REFERENCES "public"."chat_threads"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "cortex_audits_thread_idx" ON "cortex_audits" USING btree ("thread_id","user_id","folder","created_at");--> statement-breakpoint
CREATE INDEX "cortex_audits_user_idx" ON "cortex_audits" USING btree ("user_id");