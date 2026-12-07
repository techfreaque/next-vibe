CREATE TABLE "accounting_dimension_rules" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"dimension_id" uuid NOT NULL,
	"account_id" uuid,
	"keyword_pattern" text,
	"priority" integer DEFAULT 100 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "ck_accounting_dimension_rules_matcher" CHECK ("accounting_dimension_rules"."account_id" IS NOT NULL OR ("accounting_dimension_rules"."keyword_pattern" IS NOT NULL AND length(btrim("accounting_dimension_rules"."keyword_pattern")) > 0)),
	CONSTRAINT "ck_accounting_dimension_rules_priority" CHECK ("accounting_dimension_rules"."priority" between 1 and 10000)
);
--> statement-breakpoint
CREATE TABLE "accounting_dimensions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"dimension_type" text NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_by_user_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "ck_accounting_dimensions_code" CHECK (length(btrim("accounting_dimensions"."code")) between 1 and 64),
	CONSTRAINT "ck_accounting_dimensions_name" CHECK (length(btrim("accounting_dimensions"."name")) between 1 and 160)
);
--> statement-breakpoint
CREATE TABLE "journal_line_dimensions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"journal_entry_line_id" uuid NOT NULL,
	"dimension_id" uuid NOT NULL,
	"amount" numeric(14, 4) NOT NULL,
	"percentage" numeric(7, 4) NOT NULL,
	"assigned_by" text DEFAULT 'MANUAL' NOT NULL,
	"assigned_by_user_id" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "ck_journal_line_dimensions_amount_positive" CHECK ("journal_line_dimensions"."amount" > 0),
	CONSTRAINT "ck_journal_line_dimensions_pct_range" CHECK ("journal_line_dimensions"."percentage" > 0 AND "journal_line_dimensions"."percentage" <= 100)
);
--> statement-breakpoint
CREATE TABLE "financial_statement_notes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"fiscal_year" integer NOT NULL,
	"status" text DEFAULT 'status.draft' NOT NULL,
	"accounting_policies_summary" text DEFAULT '' NOT NULL,
	"going_concern_note" text DEFAULT '' NOT NULL,
	"subsequent_events_note" text,
	"contingent_liabilities_note" text,
	"profit_disposition_resolution" jsonb,
	"revision" integer DEFAULT 1 NOT NULL,
	"updated_by_user_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "financial_statement_notes_revision_positive" CHECK ("financial_statement_notes"."revision" > 0),
	CONSTRAINT "financial_statement_notes_year_valid" CHECK ("financial_statement_notes"."fiscal_year" BETWEEN 1900 AND 9999)
);
--> statement-breakpoint
CREATE TABLE "finance_budget_lines" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"budget_id" uuid NOT NULL,
	"company_id" uuid NOT NULL,
	"account_id" uuid NOT NULL,
	"month" integer NOT NULL,
	"budget_amount" numeric(14, 2) NOT NULL,
	"note" text,
	CONSTRAINT "ck_finance_budget_lines_month" CHECK ("finance_budget_lines"."month" between 1 and 12),
	CONSTRAINT "ck_finance_budget_lines_amount_nonneg" CHECK ("finance_budget_lines"."budget_amount" >= 0)
);
--> statement-breakpoint
CREATE TABLE "finance_budgets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"name" text NOT NULL,
	"fiscal_year" integer NOT NULL,
	"currency" text NOT NULL,
	"status" text DEFAULT 'DRAFT' NOT NULL,
	"dimension_id" uuid,
	"created_by_user_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "ck_finance_budgets_name" CHECK (length(btrim("finance_budgets"."name")) between 1 and 160),
	CONSTRAINT "ck_finance_budgets_fiscal_year" CHECK ("finance_budgets"."fiscal_year" between 2000 and 2100),
	CONSTRAINT "ck_finance_budgets_currency" CHECK ("finance_budgets"."currency" ~ '^[A-Z]{3}$')
);
--> statement-breakpoint
CREATE TABLE "treasury_debt_facilities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"facility_number" text NOT NULL,
	"facility_type" text NOT NULL,
	"amortization_method" text NOT NULL,
	"day_count_basis" text DEFAULT '30_360' NOT NULL,
	"name" text NOT NULL,
	"lender_name" text NOT NULL,
	"currency" text NOT NULL,
	"principal_amount" numeric(14, 2) NOT NULL,
	"annual_interest_rate_percent" numeric(6, 3) NOT NULL,
	"start_date" date NOT NULL,
	"term_months" integer NOT NULL,
	"residual_value" numeric(14, 2) DEFAULT '0.00' NOT NULL,
	"liability_account_id" uuid,
	"interest_expense_account_id" uuid,
	"cash_account_id" uuid,
	"status" text DEFAULT 'ACTIVE' NOT NULL,
	"created_by_user_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "ck_treasury_debt_facilities_term_months" CHECK ("treasury_debt_facilities"."term_months" between 1 and 360),
	CONSTRAINT "ck_treasury_debt_facilities_currency" CHECK ("treasury_debt_facilities"."currency" ~ '^[A-Z]{3}$')
);
--> statement-breakpoint
CREATE TABLE "treasury_debt_instalments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"facility_id" uuid NOT NULL,
	"company_id" uuid NOT NULL,
	"instalment_number" integer NOT NULL,
	"due_date" date NOT NULL,
	"opening_balance" numeric(14, 2) NOT NULL,
	"principal_payment" numeric(14, 2) NOT NULL,
	"interest_payment" numeric(14, 2) NOT NULL,
	"total_payment" numeric(14, 2) NOT NULL,
	"closing_balance" numeric(14, 2) NOT NULL,
	"status" text DEFAULT 'SCHEDULED' NOT NULL,
	"journal_entry_id" uuid,
	"posted_by_user_id" uuid,
	"posted_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "customer_credit_limits" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"customer_email" text NOT NULL,
	"customer_name" text,
	"currency" text NOT NULL,
	"credit_limit" numeric(14, 2) NOT NULL,
	"warning_threshold_percent" integer DEFAULT 80 NOT NULL,
	"credit_hold" boolean DEFAULT false NOT NULL,
	"hold_reason" text,
	"updated_by_user_id" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "ck_customer_credit_limits_currency" CHECK ("customer_credit_limits"."currency" ~ '^[A-Z]{3}$'),
	CONSTRAINT "ck_customer_credit_limits_amount_nonneg" CHECK ("customer_credit_limits"."credit_limit" >= 0),
	CONSTRAINT "ck_customer_credit_limits_warning_pct" CHECK ("customer_credit_limits"."warning_threshold_percent" between 1 and 100)
);
--> statement-breakpoint
CREATE TABLE "invoice_late_charge_drafts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"invoice_id" uuid NOT NULL,
	"as_of_date" date NOT NULL,
	"days_overdue" integer NOT NULL,
	"principal_amount" numeric(14, 2) NOT NULL,
	"currency" text NOT NULL,
	"regime" text NOT NULL,
	"annual_interest_rate_percent" numeric(6, 3) NOT NULL,
	"day_count_basis" integer DEFAULT 365 NOT NULL,
	"interest_amount" numeric(14, 2) NOT NULL,
	"flat_recovery_amount" numeric(14, 2) NOT NULL,
	"contractual_penalty_amount" numeric(14, 2) NOT NULL,
	"total_charge_amount" numeric(14, 2) NOT NULL,
	"status" text DEFAULT 'DRAFT' NOT NULL,
	"note" text,
	"created_by_user_id" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "ck_invoice_late_charge_drafts_currency" CHECK ("invoice_late_charge_drafts"."currency" ~ '^[A-Z]{3}$'),
	CONSTRAINT "ck_invoice_late_charge_drafts_days_pos" CHECK ("invoice_late_charge_drafts"."days_overdue" > 0),
	CONSTRAINT "ck_invoice_late_charge_drafts_basis" CHECK ("invoice_late_charge_drafts"."day_count_basis" IN (360, 365, 366)),
	CONSTRAINT "ck_invoice_late_charge_drafts_amounts_nonneg" CHECK ("invoice_late_charge_drafts"."principal_amount" > 0 AND "invoice_late_charge_drafts"."interest_amount" >= 0 AND "invoice_late_charge_drafts"."flat_recovery_amount" >= 0 AND "invoice_late_charge_drafts"."contractual_penalty_amount" >= 0 AND "invoice_late_charge_drafts"."total_charge_amount" >= 0)
);
--> statement-breakpoint
CREATE TABLE "payment_instalment_plans" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"invoice_id" uuid NOT NULL,
	"plan_number" text NOT NULL,
	"status" text DEFAULT 'ACTIVE' NOT NULL,
	"currency" text NOT NULL,
	"total_agreed_amount" numeric(14, 2) NOT NULL,
	"instalments" jsonb NOT NULL,
	"note" text,
	"created_by_user_id" uuid,
	"revision" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "ck_payment_instalment_plans_currency" CHECK ("payment_instalment_plans"."currency" ~ '^[A-Z]{3}$'),
	CONSTRAINT "ck_payment_instalment_plans_amount_pos" CHECK ("payment_instalment_plans"."total_agreed_amount" > 0),
	CONSTRAINT "ck_payment_instalment_plans_revision_pos" CHECK ("payment_instalment_plans"."revision" >= 1)
);
--> statement-breakpoint
ALTER TABLE "accounting_dimension_rules" ADD CONSTRAINT "accounting_dimension_rules_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "accounting_dimension_rules" ADD CONSTRAINT "accounting_dimension_rules_dimension_id_accounting_dimensions_id_fk" FOREIGN KEY ("dimension_id") REFERENCES "public"."accounting_dimensions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "accounting_dimension_rules" ADD CONSTRAINT "accounting_dimension_rules_account_id_account_nodes_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."account_nodes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "accounting_dimensions" ADD CONSTRAINT "accounting_dimensions_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "accounting_dimensions" ADD CONSTRAINT "accounting_dimensions_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "journal_line_dimensions" ADD CONSTRAINT "journal_line_dimensions_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "journal_line_dimensions" ADD CONSTRAINT "journal_line_dimensions_journal_entry_line_id_journal_entry_lines_id_fk" FOREIGN KEY ("journal_entry_line_id") REFERENCES "public"."journal_entry_lines"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "journal_line_dimensions" ADD CONSTRAINT "journal_line_dimensions_dimension_id_accounting_dimensions_id_fk" FOREIGN KEY ("dimension_id") REFERENCES "public"."accounting_dimensions"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "journal_line_dimensions" ADD CONSTRAINT "journal_line_dimensions_assigned_by_user_id_users_id_fk" FOREIGN KEY ("assigned_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "financial_statement_notes" ADD CONSTRAINT "financial_statement_notes_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "financial_statement_notes" ADD CONSTRAINT "financial_statement_notes_updated_by_user_id_users_id_fk" FOREIGN KEY ("updated_by_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_budget_lines" ADD CONSTRAINT "finance_budget_lines_budget_id_finance_budgets_id_fk" FOREIGN KEY ("budget_id") REFERENCES "public"."finance_budgets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_budget_lines" ADD CONSTRAINT "finance_budget_lines_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_budget_lines" ADD CONSTRAINT "finance_budget_lines_account_id_account_nodes_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."account_nodes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_budgets" ADD CONSTRAINT "finance_budgets_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_budgets" ADD CONSTRAINT "finance_budgets_dimension_id_accounting_dimensions_id_fk" FOREIGN KEY ("dimension_id") REFERENCES "public"."accounting_dimensions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_budgets" ADD CONSTRAINT "finance_budgets_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "treasury_debt_facilities" ADD CONSTRAINT "treasury_debt_facilities_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "treasury_debt_facilities" ADD CONSTRAINT "treasury_debt_facilities_liability_account_id_account_nodes_id_fk" FOREIGN KEY ("liability_account_id") REFERENCES "public"."account_nodes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "treasury_debt_facilities" ADD CONSTRAINT "treasury_debt_facilities_interest_expense_account_id_account_nodes_id_fk" FOREIGN KEY ("interest_expense_account_id") REFERENCES "public"."account_nodes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "treasury_debt_facilities" ADD CONSTRAINT "treasury_debt_facilities_cash_account_id_account_nodes_id_fk" FOREIGN KEY ("cash_account_id") REFERENCES "public"."account_nodes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "treasury_debt_facilities" ADD CONSTRAINT "treasury_debt_facilities_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "treasury_debt_instalments" ADD CONSTRAINT "treasury_debt_instalments_facility_id_treasury_debt_facilities_id_fk" FOREIGN KEY ("facility_id") REFERENCES "public"."treasury_debt_facilities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "treasury_debt_instalments" ADD CONSTRAINT "treasury_debt_instalments_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "treasury_debt_instalments" ADD CONSTRAINT "treasury_debt_instalments_journal_entry_id_journal_entries_id_fk" FOREIGN KEY ("journal_entry_id") REFERENCES "public"."journal_entries"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "treasury_debt_instalments" ADD CONSTRAINT "treasury_debt_instalments_posted_by_user_id_users_id_fk" FOREIGN KEY ("posted_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_credit_limits" ADD CONSTRAINT "customer_credit_limits_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_credit_limits" ADD CONSTRAINT "customer_credit_limits_updated_by_user_id_users_id_fk" FOREIGN KEY ("updated_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invoice_late_charge_drafts" ADD CONSTRAINT "invoice_late_charge_drafts_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invoice_late_charge_drafts" ADD CONSTRAINT "invoice_late_charge_drafts_invoice_id_payment_invoices_id_fk" FOREIGN KEY ("invoice_id") REFERENCES "public"."payment_invoices"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invoice_late_charge_drafts" ADD CONSTRAINT "invoice_late_charge_drafts_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_instalment_plans" ADD CONSTRAINT "payment_instalment_plans_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_instalment_plans" ADD CONSTRAINT "payment_instalment_plans_invoice_id_payment_invoices_id_fk" FOREIGN KEY ("invoice_id") REFERENCES "public"."payment_invoices"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_instalment_plans" ADD CONSTRAINT "payment_instalment_plans_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_accounting_dimension_rules_company_priority" ON "accounting_dimension_rules" USING btree ("company_id","is_active","priority");--> statement-breakpoint
CREATE INDEX "idx_accounting_dimension_rules_dimension" ON "accounting_dimension_rules" USING btree ("dimension_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_accounting_dimensions_company_type_code" ON "accounting_dimensions" USING btree ("company_id","dimension_type","code");--> statement-breakpoint
CREATE INDEX "idx_accounting_dimensions_company_active" ON "accounting_dimensions" USING btree ("company_id","is_active");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_journal_line_dimensions_line_dim" ON "journal_line_dimensions" USING btree ("journal_entry_line_id","dimension_id");--> statement-breakpoint
CREATE INDEX "idx_journal_line_dimensions_company_dim" ON "journal_line_dimensions" USING btree ("company_id","dimension_id");--> statement-breakpoint
CREATE UNIQUE INDEX "financial_statement_notes_company_year_unique" ON "financial_statement_notes" USING btree ("company_id","fiscal_year");--> statement-breakpoint
CREATE INDEX "financial_statement_notes_company_idx" ON "financial_statement_notes" USING btree ("company_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_finance_budget_lines_budget_account_month" ON "finance_budget_lines" USING btree ("budget_id","account_id","month");--> statement-breakpoint
CREATE INDEX "idx_finance_budget_lines_company_budget" ON "finance_budget_lines" USING btree ("company_id","budget_id");--> statement-breakpoint
CREATE INDEX "idx_finance_budgets_company_year" ON "finance_budgets" USING btree ("company_id","fiscal_year");--> statement-breakpoint
CREATE INDEX "idx_finance_budgets_dimension" ON "finance_budgets" USING btree ("dimension_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_treasury_debt_facilities_company_number" ON "treasury_debt_facilities" USING btree ("company_id","facility_number");--> statement-breakpoint
CREATE INDEX "idx_treasury_debt_facilities_company_status" ON "treasury_debt_facilities" USING btree ("company_id","status");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_treasury_debt_instalments_facility_number" ON "treasury_debt_instalments" USING btree ("facility_id","instalment_number");--> statement-breakpoint
CREATE INDEX "idx_treasury_debt_instalments_company_due" ON "treasury_debt_instalments" USING btree ("company_id","status","due_date");--> statement-breakpoint
CREATE INDEX "idx_treasury_debt_instalments_facility" ON "treasury_debt_instalments" USING btree ("facility_id","instalment_number");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_customer_credit_limits_company_email" ON "customer_credit_limits" USING btree ("company_id",lower(btrim("customer_email")));--> statement-breakpoint
CREATE INDEX "idx_customer_credit_limits_company" ON "customer_credit_limits" USING btree ("company_id");--> statement-breakpoint
CREATE INDEX "idx_invoice_late_charge_drafts_company" ON "invoice_late_charge_drafts" USING btree ("company_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_invoice_late_charge_drafts_invoice" ON "invoice_late_charge_drafts" USING btree ("invoice_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_payment_instalment_plans_company_number" ON "payment_instalment_plans" USING btree ("company_id","plan_number");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_payment_instalment_plans_active_invoice" ON "payment_instalment_plans" USING btree ("company_id","invoice_id") WHERE "payment_instalment_plans"."status" = 'ACTIVE';--> statement-breakpoint
CREATE INDEX "idx_payment_instalment_plans_company_status" ON "payment_instalment_plans" USING btree ("company_id","status");--> statement-breakpoint
CREATE INDEX "idx_payment_instalment_plans_invoice" ON "payment_instalment_plans" USING btree ("invoice_id");