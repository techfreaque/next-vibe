CREATE TABLE "payment_batch_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"batch_id" uuid NOT NULL,
	"company_id" uuid NOT NULL,
	"bill_id" uuid NOT NULL,
	"supplier_name" text NOT NULL,
	"bill_number" text NOT NULL,
	"creditor_iban" text NOT NULL,
	"creditor_bic" text,
	"remittance_info" text NOT NULL,
	"end_to_end_id" text NOT NULL,
	"amount" numeric(14, 2) NOT NULL,
	"currency" text NOT NULL,
	"bill_open_amount_at_prep" numeric(14, 2) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "uq_payment_batch_items_batch_bill" UNIQUE("batch_id","bill_id")
);
--> statement-breakpoint
CREATE TABLE "payment_batches" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"batch_number" text NOT NULL,
	"status" text DEFAULT 'PENDING_APPROVAL' NOT NULL,
	"currency" text NOT NULL,
	"debtor_name" text NOT NULL,
	"debtor_iban" text NOT NULL,
	"debtor_bic" text,
	"requested_execution_date" date NOT NULL,
	"item_count" integer NOT NULL,
	"control_sum" numeric(14, 2) NOT NULL,
	"idempotency_key" text,
	"prepared_by_user_id" uuid NOT NULL,
	"approved_by_user_id" uuid,
	"approved_at" timestamp,
	"approval_note" text,
	"exported_by_user_id" uuid,
	"exported_at" timestamp,
	"export_sha256" text,
	"revision" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "uq_payment_batches_company_number" UNIQUE("company_id","batch_number"),
	CONSTRAINT "uq_payment_batches_company_idempotency" UNIQUE("company_id","idempotency_key")
);
--> statement-breakpoint
CREATE TABLE "payment_invoice_reminder_deliveries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"invoice_id" uuid NOT NULL,
	"stage" text NOT NULL,
	"delivery_key" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"stop_reason" text,
	"recipient_email" text,
	"open_amount" numeric(12, 2) NOT NULL,
	"currency" text NOT NULL,
	"payment_reference" text,
	"payment_url" text,
	"attempt_count" integer DEFAULT 0 NOT NULL,
	"last_error" text,
	"scheduled_for_date" date NOT NULL,
	"sent_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "payment_invoice_reminder_deliveries_delivery_key_unique" UNIQUE("delivery_key")
);
--> statement-breakpoint
CREATE TABLE "payment_invoice_reminder_holds" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"invoice_id" uuid NOT NULL,
	"reason" text NOT NULL,
	"note" text,
	"created_by_user_id" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"released_at" timestamp,
	CONSTRAINT "payment_invoice_reminder_holds_invoice_id_unique" UNIQUE("invoice_id")
);
--> statement-breakpoint
CREATE TABLE "payment_invoice_reminder_policies" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"customer_email" text,
	"enabled" boolean DEFAULT false NOT NULL,
	"excluded" boolean DEFAULT false NOT NULL,
	"pre_due_days" integer,
	"stage_1_days" integer DEFAULT 7 NOT NULL,
	"stage_2_days" integer DEFAULT 14 NOT NULL,
	"stage_3_days" integer DEFAULT 30 NOT NULL,
	"custom_stage_1_text" text,
	"custom_stage_2_text" text,
	"custom_stage_3_text" text,
	"updated_by_user_id" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "payment_batch_items" ADD CONSTRAINT "payment_batch_items_batch_id_payment_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."payment_batches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_batch_items" ADD CONSTRAINT "payment_batch_items_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_batch_items" ADD CONSTRAINT "payment_batch_items_bill_id_payment_bills_id_fk" FOREIGN KEY ("bill_id") REFERENCES "public"."payment_bills"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_batches" ADD CONSTRAINT "payment_batches_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_batches" ADD CONSTRAINT "payment_batches_prepared_by_user_id_users_id_fk" FOREIGN KEY ("prepared_by_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_batches" ADD CONSTRAINT "payment_batches_approved_by_user_id_users_id_fk" FOREIGN KEY ("approved_by_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_batches" ADD CONSTRAINT "payment_batches_exported_by_user_id_users_id_fk" FOREIGN KEY ("exported_by_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_invoice_reminder_deliveries" ADD CONSTRAINT "payment_invoice_reminder_deliveries_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_invoice_reminder_deliveries" ADD CONSTRAINT "payment_invoice_reminder_deliveries_invoice_id_payment_invoices_id_fk" FOREIGN KEY ("invoice_id") REFERENCES "public"."payment_invoices"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_invoice_reminder_holds" ADD CONSTRAINT "payment_invoice_reminder_holds_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_invoice_reminder_holds" ADD CONSTRAINT "payment_invoice_reminder_holds_invoice_id_payment_invoices_id_fk" FOREIGN KEY ("invoice_id") REFERENCES "public"."payment_invoices"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_invoice_reminder_holds" ADD CONSTRAINT "payment_invoice_reminder_holds_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_invoice_reminder_policies" ADD CONSTRAINT "payment_invoice_reminder_policies_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_invoice_reminder_policies" ADD CONSTRAINT "payment_invoice_reminder_policies_updated_by_user_id_users_id_fk" FOREIGN KEY ("updated_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_payment_batch_items_company_bill" ON "payment_batch_items" USING btree ("company_id","bill_id");--> statement-breakpoint
CREATE INDEX "idx_payment_batch_items_batch" ON "payment_batch_items" USING btree ("batch_id");--> statement-breakpoint
CREATE INDEX "idx_payment_batches_company_status" ON "payment_batches" USING btree ("company_id","status");--> statement-breakpoint
CREATE INDEX "idx_payment_batches_company_created" ON "payment_batches" USING btree ("company_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_invoice_reminder_deliveries_company" ON "payment_invoice_reminder_deliveries" USING btree ("company_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_invoice_reminder_deliveries_invoice" ON "payment_invoice_reminder_deliveries" USING btree ("invoice_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_invoice_reminder_holds_company" ON "payment_invoice_reminder_holds" USING btree ("company_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_invoice_reminder_policy_company_default" ON "payment_invoice_reminder_policies" USING btree ("company_id") WHERE "payment_invoice_reminder_policies"."customer_email" IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_invoice_reminder_policy_company_customer" ON "payment_invoice_reminder_policies" USING btree ("company_id","customer_email") WHERE "payment_invoice_reminder_policies"."customer_email" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "idx_invoice_reminder_policy_company" ON "payment_invoice_reminder_policies" USING btree ("company_id");