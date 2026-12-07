CREATE TABLE "accounting_period_close_receipts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"period_id" uuid NOT NULL,
	"closed_at" timestamp NOT NULL,
	"closed_by_user_id" uuid NOT NULL,
	"accrual_evidence" text NOT NULL,
	"checks" jsonb NOT NULL,
	CONSTRAINT "uq_accounting_period_close_receipt_lock" UNIQUE("period_id","closed_at"),
	CONSTRAINT "ck_accounting_period_close_accrual_evidence" CHECK (length(btrim("accounting_period_close_receipts"."accrual_evidence")) between 1 and 200)
);
--> statement-breakpoint
ALTER TABLE "accounting_period_close_receipts" ADD CONSTRAINT "accounting_period_close_receipts_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "accounting_period_close_receipts" ADD CONSTRAINT "accounting_period_close_receipts_period_id_accounting_periods_id_fk" FOREIGN KEY ("period_id") REFERENCES "public"."accounting_periods"("id") ON DELETE restrict ON UPDATE no action;