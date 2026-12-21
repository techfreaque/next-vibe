CREATE TABLE "credit_guest_debit_reversals" (
	"original_debit_id" uuid PRIMARY KEY NOT NULL,
	"wallet_id" uuid NOT NULL,
	"wallet_lead_id" uuid,
	"spending_lead_id" uuid,
	"pool_lead_id" uuid,
	"pool_wallet_set_hash" text NOT NULL,
	"free_period_id" text NOT NULL,
	"amount" numeric(16, 6) NOT NULL,
	"actor_user_id" uuid,
	"actor_platform" text NOT NULL,
	"case_reference" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "credit_guest_debit_reversals" ADD CONSTRAINT "credit_guest_debit_reversals_wallet_lead_id_leads_id_fk" FOREIGN KEY ("wallet_lead_id") REFERENCES "public"."leads"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "credit_guest_debit_reversals" ADD CONSTRAINT "credit_guest_debit_reversals_spending_lead_id_leads_id_fk" FOREIGN KEY ("spending_lead_id") REFERENCES "public"."leads"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "credit_guest_debit_reversals" ADD CONSTRAINT "credit_guest_debit_reversals_pool_lead_id_leads_id_fk" FOREIGN KEY ("pool_lead_id") REFERENCES "public"."leads"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "credit_guest_debit_reversals" ADD CONSTRAINT "credit_guest_debit_reversals_actor_user_id_users_id_fk" FOREIGN KEY ("actor_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;