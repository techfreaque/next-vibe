CREATE TABLE "financial_ratio_snapshots" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"period_kind" text NOT NULL,
	"period_start" date NOT NULL,
	"period_end" date NOT NULL,
	"formula_version" text NOT NULL,
	"currency" text NOT NULL,
	"ratios" jsonb NOT NULL,
	"amounts" jsonb NOT NULL,
	"created_by_user_id" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "cash_reserve_policies" (
	"company_id" uuid PRIMARY KEY NOT NULL,
	"reserve_months" numeric(5, 2) DEFAULT '1' NOT NULL,
	"minimum_amount" numeric(14, 2) DEFAULT '0' NOT NULL,
	"horizon_days" integer DEFAULT 30 NOT NULL,
	"outflow_buffer_percent" numeric(5, 2) DEFAULT '10' NOT NULL,
	"receivables_percent" numeric(5, 2) DEFAULT '0' NOT NULL,
	"average_months" integer DEFAULT 3 NOT NULL,
	"updated_by_user_id" uuid,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "ck_cash_reserve_policies_ranges" CHECK ("cash_reserve_policies"."reserve_months" >= 0 AND "cash_reserve_policies"."minimum_amount" >= 0 AND "cash_reserve_policies"."horizon_days" BETWEEN 1 AND 365 AND "cash_reserve_policies"."outflow_buffer_percent" BETWEEN 0 AND 100 AND "cash_reserve_policies"."receivables_percent" BETWEEN 0 AND 100 AND "cash_reserve_policies"."average_months" BETWEEN 1 AND 24)
);
--> statement-breakpoint
CREATE TABLE "inventory_landed_cost_lines" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"landed_cost_id" uuid NOT NULL,
	"company_id" uuid NOT NULL,
	"lot_id" uuid NOT NULL,
	"warehouse_id" uuid NOT NULL,
	"product_id" uuid NOT NULL,
	"basis" numeric(18, 4) NOT NULL,
	"received_qty" numeric(12, 4) NOT NULL,
	"on_hand_qty" numeric(12, 4) NOT NULL,
	"amount" numeric(14, 2) NOT NULL,
	"inventory_amount" numeric(14, 2) NOT NULL,
	"cogs_amount" numeric(14, 2) NOT NULL,
	"unit_cost_before" numeric(14, 4),
	"unit_cost_after" numeric(14, 4),
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "ck_inventory_landed_cost_lines_amount" CHECK ("inventory_landed_cost_lines"."amount" >= 0)
);
--> statement-breakpoint
CREATE TABLE "inventory_landed_costs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"bill_id" uuid,
	"reference" text NOT NULL,
	"method" text NOT NULL,
	"allocation_date" date NOT NULL,
	"currency" text NOT NULL,
	"amount" numeric(14, 2) NOT NULL,
	"inventory_amount" numeric(14, 2) NOT NULL,
	"cogs_amount" numeric(14, 2) NOT NULL,
	"counter_account_id" uuid,
	"journal_entry_id" uuid,
	"skip_reason" text,
	"note" text,
	"created_by_user_id" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "ck_inventory_landed_costs_amount" CHECK ("inventory_landed_costs"."amount" > 0),
	CONSTRAINT "ck_inventory_landed_costs_split" CHECK ("inventory_landed_costs"."inventory_amount" >= 0 AND "inventory_landed_costs"."cogs_amount" >= 0 AND "inventory_landed_costs"."inventory_amount" + "inventory_landed_costs"."cogs_amount" = "inventory_landed_costs"."amount")
);
--> statement-breakpoint
CREATE TABLE "direct_debit_collection_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"collection_id" uuid NOT NULL,
	"company_id" uuid NOT NULL,
	"invoice_id" uuid NOT NULL,
	"mandate_id" uuid NOT NULL,
	"amount" numeric(14, 2) NOT NULL,
	"sequence_type" text NOT NULL,
	"end_to_end_id" text NOT NULL,
	"status" text NOT NULL,
	"return_reason" text,
	"returned_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "ck_direct_debit_items_amount" CHECK ("direct_debit_collection_items"."amount" > 0)
);
--> statement-breakpoint
CREATE TABLE "direct_debit_collections" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"collection_number" text NOT NULL,
	"collection_date" date NOT NULL,
	"currency" text NOT NULL,
	"total" numeric(14, 2) NOT NULL,
	"item_count" integer NOT NULL,
	"message_id" text NOT NULL,
	"creditor_id" text NOT NULL,
	"file_name" text NOT NULL,
	"xml" text NOT NULL,
	"xml_sha256" text NOT NULL,
	"created_by_user_id" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "ck_direct_debit_collections_total" CHECK ("direct_debit_collections"."total" > 0)
);
--> statement-breakpoint
CREATE TABLE "direct_debit_settings" (
	"company_id" uuid PRIMARY KEY NOT NULL,
	"creditor_id" text NOT NULL,
	"updated_by_user_id" uuid,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sepa_mandates" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"partner_id" uuid NOT NULL,
	"reference" text NOT NULL,
	"scheme" text NOT NULL,
	"signed_on" date NOT NULL,
	"debtor_name" text NOT NULL,
	"iban" text NOT NULL,
	"bic" text,
	"status" text NOT NULL,
	"last_collection_on" date,
	"revoked_at" timestamp,
	"revoke_reason" text,
	"note" text,
	"created_by_user_id" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "financial_ratio_snapshots" ADD CONSTRAINT "financial_ratio_snapshots_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "financial_ratio_snapshots" ADD CONSTRAINT "financial_ratio_snapshots_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cash_reserve_policies" ADD CONSTRAINT "cash_reserve_policies_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cash_reserve_policies" ADD CONSTRAINT "cash_reserve_policies_updated_by_user_id_users_id_fk" FOREIGN KEY ("updated_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_landed_cost_lines" ADD CONSTRAINT "inventory_landed_cost_lines_landed_cost_id_inventory_landed_costs_id_fk" FOREIGN KEY ("landed_cost_id") REFERENCES "public"."inventory_landed_costs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_landed_cost_lines" ADD CONSTRAINT "inventory_landed_cost_lines_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_landed_cost_lines" ADD CONSTRAINT "inventory_landed_cost_lines_lot_id_inventory_cost_lots_id_fk" FOREIGN KEY ("lot_id") REFERENCES "public"."inventory_cost_lots"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_landed_cost_lines" ADD CONSTRAINT "inventory_landed_cost_lines_warehouse_id_warehouses_id_fk" FOREIGN KEY ("warehouse_id") REFERENCES "public"."warehouses"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_landed_cost_lines" ADD CONSTRAINT "inventory_landed_cost_lines_product_id_catalog_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."catalog_products"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_landed_costs" ADD CONSTRAINT "inventory_landed_costs_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_landed_costs" ADD CONSTRAINT "inventory_landed_costs_bill_id_payment_bills_id_fk" FOREIGN KEY ("bill_id") REFERENCES "public"."payment_bills"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_landed_costs" ADD CONSTRAINT "inventory_landed_costs_counter_account_id_account_nodes_id_fk" FOREIGN KEY ("counter_account_id") REFERENCES "public"."account_nodes"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_landed_costs" ADD CONSTRAINT "inventory_landed_costs_journal_entry_id_journal_entries_id_fk" FOREIGN KEY ("journal_entry_id") REFERENCES "public"."journal_entries"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_landed_costs" ADD CONSTRAINT "inventory_landed_costs_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "direct_debit_collection_items" ADD CONSTRAINT "direct_debit_collection_items_collection_id_direct_debit_collections_id_fk" FOREIGN KEY ("collection_id") REFERENCES "public"."direct_debit_collections"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "direct_debit_collection_items" ADD CONSTRAINT "direct_debit_collection_items_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "direct_debit_collection_items" ADD CONSTRAINT "direct_debit_collection_items_invoice_id_payment_invoices_id_fk" FOREIGN KEY ("invoice_id") REFERENCES "public"."payment_invoices"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "direct_debit_collection_items" ADD CONSTRAINT "direct_debit_collection_items_mandate_id_sepa_mandates_id_fk" FOREIGN KEY ("mandate_id") REFERENCES "public"."sepa_mandates"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "direct_debit_collections" ADD CONSTRAINT "direct_debit_collections_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "direct_debit_collections" ADD CONSTRAINT "direct_debit_collections_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "direct_debit_settings" ADD CONSTRAINT "direct_debit_settings_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "direct_debit_settings" ADD CONSTRAINT "direct_debit_settings_updated_by_user_id_users_id_fk" FOREIGN KEY ("updated_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sepa_mandates" ADD CONSTRAINT "sepa_mandates_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sepa_mandates" ADD CONSTRAINT "sepa_mandates_partner_id_contact_partners_id_fk" FOREIGN KEY ("partner_id") REFERENCES "public"."contact_partners"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sepa_mandates" ADD CONSTRAINT "sepa_mandates_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_financial_ratio_snapshots_period" ON "financial_ratio_snapshots" USING btree ("company_id","period_kind","period_end","formula_version");--> statement-breakpoint
CREATE INDEX "idx_financial_ratio_snapshots_company" ON "financial_ratio_snapshots" USING btree ("company_id","period_end");--> statement-breakpoint
CREATE INDEX "idx_inventory_landed_cost_lines_cost" ON "inventory_landed_cost_lines" USING btree ("landed_cost_id");--> statement-breakpoint
CREATE INDEX "idx_inventory_landed_cost_lines_lot" ON "inventory_landed_cost_lines" USING btree ("lot_id");--> statement-breakpoint
CREATE INDEX "idx_inventory_landed_costs_company" ON "inventory_landed_costs" USING btree ("company_id","allocation_date");--> statement-breakpoint
CREATE INDEX "idx_inventory_landed_costs_bill" ON "inventory_landed_costs" USING btree ("bill_id");--> statement-breakpoint
CREATE INDEX "idx_direct_debit_items_collection" ON "direct_debit_collection_items" USING btree ("collection_id");--> statement-breakpoint
CREATE INDEX "idx_direct_debit_items_invoice" ON "direct_debit_collection_items" USING btree ("invoice_id","status");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_direct_debit_collections_number" ON "direct_debit_collections" USING btree ("company_id","collection_number");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_sepa_mandates_company_reference" ON "sepa_mandates" USING btree ("company_id","reference");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_sepa_mandates_active_partner_scheme" ON "sepa_mandates" USING btree ("partner_id","scheme") WHERE "sepa_mandates"."status" = 'enums.mandateStatus.active';--> statement-breakpoint
CREATE INDEX "idx_sepa_mandates_company" ON "sepa_mandates" USING btree ("company_id","status");