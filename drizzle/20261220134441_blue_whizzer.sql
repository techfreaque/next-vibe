CREATE TABLE "payment_risk_backfill_assessments" (
	"payment_transaction_id" uuid NOT NULL,
	"rules_version" integer NOT NULL,
	"score" integer NOT NULL,
	"level" text NOT NULL,
	"suggested_action" text NOT NULL,
	"signals" jsonb NOT NULL,
	"attempt_activity" jsonb,
	"provider_evidence" boolean NOT NULL,
	"account_known" boolean NOT NULL,
	"paid_at" timestamp NOT NULL,
	"assessed_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "payment_risk_backfill_assessments_payment_transaction_id_rules_version_pk" PRIMARY KEY("payment_transaction_id","rules_version")
);
--> statement-breakpoint
ALTER TABLE "payment_risk_backfill_assessments" ADD CONSTRAINT "payment_risk_backfill_assessments_payment_transaction_id_payment_transactions_id_fk" FOREIGN KEY ("payment_transaction_id") REFERENCES "public"."payment_transactions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "payment_risk_backfill_version_level_idx" ON "payment_risk_backfill_assessments" USING btree ("rules_version","level");