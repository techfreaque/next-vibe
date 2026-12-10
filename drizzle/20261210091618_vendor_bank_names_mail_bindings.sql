CREATE TABLE "purchasing_vendor_mail_bindings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"vendor_id" uuid NOT NULL,
	"sender" text NOT NULL,
	"recipient" text,
	"debit_account_id" uuid NOT NULL,
	"native_currency" text,
	"auto_draft" boolean DEFAULT false NOT NULL,
	"provider_sender" text,
	"provider_subject_prefix" text,
	"cost_document" text,
	"allow_ai_review" boolean DEFAULT false NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "purchasing_vendors" ADD COLUMN "bank_counterparty_names" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "purchasing_vendor_mail_bindings" ADD CONSTRAINT "purchasing_vendor_mail_bindings_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchasing_vendor_mail_bindings" ADD CONSTRAINT "purchasing_vendor_mail_bindings_vendor_id_purchasing_vendors_id_fk" FOREIGN KEY ("vendor_id") REFERENCES "public"."purchasing_vendors"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_purchasing_vendor_mail_bindings_vendor" ON "purchasing_vendor_mail_bindings" USING btree ("vendor_id");--> statement-breakpoint
CREATE INDEX "idx_purchasing_vendor_mail_bindings_company_sender" ON "purchasing_vendor_mail_bindings" USING btree ("company_id","sender");