CREATE TABLE "fixed_asset_assignments" (
	"asset_id" uuid PRIMARY KEY NOT NULL,
	"company_id" uuid NOT NULL,
	"department_id" uuid,
	"custodian_employee_id" uuid,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "fixed_asset_count_lines" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"count_id" uuid NOT NULL,
	"company_id" uuid NOT NULL,
	"asset_id" uuid,
	"inventory_number" text,
	"description" text NOT NULL,
	"expected_location" text,
	"expected_responsible" text,
	"book_cost" numeric(14, 4),
	"currency" text,
	"result" text DEFAULT 'enums.countResult.pending' NOT NULL,
	"observed_location" text,
	"note" text,
	"counted_by_user_id" uuid,
	"counted_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "fixed_asset_count_lines_unregistered" CHECK (("fixed_asset_count_lines"."asset_id" IS NULL) = ("fixed_asset_count_lines"."result" = 'enums.countResult.unregistered')),
	CONSTRAINT "fixed_asset_count_lines_moved" CHECK ("fixed_asset_count_lines"."result" <> 'enums.countResult.moved' OR "fixed_asset_count_lines"."observed_location" IS NOT NULL)
);
--> statement-breakpoint
CREATE TABLE "fixed_asset_counts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"count_number" text NOT NULL,
	"count_date" date NOT NULL,
	"scope_location" text,
	"scope_department_id" uuid,
	"status" text DEFAULT 'enums.countStatus.open' NOT NULL,
	"notes" text,
	"created_by_user_id" uuid,
	"approved_by_user_id" uuid,
	"approved_at" timestamp,
	"approval_note" text,
	"revision" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "fixed_asset_counts_approval" CHECK (("fixed_asset_counts"."status" = 'enums.countStatus.approved') = ("fixed_asset_counts"."approved_at" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "fixed_asset_policies" (
	"company_id" uuid PRIMARY KEY NOT NULL,
	"low_value_threshold" numeric(14, 4) NOT NULL,
	"currency" text NOT NULL,
	"revision" integer DEFAULT 1 NOT NULL,
	"updated_by_user_id" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "fixed_asset_policies_threshold_positive" CHECK ("fixed_asset_policies"."low_value_threshold" > 0),
	CONSTRAINT "fixed_asset_policies_currency" CHECK ("fixed_asset_policies"."currency" ~ '^[A-Z]{3}$')
);
--> statement-breakpoint
CREATE TABLE "fixed_asset_transfers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"asset_id" uuid NOT NULL,
	"transfer_date" date NOT NULL,
	"source" text NOT NULL,
	"from_location" text NOT NULL,
	"to_location" text NOT NULL,
	"from_responsible" text NOT NULL,
	"to_responsible" text NOT NULL,
	"from_department_id" uuid,
	"to_department_id" uuid,
	"from_employee_id" uuid,
	"to_employee_id" uuid,
	"reason" text NOT NULL,
	"count_id" uuid,
	"created_by_user_id" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "fixed_asset_transfers_reason" CHECK (length(btrim("fixed_asset_transfers"."reason")) BETWEEN 1 AND 500)
);
--> statement-breakpoint
ALTER TABLE "fixed_asset_assignments" ADD CONSTRAINT "fixed_asset_assignments_asset_id_fixed_assets_id_fk" FOREIGN KEY ("asset_id") REFERENCES "public"."fixed_assets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fixed_asset_assignments" ADD CONSTRAINT "fixed_asset_assignments_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fixed_asset_assignments" ADD CONSTRAINT "fixed_asset_assignments_department_id_hr_departments_id_fk" FOREIGN KEY ("department_id") REFERENCES "public"."hr_departments"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fixed_asset_assignments" ADD CONSTRAINT "fixed_asset_assignments_custodian_employee_id_hr_employees_id_fk" FOREIGN KEY ("custodian_employee_id") REFERENCES "public"."hr_employees"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fixed_asset_count_lines" ADD CONSTRAINT "fixed_asset_count_lines_count_id_fixed_asset_counts_id_fk" FOREIGN KEY ("count_id") REFERENCES "public"."fixed_asset_counts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fixed_asset_count_lines" ADD CONSTRAINT "fixed_asset_count_lines_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fixed_asset_count_lines" ADD CONSTRAINT "fixed_asset_count_lines_asset_id_fixed_assets_id_fk" FOREIGN KEY ("asset_id") REFERENCES "public"."fixed_assets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fixed_asset_count_lines" ADD CONSTRAINT "fixed_asset_count_lines_counted_by_user_id_users_id_fk" FOREIGN KEY ("counted_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fixed_asset_counts" ADD CONSTRAINT "fixed_asset_counts_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fixed_asset_counts" ADD CONSTRAINT "fixed_asset_counts_scope_department_id_hr_departments_id_fk" FOREIGN KEY ("scope_department_id") REFERENCES "public"."hr_departments"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fixed_asset_counts" ADD CONSTRAINT "fixed_asset_counts_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fixed_asset_counts" ADD CONSTRAINT "fixed_asset_counts_approved_by_user_id_users_id_fk" FOREIGN KEY ("approved_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fixed_asset_policies" ADD CONSTRAINT "fixed_asset_policies_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fixed_asset_policies" ADD CONSTRAINT "fixed_asset_policies_updated_by_user_id_users_id_fk" FOREIGN KEY ("updated_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fixed_asset_transfers" ADD CONSTRAINT "fixed_asset_transfers_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fixed_asset_transfers" ADD CONSTRAINT "fixed_asset_transfers_asset_id_fixed_assets_id_fk" FOREIGN KEY ("asset_id") REFERENCES "public"."fixed_assets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fixed_asset_transfers" ADD CONSTRAINT "fixed_asset_transfers_from_department_id_hr_departments_id_fk" FOREIGN KEY ("from_department_id") REFERENCES "public"."hr_departments"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fixed_asset_transfers" ADD CONSTRAINT "fixed_asset_transfers_to_department_id_hr_departments_id_fk" FOREIGN KEY ("to_department_id") REFERENCES "public"."hr_departments"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fixed_asset_transfers" ADD CONSTRAINT "fixed_asset_transfers_from_employee_id_hr_employees_id_fk" FOREIGN KEY ("from_employee_id") REFERENCES "public"."hr_employees"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fixed_asset_transfers" ADD CONSTRAINT "fixed_asset_transfers_to_employee_id_hr_employees_id_fk" FOREIGN KEY ("to_employee_id") REFERENCES "public"."hr_employees"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fixed_asset_transfers" ADD CONSTRAINT "fixed_asset_transfers_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "fixed_asset_assignments_company_department_idx" ON "fixed_asset_assignments" USING btree ("company_id","department_id");--> statement-breakpoint
CREATE UNIQUE INDEX "fixed_asset_count_lines_count_asset_unique" ON "fixed_asset_count_lines" USING btree ("count_id","asset_id");--> statement-breakpoint
CREATE INDEX "fixed_asset_count_lines_count_idx" ON "fixed_asset_count_lines" USING btree ("count_id");--> statement-breakpoint
CREATE UNIQUE INDEX "fixed_asset_counts_company_number_unique" ON "fixed_asset_counts" USING btree ("company_id","count_number");--> statement-breakpoint
CREATE INDEX "fixed_asset_counts_company_date_idx" ON "fixed_asset_counts" USING btree ("company_id","count_date");--> statement-breakpoint
CREATE INDEX "fixed_asset_transfers_company_asset_date_idx" ON "fixed_asset_transfers" USING btree ("company_id","asset_id","transfer_date");--> statement-breakpoint
CREATE INDEX "fixed_asset_transfers_company_date_idx" ON "fixed_asset_transfers" USING btree ("company_id","transfer_date");