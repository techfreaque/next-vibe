CREATE TABLE "cortex_rule_records" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"thread_id" uuid NOT NULL,
	"rules" jsonb NOT NULL,
	"created_at" timestamp DEFAULT clock_timestamp() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "cortex_rule_records" ADD CONSTRAINT "cortex_rule_records_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cortex_rule_records" ADD CONSTRAINT "cortex_rule_records_thread_id_chat_threads_id_fk" FOREIGN KEY ("thread_id") REFERENCES "public"."chat_threads"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "cortex_rule_records_thread_idx" ON "cortex_rule_records" USING btree ("thread_id","user_id","created_at");--> statement-breakpoint
CREATE INDEX "cortex_rule_records_user_idx" ON "cortex_rule_records" USING btree ("user_id");