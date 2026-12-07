CREATE TABLE "journal_accrual_installments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"schedule_id" uuid NOT NULL,
	"company_id" uuid NOT NULL,
	"installment_index" integer NOT NULL,
	"period_month" text NOT NULL,
	"posting_date" date NOT NULL,
	"amount" numeric(14, 2) NOT NULL,
	"status" text DEFAULT 'PENDING' NOT NULL,
	"journal_entry_id" uuid,
	"last_error" text,
	"posted_by_user_id" uuid,
	"posted_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "ck_journal_accrual_installments_month" CHECK ("journal_accrual_installments"."period_month" ~ '^[0-9]{4}-(0[1-9]|1[0-2])$')
);
--> statement-breakpoint
CREATE TABLE "journal_accrual_schedules" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"schedule_number" text NOT NULL,
	"kind" text NOT NULL,
	"name" text NOT NULL,
	"description" text NOT NULL,
	"evidence_reference" text NOT NULL,
	"debit_account_id" uuid NOT NULL,
	"credit_account_id" uuid NOT NULL,
	"currency" text NOT NULL,
	"total_amount" numeric(14, 2) NOT NULL,
	"start_month" text NOT NULL,
	"installment_count" integer NOT NULL,
	"auto_post" boolean DEFAULT false NOT NULL,
	"status" text DEFAULT 'ACTIVE' NOT NULL,
	"created_by_user_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "ck_journal_accrual_schedules_count" CHECK ("journal_accrual_schedules"."installment_count" between 1 and 120),
	CONSTRAINT "ck_journal_accrual_schedules_start_month" CHECK ("journal_accrual_schedules"."start_month" ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
	CONSTRAINT "ck_journal_accrual_schedules_currency" CHECK ("journal_accrual_schedules"."currency" ~ '^[A-Z]{3}$'),
	CONSTRAINT "ck_journal_accrual_schedules_distinct_accounts" CHECK ("journal_accrual_schedules"."debit_account_id" <> "journal_accrual_schedules"."credit_account_id")
);
--> statement-breakpoint
CREATE TABLE "internal_vouchers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"voucher_number" text NOT NULL,
	"template_id" uuid,
	"voucher_type" text DEFAULT 'GENERAL' NOT NULL,
	"accounting_date" date NOT NULL,
	"currency" text NOT NULL,
	"description" text NOT NULL,
	"evidence_reference" text NOT NULL,
	"idempotency_key" text,
	"journal_entry_id" uuid NOT NULL,
	"status" text DEFAULT 'POSTED' NOT NULL,
	"created_by_user_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "ck_internal_vouchers_evidence_ref" CHECK (length(btrim("internal_vouchers"."evidence_reference")) between 1 and 200),
	CONSTRAINT "ck_internal_vouchers_currency" CHECK ("internal_vouchers"."currency" ~ '^[A-Z]{3}$')
);
--> statement-breakpoint
CREATE TABLE "supplier_document_review_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"source_channel" text NOT NULL,
	"status" text DEFAULT 'PENDING_REVIEW' NOT NULL,
	"document_type" text DEFAULT 'INVOICE' NOT NULL,
	"source_filename" text,
	"source_mime_type" text,
	"source_sha256" text NOT NULL,
	"raw_payload_text" text,
	"supplier_name" text,
	"supplier_vat_number" text,
	"supplier_registration_number" text,
	"supplier_iban" text,
	"matched_vendor_id" uuid,
	"document_number" text,
	"issue_date" date,
	"due_date" date,
	"currency" text,
	"subtotal" numeric(14, 2),
	"tax_amount" numeric(14, 2),
	"total_amount" numeric(14, 2),
	"extracted_lines" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"field_confidences" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"overall_confidence" numeric(4, 3) NOT NULL,
	"uncertainty_reasons" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"duplicate_candidate_bill_ids" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"correction_history" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"created_bill_id" uuid,
	"resolution_note" text,
	"resolved_by_user_id" uuid,
	"resolved_at" timestamp with time zone,
	"submitted_by_user_id" uuid,
	"revision" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "journal_accrual_installments" ADD CONSTRAINT "journal_accrual_installments_schedule_id_journal_accrual_schedules_id_fk" FOREIGN KEY ("schedule_id") REFERENCES "public"."journal_accrual_schedules"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "journal_accrual_installments" ADD CONSTRAINT "journal_accrual_installments_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "journal_accrual_installments" ADD CONSTRAINT "journal_accrual_installments_journal_entry_id_journal_entries_id_fk" FOREIGN KEY ("journal_entry_id") REFERENCES "public"."journal_entries"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "journal_accrual_installments" ADD CONSTRAINT "journal_accrual_installments_posted_by_user_id_users_id_fk" FOREIGN KEY ("posted_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "journal_accrual_schedules" ADD CONSTRAINT "journal_accrual_schedules_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "journal_accrual_schedules" ADD CONSTRAINT "journal_accrual_schedules_debit_account_id_account_nodes_id_fk" FOREIGN KEY ("debit_account_id") REFERENCES "public"."account_nodes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "journal_accrual_schedules" ADD CONSTRAINT "journal_accrual_schedules_credit_account_id_account_nodes_id_fk" FOREIGN KEY ("credit_account_id") REFERENCES "public"."account_nodes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "journal_accrual_schedules" ADD CONSTRAINT "journal_accrual_schedules_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "internal_vouchers" ADD CONSTRAINT "internal_vouchers_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "internal_vouchers" ADD CONSTRAINT "internal_vouchers_template_id_journal_templates_id_fk" FOREIGN KEY ("template_id") REFERENCES "public"."journal_templates"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "internal_vouchers" ADD CONSTRAINT "internal_vouchers_journal_entry_id_journal_entries_id_fk" FOREIGN KEY ("journal_entry_id") REFERENCES "public"."journal_entries"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "internal_vouchers" ADD CONSTRAINT "internal_vouchers_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "supplier_document_review_items" ADD CONSTRAINT "supplier_document_review_items_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "supplier_document_review_items" ADD CONSTRAINT "supplier_document_review_items_matched_vendor_id_purchasing_vendors_id_fk" FOREIGN KEY ("matched_vendor_id") REFERENCES "public"."purchasing_vendors"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "supplier_document_review_items" ADD CONSTRAINT "supplier_document_review_items_created_bill_id_payment_bills_id_fk" FOREIGN KEY ("created_bill_id") REFERENCES "public"."payment_bills"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "supplier_document_review_items" ADD CONSTRAINT "supplier_document_review_items_resolved_by_user_id_users_id_fk" FOREIGN KEY ("resolved_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "supplier_document_review_items" ADD CONSTRAINT "supplier_document_review_items_submitted_by_user_id_users_id_fk" FOREIGN KEY ("submitted_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_journal_accrual_installments_schedule_index" ON "journal_accrual_installments" USING btree ("schedule_id","installment_index");--> statement-breakpoint
CREATE INDEX "idx_journal_accrual_installments_company_due" ON "journal_accrual_installments" USING btree ("company_id","status","period_month");--> statement-breakpoint
CREATE INDEX "idx_journal_accrual_installments_schedule" ON "journal_accrual_installments" USING btree ("schedule_id","installment_index");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_journal_accrual_schedules_company_number" ON "journal_accrual_schedules" USING btree ("company_id","schedule_number");--> statement-breakpoint
CREATE INDEX "idx_journal_accrual_schedules_company_status" ON "journal_accrual_schedules" USING btree ("company_id","status");--> statement-breakpoint
CREATE INDEX "idx_journal_accrual_schedules_autopost" ON "journal_accrual_schedules" USING btree ("status","auto_post");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_internal_vouchers_company_number" ON "internal_vouchers" USING btree ("company_id","voucher_number");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_internal_vouchers_company_idempotency" ON "internal_vouchers" USING btree ("company_id","idempotency_key") WHERE "internal_vouchers"."idempotency_key" IS NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_internal_vouchers_journal_entry" ON "internal_vouchers" USING btree ("journal_entry_id");--> statement-breakpoint
CREATE INDEX "idx_internal_vouchers_company_date" ON "internal_vouchers" USING btree ("company_id","accounting_date");--> statement-breakpoint
CREATE INDEX "idx_supplier_doc_review_company_status" ON "supplier_document_review_items" USING btree ("company_id","status","created_at");--> statement-breakpoint
CREATE INDEX "idx_supplier_doc_review_company_sha256" ON "supplier_document_review_items" USING btree ("company_id","source_sha256");--> statement-breakpoint
CREATE INDEX "idx_supplier_doc_review_company_created" ON "supplier_document_review_items" USING btree ("company_id","created_at");