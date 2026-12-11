CREATE TABLE "payroll_account_mappings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"gross_wage_expense_account_id" uuid NOT NULL,
	"employer_social_expense_account_id" uuid NOT NULL,
	"employer_health_expense_account_id" uuid NOT NULL,
	"net_wages_payable_account_id" uuid NOT NULL,
	"income_tax_payable_account_id" uuid NOT NULL,
	"social_fund_payable_account_id" uuid NOT NULL,
	"health_fund_payable_account_id" uuid NOT NULL,
	"other_deductions_payable_account_id" uuid,
	"updated_by_user_id" uuid NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "payroll_import_batches" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"batch_number" text NOT NULL,
	"payroll_period" text NOT NULL,
	"pay_date" date NOT NULL,
	"source_format" text NOT NULL,
	"source_file_name" text,
	"source_sha256" text,
	"currency" text NOT NULL,
	"employee_count" integer NOT NULL,
	"total_gross_cents" integer NOT NULL,
	"total_employer_social_cents" integer NOT NULL,
	"total_employer_health_cents" integer NOT NULL,
	"total_employee_social_cents" integer NOT NULL,
	"total_employee_health_cents" integer NOT NULL,
	"total_income_tax_cents" integer NOT NULL,
	"total_other_deductions_cents" integer NOT NULL,
	"total_net_payable_cents" integer NOT NULL,
	"is_balanced" boolean NOT NULL,
	"discrepancy_cents" integer NOT NULL,
	"status" text DEFAULT 'DRAFT' NOT NULL,
	"journal_entry_id" uuid,
	"reversal_journal_entry_id" uuid,
	"idempotency_key" text,
	"post_idempotency_key" text,
	"reversal_idempotency_key" text,
	"notes" text,
	"created_by_user_id" uuid NOT NULL,
	"posted_at" timestamp,
	"reversed_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "ck_payroll_import_batches_period" CHECK ("payroll_import_batches"."payroll_period" ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
	CONSTRAINT "ck_payroll_import_batches_currency" CHECK ("payroll_import_batches"."currency" ~ '^[A-Z]{3}$'),
	CONSTRAINT "ck_payroll_import_batches_employee_count" CHECK ("payroll_import_batches"."employee_count" >= 1),
	CONSTRAINT "ck_payroll_import_batches_gross_nonneg" CHECK ("payroll_import_batches"."total_gross_cents" >= 0),
	CONSTRAINT "ck_payroll_import_batches_er_social_nonneg" CHECK ("payroll_import_batches"."total_employer_social_cents" >= 0),
	CONSTRAINT "ck_payroll_import_batches_er_health_nonneg" CHECK ("payroll_import_batches"."total_employer_health_cents" >= 0),
	CONSTRAINT "ck_payroll_import_batches_ee_social_nonneg" CHECK ("payroll_import_batches"."total_employee_social_cents" >= 0),
	CONSTRAINT "ck_payroll_import_batches_ee_health_nonneg" CHECK ("payroll_import_batches"."total_employee_health_cents" >= 0),
	CONSTRAINT "ck_payroll_import_batches_tax_nonneg" CHECK ("payroll_import_batches"."total_income_tax_cents" >= 0),
	CONSTRAINT "ck_payroll_import_batches_other_nonneg" CHECK ("payroll_import_batches"."total_other_deductions_cents" >= 0),
	CONSTRAINT "ck_payroll_import_batches_net_nonneg" CHECK ("payroll_import_batches"."total_net_payable_cents" >= 0)
);
--> statement-breakpoint
CREATE TABLE "payroll_import_lines" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"batch_id" uuid NOT NULL,
	"company_id" uuid NOT NULL,
	"employee_ref" text NOT NULL,
	"cost_centre_code" text,
	"gross_cents" integer NOT NULL,
	"employer_social_cents" integer NOT NULL,
	"employer_health_cents" integer NOT NULL,
	"employee_social_cents" integer NOT NULL,
	"employee_health_cents" integer NOT NULL,
	"income_tax_cents" integer NOT NULL,
	"other_deductions_cents" integer NOT NULL,
	"net_payable_cents" integer NOT NULL,
	"line_discrepancy_cents" integer NOT NULL,
	CONSTRAINT "ck_payroll_import_lines_gross_nonneg" CHECK ("payroll_import_lines"."gross_cents" >= 0),
	CONSTRAINT "ck_payroll_import_lines_er_social_nonneg" CHECK ("payroll_import_lines"."employer_social_cents" >= 0),
	CONSTRAINT "ck_payroll_import_lines_er_health_nonneg" CHECK ("payroll_import_lines"."employer_health_cents" >= 0),
	CONSTRAINT "ck_payroll_import_lines_ee_social_nonneg" CHECK ("payroll_import_lines"."employee_social_cents" >= 0),
	CONSTRAINT "ck_payroll_import_lines_ee_health_nonneg" CHECK ("payroll_import_lines"."employee_health_cents" >= 0),
	CONSTRAINT "ck_payroll_import_lines_tax_nonneg" CHECK ("payroll_import_lines"."income_tax_cents" >= 0),
	CONSTRAINT "ck_payroll_import_lines_other_nonneg" CHECK ("payroll_import_lines"."other_deductions_cents" >= 0),
	CONSTRAINT "ck_payroll_import_lines_net_nonneg" CHECK ("payroll_import_lines"."net_payable_cents" >= 0)
);
--> statement-breakpoint
ALTER TABLE "payroll_account_mappings" ADD CONSTRAINT "payroll_account_mappings_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payroll_account_mappings" ADD CONSTRAINT "payroll_account_mappings_gross_wage_expense_account_id_account_nodes_id_fk" FOREIGN KEY ("gross_wage_expense_account_id") REFERENCES "public"."account_nodes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payroll_account_mappings" ADD CONSTRAINT "payroll_account_mappings_employer_social_expense_account_id_account_nodes_id_fk" FOREIGN KEY ("employer_social_expense_account_id") REFERENCES "public"."account_nodes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payroll_account_mappings" ADD CONSTRAINT "payroll_account_mappings_employer_health_expense_account_id_account_nodes_id_fk" FOREIGN KEY ("employer_health_expense_account_id") REFERENCES "public"."account_nodes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payroll_account_mappings" ADD CONSTRAINT "payroll_account_mappings_net_wages_payable_account_id_account_nodes_id_fk" FOREIGN KEY ("net_wages_payable_account_id") REFERENCES "public"."account_nodes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payroll_account_mappings" ADD CONSTRAINT "payroll_account_mappings_income_tax_payable_account_id_account_nodes_id_fk" FOREIGN KEY ("income_tax_payable_account_id") REFERENCES "public"."account_nodes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payroll_account_mappings" ADD CONSTRAINT "payroll_account_mappings_social_fund_payable_account_id_account_nodes_id_fk" FOREIGN KEY ("social_fund_payable_account_id") REFERENCES "public"."account_nodes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payroll_account_mappings" ADD CONSTRAINT "payroll_account_mappings_health_fund_payable_account_id_account_nodes_id_fk" FOREIGN KEY ("health_fund_payable_account_id") REFERENCES "public"."account_nodes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payroll_account_mappings" ADD CONSTRAINT "payroll_account_mappings_other_deductions_payable_account_id_account_nodes_id_fk" FOREIGN KEY ("other_deductions_payable_account_id") REFERENCES "public"."account_nodes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payroll_account_mappings" ADD CONSTRAINT "payroll_account_mappings_updated_by_user_id_users_id_fk" FOREIGN KEY ("updated_by_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payroll_import_batches" ADD CONSTRAINT "payroll_import_batches_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payroll_import_batches" ADD CONSTRAINT "payroll_import_batches_journal_entry_id_journal_entries_id_fk" FOREIGN KEY ("journal_entry_id") REFERENCES "public"."journal_entries"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payroll_import_batches" ADD CONSTRAINT "payroll_import_batches_reversal_journal_entry_id_journal_entries_id_fk" FOREIGN KEY ("reversal_journal_entry_id") REFERENCES "public"."journal_entries"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payroll_import_batches" ADD CONSTRAINT "payroll_import_batches_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payroll_import_lines" ADD CONSTRAINT "payroll_import_lines_batch_id_payroll_import_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."payroll_import_batches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payroll_import_lines" ADD CONSTRAINT "payroll_import_lines_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_payroll_account_mappings_company" ON "payroll_account_mappings" USING btree ("company_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_payroll_import_batches_company_number" ON "payroll_import_batches" USING btree ("company_id","batch_number");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_payroll_import_batches_company_idempotency" ON "payroll_import_batches" USING btree ("company_id","idempotency_key") WHERE "payroll_import_batches"."idempotency_key" is not null;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_payroll_import_batches_company_post_idempotency" ON "payroll_import_batches" USING btree ("company_id","post_idempotency_key") WHERE "payroll_import_batches"."post_idempotency_key" is not null;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_payroll_import_batches_company_rev_idempotency" ON "payroll_import_batches" USING btree ("company_id","reversal_idempotency_key") WHERE "payroll_import_batches"."reversal_idempotency_key" is not null;--> statement-breakpoint
CREATE INDEX "idx_payroll_import_batches_company_period" ON "payroll_import_batches" USING btree ("company_id","payroll_period");--> statement-breakpoint
CREATE INDEX "idx_payroll_import_batches_company_status" ON "payroll_import_batches" USING btree ("company_id","status");--> statement-breakpoint
CREATE INDEX "idx_payroll_import_batches_company_sha" ON "payroll_import_batches" USING btree ("company_id","source_sha256");--> statement-breakpoint
CREATE INDEX "idx_payroll_import_lines_batch" ON "payroll_import_lines" USING btree ("batch_id");--> statement-breakpoint
CREATE INDEX "idx_payroll_import_lines_company_batch" ON "payroll_import_lines" USING btree ("company_id","batch_id");