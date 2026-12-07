CREATE TABLE "fixed_asset_lifecycle_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"asset_id" uuid NOT NULL,
	"event_type" text NOT NULL,
	"event_date" date NOT NULL,
	"currency" text NOT NULL,
	"amount_cents" integer NOT NULL,
	"accumulated_depreciation_cents" integer DEFAULT 0 NOT NULL,
	"proceeds_cents" integer DEFAULT 0 NOT NULL,
	"net_book_value_cents" integer DEFAULT 0 NOT NULL,
	"gain_or_loss_cents" integer DEFAULT 0 NOT NULL,
	"journal_entry_id" uuid NOT NULL,
	"notes" text,
	"idempotency_key" text NOT NULL,
	"created_by_user_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "ck_fixed_asset_lifecycle_amount_positive" CHECK ("fixed_asset_lifecycle_events"."amount_cents" > 0),
	CONSTRAINT "ck_fixed_asset_lifecycle_non_negative" CHECK ("fixed_asset_lifecycle_events"."accumulated_depreciation_cents" >= 0
        AND "fixed_asset_lifecycle_events"."proceeds_cents" >= 0
        AND "fixed_asset_lifecycle_events"."net_book_value_cents" >= 0),
	CONSTRAINT "ck_fixed_asset_lifecycle_currency" CHECK ("fixed_asset_lifecycle_events"."currency" ~ '^[A-Z]{3}$'),
	CONSTRAINT "ck_fixed_asset_lifecycle_idempotency_key" CHECK (length(btrim("fixed_asset_lifecycle_events"."idempotency_key")) BETWEEN 1 AND 128)
);
--> statement-breakpoint
CREATE TABLE "fixed_asset_tax_profiles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"asset_id" uuid NOT NULL,
	"country_profile" text NOT NULL,
	"tax_group" text NOT NULL,
	"useful_life_years" integer NOT NULL,
	"tax_method" text NOT NULL,
	"tax_cost_basis_cents" integer NOT NULL,
	"tax_start_year" integer NOT NULL,
	"tax_start_month" integer NOT NULL,
	"interrupted_years" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"notes" text,
	"updated_by_user_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "ck_fixed_asset_tax_profiles_life_positive" CHECK ("fixed_asset_tax_profiles"."useful_life_years" > 0 AND "fixed_asset_tax_profiles"."useful_life_years" <= 100),
	CONSTRAINT "ck_fixed_asset_tax_profiles_basis_positive" CHECK ("fixed_asset_tax_profiles"."tax_cost_basis_cents" > 0),
	CONSTRAINT "ck_fixed_asset_tax_profiles_start_year" CHECK ("fixed_asset_tax_profiles"."tax_start_year" BETWEEN 1900 AND 2999),
	CONSTRAINT "ck_fixed_asset_tax_profiles_start_month" CHECK ("fixed_asset_tax_profiles"."tax_start_month" BETWEEN 1 AND 12)
);
--> statement-breakpoint
CREATE TABLE "accounting_provision_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"provision_id" uuid NOT NULL,
	"company_id" uuid NOT NULL,
	"event_type" text NOT NULL,
	"event_date" date NOT NULL,
	"amount_cents" bigint NOT NULL,
	"counter_account_id" uuid,
	"journal_entry_id" uuid NOT NULL,
	"notes" text,
	"idempotency_key" text NOT NULL,
	"created_by_user_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "ck_accounting_provision_events_amount_positive" CHECK ("accounting_provision_events"."amount_cents" > 0)
);
--> statement-breakpoint
CREATE TABLE "accounting_provisions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"provision_number" text NOT NULL,
	"kind" text NOT NULL,
	"status" text DEFAULT 'DRAFT' NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"basis_summary" text NOT NULL,
	"counterparty_name" text,
	"source_document_ref" text,
	"currency" text NOT NULL,
	"original_amount_cents" bigint NOT NULL,
	"released_amount_cents" bigint DEFAULT 0 NOT NULL,
	"utilized_amount_cents" bigint DEFAULT 0 NOT NULL,
	"expense_account_id" uuid NOT NULL,
	"provision_account_id" uuid NOT NULL,
	"effective_date" date NOT NULL,
	"review_date" date,
	"created_by_user_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "ck_accounting_provisions_original_positive" CHECK ("accounting_provisions"."original_amount_cents" > 0),
	CONSTRAINT "ck_accounting_provisions_released_nonneg" CHECK ("accounting_provisions"."released_amount_cents" >= 0),
	CONSTRAINT "ck_accounting_provisions_utilized_nonneg" CHECK ("accounting_provisions"."utilized_amount_cents" >= 0),
	CONSTRAINT "ck_accounting_provisions_balance_bounds" CHECK ("accounting_provisions"."released_amount_cents" + "accounting_provisions"."utilized_amount_cents" <= "accounting_provisions"."original_amount_cents"),
	CONSTRAINT "ck_accounting_provisions_distinct_accounts" CHECK ("accounting_provisions"."expense_account_id" <> "accounting_provisions"."provision_account_id"),
	CONSTRAINT "ck_accounting_provisions_currency" CHECK ("accounting_provisions"."currency" ~ '^[A-Z]{3}$')
);
--> statement-breakpoint
CREATE TABLE "warehouse_bins" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"warehouse_id" uuid NOT NULL,
	"code" text NOT NULL,
	"zone" text,
	"aisle" text,
	"shelf" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "uq_warehouse_bins_warehouse_code" UNIQUE("warehouse_id","code"),
	CONSTRAINT "ck_warehouse_bins_code_nonempty" CHECK (length(btrim("warehouse_bins"."code")) between 1 and 64)
);
--> statement-breakpoint
CREATE TABLE "inventory_cost_lots" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"warehouse_id" uuid NOT NULL,
	"product_id" uuid NOT NULL,
	"bin_id" uuid,
	"tracking_type" text DEFAULT 'BATCH_LOT' NOT NULL,
	"lot_number" text NOT NULL,
	"serial_number" text,
	"received_at" timestamp DEFAULT now() NOT NULL,
	"expires_at" date,
	"initial_qty" numeric(12, 4) NOT NULL,
	"remaining_qty" numeric(12, 4) NOT NULL,
	"unit_cost_cents" integer NOT NULL,
	"currency" text NOT NULL,
	"source_reference" text,
	"status" text DEFAULT 'OPEN' NOT NULL,
	"created_by_user_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "ck_inventory_cost_lots_initial_qty_pos" CHECK ("inventory_cost_lots"."initial_qty" > 0),
	CONSTRAINT "ck_inventory_cost_lots_remaining_bounds" CHECK ("inventory_cost_lots"."remaining_qty" >= 0 AND "inventory_cost_lots"."remaining_qty" <= "inventory_cost_lots"."initial_qty"),
	CONSTRAINT "ck_inventory_cost_lots_unit_cost_nonneg" CHECK ("inventory_cost_lots"."unit_cost_cents" >= 0),
	CONSTRAINT "ck_inventory_cost_lots_currency" CHECK ("inventory_cost_lots"."currency" ~ '^[A-Z]{3}$'),
	CONSTRAINT "ck_inventory_cost_lots_serial_rule" CHECK ("inventory_cost_lots"."tracking_type" <> 'SERIAL' OR ("inventory_cost_lots"."initial_qty" = 1 AND "inventory_cost_lots"."serial_number" IS NOT NULL AND length(btrim("inventory_cost_lots"."serial_number")) > 0))
);
--> statement-breakpoint
CREATE TABLE "inventory_fifo_allocations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"lot_id" uuid NOT NULL,
	"warehouse_id" uuid NOT NULL,
	"product_id" uuid NOT NULL,
	"movement_reference" text NOT NULL,
	"issued_at" timestamp DEFAULT now() NOT NULL,
	"quantity_issued" numeric(12, 4) NOT NULL,
	"unit_cost_cents" integer NOT NULL,
	"total_cost_cents" integer NOT NULL,
	"currency" text NOT NULL,
	"idempotency_key" text NOT NULL,
	"created_by_user_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "ck_inventory_fifo_alloc_qty_pos" CHECK ("inventory_fifo_allocations"."quantity_issued" > 0),
	CONSTRAINT "ck_inventory_fifo_alloc_unit_cost_nonneg" CHECK ("inventory_fifo_allocations"."unit_cost_cents" >= 0),
	CONSTRAINT "ck_inventory_fifo_alloc_total_cost_nonneg" CHECK ("inventory_fifo_allocations"."total_cost_cents" >= 0),
	CONSTRAINT "ck_inventory_fifo_alloc_currency" CHECK ("inventory_fifo_allocations"."currency" ~ '^[A-Z]{3}$')
);
--> statement-breakpoint
CREATE TABLE "inventory_stocktake_lines" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_id" uuid NOT NULL,
	"product_id" uuid NOT NULL,
	"bin_id" uuid,
	"lot_id" uuid,
	"system_qty" numeric(12, 4) NOT NULL,
	"counted_qty" numeric(12, 4) NOT NULL,
	"variance_qty" numeric(12, 4) NOT NULL,
	"unit_cost_cents" integer NOT NULL,
	"variance_value_cents" integer NOT NULL,
	"reason" text,
	CONSTRAINT "ck_stocktake_lines_counted_nonneg" CHECK ("inventory_stocktake_lines"."counted_qty" >= 0),
	CONSTRAINT "ck_stocktake_lines_unit_cost_nonneg" CHECK ("inventory_stocktake_lines"."unit_cost_cents" >= 0)
);
--> statement-breakpoint
CREATE TABLE "inventory_stocktake_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"warehouse_id" uuid NOT NULL,
	"session_number" text NOT NULL,
	"as_of_date" date NOT NULL,
	"currency" text NOT NULL,
	"status" text DEFAULT 'DRAFT' NOT NULL,
	"inventory_asset_account_id" uuid,
	"variance_account_id" uuid,
	"variance_journal_entry_id" uuid,
	"notes" text,
	"idempotency_key" text,
	"created_by_user_id" uuid NOT NULL,
	"posted_by_user_id" uuid,
	"posted_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "ck_stocktake_sessions_currency" CHECK ("inventory_stocktake_sessions"."currency" ~ '^[A-Z]{3}$')
);
--> statement-breakpoint
CREATE TABLE "mutual_offset_allocations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"offset_id" uuid NOT NULL,
	"company_id" uuid NOT NULL,
	"side" text NOT NULL,
	"invoice_id" uuid,
	"bill_id" uuid,
	"document_number" text NOT NULL,
	"allocated_cents" integer NOT NULL,
	"open_before_cents" integer NOT NULL,
	"settlement_journal_entry_id" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "ck_mutual_offset_allocations_positive" CHECK ("mutual_offset_allocations"."allocated_cents" > 0),
	CONSTRAINT "ck_mutual_offset_allocations_open_nonneg" CHECK ("mutual_offset_allocations"."open_before_cents" >= 0),
	CONSTRAINT "ck_mutual_offset_allocations_side_fk" CHECK (("mutual_offset_allocations"."side" = 'RECEIVABLE' AND "mutual_offset_allocations"."invoice_id" IS NOT NULL AND "mutual_offset_allocations"."bill_id" IS NULL) OR ("mutual_offset_allocations"."side" = 'PAYABLE' AND "mutual_offset_allocations"."bill_id" IS NOT NULL AND "mutual_offset_allocations"."invoice_id" IS NULL))
);
--> statement-breakpoint
CREATE TABLE "mutual_offsets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"offset_number" text NOT NULL,
	"counterparty_name" text NOT NULL,
	"counterparty_tax_id" text,
	"currency" text NOT NULL,
	"offset_date" date NOT NULL,
	"total_offset_cents" integer NOT NULL,
	"status" text DEFAULT 'DRAFT' NOT NULL,
	"ar_account_id" uuid NOT NULL,
	"ap_account_id" uuid NOT NULL,
	"written_notice_reference" text,
	"notes" text,
	"journal_entry_id" uuid,
	"reversal_journal_entry_id" uuid,
	"created_by_user_id" uuid NOT NULL,
	"posted_by_user_id" uuid,
	"posted_at" timestamp,
	"reversed_at" timestamp,
	"idempotency_key" text,
	"post_idempotency_key" text,
	"reversal_idempotency_key" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "ck_mutual_offsets_total_positive" CHECK ("mutual_offsets"."total_offset_cents" > 0),
	CONSTRAINT "ck_mutual_offsets_currency" CHECK ("mutual_offsets"."currency" ~ '^[A-Z]{3}$')
);
--> statement-breakpoint
ALTER TABLE "fixed_asset_lifecycle_events" ADD CONSTRAINT "fixed_asset_lifecycle_events_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fixed_asset_lifecycle_events" ADD CONSTRAINT "fixed_asset_lifecycle_events_asset_id_fixed_assets_id_fk" FOREIGN KEY ("asset_id") REFERENCES "public"."fixed_assets"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fixed_asset_lifecycle_events" ADD CONSTRAINT "fixed_asset_lifecycle_events_journal_entry_id_journal_entries_id_fk" FOREIGN KEY ("journal_entry_id") REFERENCES "public"."journal_entries"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fixed_asset_lifecycle_events" ADD CONSTRAINT "fixed_asset_lifecycle_events_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fixed_asset_tax_profiles" ADD CONSTRAINT "fixed_asset_tax_profiles_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fixed_asset_tax_profiles" ADD CONSTRAINT "fixed_asset_tax_profiles_asset_id_fixed_assets_id_fk" FOREIGN KEY ("asset_id") REFERENCES "public"."fixed_assets"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fixed_asset_tax_profiles" ADD CONSTRAINT "fixed_asset_tax_profiles_updated_by_user_id_users_id_fk" FOREIGN KEY ("updated_by_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "accounting_provision_events" ADD CONSTRAINT "accounting_provision_events_provision_id_accounting_provisions_id_fk" FOREIGN KEY ("provision_id") REFERENCES "public"."accounting_provisions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "accounting_provision_events" ADD CONSTRAINT "accounting_provision_events_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "accounting_provision_events" ADD CONSTRAINT "accounting_provision_events_counter_account_id_account_nodes_id_fk" FOREIGN KEY ("counter_account_id") REFERENCES "public"."account_nodes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "accounting_provision_events" ADD CONSTRAINT "accounting_provision_events_journal_entry_id_journal_entries_id_fk" FOREIGN KEY ("journal_entry_id") REFERENCES "public"."journal_entries"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "accounting_provision_events" ADD CONSTRAINT "accounting_provision_events_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "accounting_provisions" ADD CONSTRAINT "accounting_provisions_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "accounting_provisions" ADD CONSTRAINT "accounting_provisions_expense_account_id_account_nodes_id_fk" FOREIGN KEY ("expense_account_id") REFERENCES "public"."account_nodes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "accounting_provisions" ADD CONSTRAINT "accounting_provisions_provision_account_id_account_nodes_id_fk" FOREIGN KEY ("provision_account_id") REFERENCES "public"."account_nodes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "accounting_provisions" ADD CONSTRAINT "accounting_provisions_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "warehouse_bins" ADD CONSTRAINT "warehouse_bins_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "warehouse_bins" ADD CONSTRAINT "warehouse_bins_warehouse_id_warehouses_id_fk" FOREIGN KEY ("warehouse_id") REFERENCES "public"."warehouses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_cost_lots" ADD CONSTRAINT "inventory_cost_lots_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_cost_lots" ADD CONSTRAINT "inventory_cost_lots_warehouse_id_warehouses_id_fk" FOREIGN KEY ("warehouse_id") REFERENCES "public"."warehouses"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_cost_lots" ADD CONSTRAINT "inventory_cost_lots_product_id_catalog_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."catalog_products"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_cost_lots" ADD CONSTRAINT "inventory_cost_lots_bin_id_warehouse_bins_id_fk" FOREIGN KEY ("bin_id") REFERENCES "public"."warehouse_bins"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_cost_lots" ADD CONSTRAINT "inventory_cost_lots_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_fifo_allocations" ADD CONSTRAINT "inventory_fifo_allocations_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_fifo_allocations" ADD CONSTRAINT "inventory_fifo_allocations_lot_id_inventory_cost_lots_id_fk" FOREIGN KEY ("lot_id") REFERENCES "public"."inventory_cost_lots"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_fifo_allocations" ADD CONSTRAINT "inventory_fifo_allocations_warehouse_id_warehouses_id_fk" FOREIGN KEY ("warehouse_id") REFERENCES "public"."warehouses"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_fifo_allocations" ADD CONSTRAINT "inventory_fifo_allocations_product_id_catalog_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."catalog_products"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_fifo_allocations" ADD CONSTRAINT "inventory_fifo_allocations_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_stocktake_lines" ADD CONSTRAINT "inventory_stocktake_lines_session_id_inventory_stocktake_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."inventory_stocktake_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_stocktake_lines" ADD CONSTRAINT "inventory_stocktake_lines_product_id_catalog_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."catalog_products"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_stocktake_lines" ADD CONSTRAINT "inventory_stocktake_lines_bin_id_warehouse_bins_id_fk" FOREIGN KEY ("bin_id") REFERENCES "public"."warehouse_bins"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_stocktake_lines" ADD CONSTRAINT "inventory_stocktake_lines_lot_id_inventory_cost_lots_id_fk" FOREIGN KEY ("lot_id") REFERENCES "public"."inventory_cost_lots"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_stocktake_sessions" ADD CONSTRAINT "inventory_stocktake_sessions_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_stocktake_sessions" ADD CONSTRAINT "inventory_stocktake_sessions_warehouse_id_warehouses_id_fk" FOREIGN KEY ("warehouse_id") REFERENCES "public"."warehouses"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_stocktake_sessions" ADD CONSTRAINT "inventory_stocktake_sessions_inventory_asset_account_id_account_nodes_id_fk" FOREIGN KEY ("inventory_asset_account_id") REFERENCES "public"."account_nodes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_stocktake_sessions" ADD CONSTRAINT "inventory_stocktake_sessions_variance_account_id_account_nodes_id_fk" FOREIGN KEY ("variance_account_id") REFERENCES "public"."account_nodes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_stocktake_sessions" ADD CONSTRAINT "inventory_stocktake_sessions_variance_journal_entry_id_journal_entries_id_fk" FOREIGN KEY ("variance_journal_entry_id") REFERENCES "public"."journal_entries"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_stocktake_sessions" ADD CONSTRAINT "inventory_stocktake_sessions_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_stocktake_sessions" ADD CONSTRAINT "inventory_stocktake_sessions_posted_by_user_id_users_id_fk" FOREIGN KEY ("posted_by_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mutual_offset_allocations" ADD CONSTRAINT "mutual_offset_allocations_offset_id_mutual_offsets_id_fk" FOREIGN KEY ("offset_id") REFERENCES "public"."mutual_offsets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mutual_offset_allocations" ADD CONSTRAINT "mutual_offset_allocations_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mutual_offset_allocations" ADD CONSTRAINT "mutual_offset_allocations_invoice_id_payment_invoices_id_fk" FOREIGN KEY ("invoice_id") REFERENCES "public"."payment_invoices"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mutual_offset_allocations" ADD CONSTRAINT "mutual_offset_allocations_bill_id_payment_bills_id_fk" FOREIGN KEY ("bill_id") REFERENCES "public"."payment_bills"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mutual_offset_allocations" ADD CONSTRAINT "mutual_offset_allocations_settlement_journal_entry_id_journal_entries_id_fk" FOREIGN KEY ("settlement_journal_entry_id") REFERENCES "public"."journal_entries"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mutual_offsets" ADD CONSTRAINT "mutual_offsets_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mutual_offsets" ADD CONSTRAINT "mutual_offsets_ar_account_id_account_nodes_id_fk" FOREIGN KEY ("ar_account_id") REFERENCES "public"."account_nodes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mutual_offsets" ADD CONSTRAINT "mutual_offsets_ap_account_id_account_nodes_id_fk" FOREIGN KEY ("ap_account_id") REFERENCES "public"."account_nodes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mutual_offsets" ADD CONSTRAINT "mutual_offsets_journal_entry_id_journal_entries_id_fk" FOREIGN KEY ("journal_entry_id") REFERENCES "public"."journal_entries"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mutual_offsets" ADD CONSTRAINT "mutual_offsets_reversal_journal_entry_id_journal_entries_id_fk" FOREIGN KEY ("reversal_journal_entry_id") REFERENCES "public"."journal_entries"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mutual_offsets" ADD CONSTRAINT "mutual_offsets_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mutual_offsets" ADD CONSTRAINT "mutual_offsets_posted_by_user_id_users_id_fk" FOREIGN KEY ("posted_by_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_fixed_asset_lifecycle_company_idempotency" ON "fixed_asset_lifecycle_events" USING btree ("company_id","idempotency_key");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_fixed_asset_lifecycle_journal_entry" ON "fixed_asset_lifecycle_events" USING btree ("journal_entry_id");--> statement-breakpoint
CREATE INDEX "idx_fixed_asset_lifecycle_company_asset_date" ON "fixed_asset_lifecycle_events" USING btree ("company_id","asset_id","event_date");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_fixed_asset_tax_profiles_asset" ON "fixed_asset_tax_profiles" USING btree ("asset_id");--> statement-breakpoint
CREATE INDEX "idx_fixed_asset_tax_profiles_company" ON "fixed_asset_tax_profiles" USING btree ("company_id","asset_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_accounting_provision_events_company_idempotency" ON "accounting_provision_events" USING btree ("company_id","idempotency_key");--> statement-breakpoint
CREATE INDEX "idx_accounting_provision_events_provision_date" ON "accounting_provision_events" USING btree ("provision_id","event_date");--> statement-breakpoint
CREATE INDEX "idx_accounting_provision_events_journal_entry" ON "accounting_provision_events" USING btree ("journal_entry_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_accounting_provisions_company_number" ON "accounting_provisions" USING btree ("company_id","provision_number");--> statement-breakpoint
CREATE INDEX "idx_accounting_provisions_company_status" ON "accounting_provisions" USING btree ("company_id","status");--> statement-breakpoint
CREATE INDEX "idx_accounting_provisions_company_kind" ON "accounting_provisions" USING btree ("company_id","kind");--> statement-breakpoint
CREATE INDEX "idx_warehouse_bins_company" ON "warehouse_bins" USING btree ("company_id");--> statement-breakpoint
CREATE INDEX "idx_warehouse_bins_warehouse" ON "warehouse_bins" USING btree ("warehouse_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_inventory_cost_lots_company_product_serial" ON "inventory_cost_lots" USING btree ("company_id","product_id","serial_number") WHERE "inventory_cost_lots"."serial_number" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "idx_inventory_cost_lots_fifo" ON "inventory_cost_lots" USING btree ("company_id","warehouse_id","product_id","status","received_at","created_at","id");--> statement-breakpoint
CREATE INDEX "idx_inventory_cost_lots_expiry" ON "inventory_cost_lots" USING btree ("company_id","expires_at");--> statement-breakpoint
CREATE INDEX "idx_inventory_cost_lots_bin" ON "inventory_cost_lots" USING btree ("bin_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_inventory_fifo_alloc_company_idem_lot" ON "inventory_fifo_allocations" USING btree ("company_id","idempotency_key","lot_id");--> statement-breakpoint
CREATE INDEX "idx_inventory_fifo_alloc_company_product" ON "inventory_fifo_allocations" USING btree ("company_id","product_id","issued_at");--> statement-breakpoint
CREATE INDEX "idx_inventory_fifo_alloc_lot" ON "inventory_fifo_allocations" USING btree ("lot_id");--> statement-breakpoint
CREATE INDEX "idx_stocktake_lines_session" ON "inventory_stocktake_lines" USING btree ("session_id");--> statement-breakpoint
CREATE INDEX "idx_stocktake_lines_product" ON "inventory_stocktake_lines" USING btree ("product_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_stocktake_sessions_company_number" ON "inventory_stocktake_sessions" USING btree ("company_id","session_number");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_stocktake_sessions_company_idempotency" ON "inventory_stocktake_sessions" USING btree ("company_id","idempotency_key") WHERE "inventory_stocktake_sessions"."idempotency_key" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "idx_stocktake_sessions_company_date" ON "inventory_stocktake_sessions" USING btree ("company_id","as_of_date");--> statement-breakpoint
CREATE INDEX "idx_stocktake_sessions_warehouse" ON "inventory_stocktake_sessions" USING btree ("warehouse_id");--> statement-breakpoint
CREATE INDEX "idx_mutual_offset_allocations_offset" ON "mutual_offset_allocations" USING btree ("offset_id");--> statement-breakpoint
CREATE INDEX "idx_mutual_offset_allocations_company_invoice" ON "mutual_offset_allocations" USING btree ("company_id","invoice_id");--> statement-breakpoint
CREATE INDEX "idx_mutual_offset_allocations_company_bill" ON "mutual_offset_allocations" USING btree ("company_id","bill_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_mutual_offsets_company_number" ON "mutual_offsets" USING btree ("company_id","offset_number");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_mutual_offsets_company_idempotency" ON "mutual_offsets" USING btree ("company_id","idempotency_key") WHERE "mutual_offsets"."idempotency_key" IS NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_mutual_offsets_company_post_idempotency" ON "mutual_offsets" USING btree ("company_id","post_idempotency_key") WHERE "mutual_offsets"."post_idempotency_key" IS NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_mutual_offsets_company_reversal_idempotency" ON "mutual_offsets" USING btree ("company_id","reversal_idempotency_key") WHERE "mutual_offsets"."reversal_idempotency_key" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "idx_mutual_offsets_company_status" ON "mutual_offsets" USING btree ("company_id","status");--> statement-breakpoint
CREATE INDEX "idx_mutual_offsets_company_date" ON "mutual_offsets" USING btree ("company_id","offset_date");