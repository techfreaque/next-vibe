-- Admin credit grant audit (incident 2026-12-01: two grants reached a customer
-- account with no record of who issued them). One row per admin grant, written
-- in the grant's transaction. No backfill: older grants have no actor data.
CREATE TABLE "credit_grant_audit" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"transaction_id" uuid,
	"pack_id" uuid,
	"target_user_id" uuid NOT NULL,
	"amount" numeric(16, 6) NOT NULL,
	"grant_reason" text NOT NULL,
	"actor_user_id" uuid,
	"actor_lead_id" uuid,
	"actor_roles" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"surface" text NOT NULL,
	"platform" text NOT NULL,
	"remote_instance_id" text,
	"remote_user_id" text,
	"thread_id" uuid,
	"tool_call_id" text,
	"ai_message_id" text,
	"cron_task_id" text,
	"request_id" text,
	"ip" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "credit_grant_audit" ADD CONSTRAINT "credit_grant_audit_transaction_id_credit_transactions_id_fk" FOREIGN KEY ("transaction_id") REFERENCES "public"."credit_transactions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_credit_grant_audit_target" ON "credit_grant_audit" USING btree ("target_user_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_credit_grant_audit_actor" ON "credit_grant_audit" USING btree ("actor_user_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_credit_grant_audit_transaction" ON "credit_grant_audit" USING btree ("transaction_id");