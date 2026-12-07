CREATE TABLE "accounting_import_applications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"applied_by" uuid,
	"source_unit" text NOT NULL,
	"format" text NOT NULL,
	"source_book_number" text NOT NULL,
	"source_id" text,
	"source_external_id" text,
	"fingerprint" text NOT NULL,
	"vendor_id" uuid NOT NULL,
	"document" jsonb NOT NULL,
	"provenance" jsonb NOT NULL,
	"bill_id" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "uq_acct_import_book" UNIQUE("company_id","format","source_unit","source_book_number"),
	CONSTRAINT "uq_acct_import_id" UNIQUE("company_id","format","source_unit","source_id"),
	CONSTRAINT "uq_acct_import_external" UNIQUE("company_id","format","source_unit","source_external_id")
);

--> statement-breakpoint
ALTER TABLE "accounting_import_applications" ADD CONSTRAINT "accounting_import_applications_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "accounting_import_applications" ADD CONSTRAINT "accounting_import_applications_applied_by_users_id_fk" FOREIGN KEY ("applied_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "idx_acct_import_bill" ON "accounting_import_applications" USING btree ("company_id","bill_id");