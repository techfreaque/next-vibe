CREATE TABLE "sales_measurement_entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sheet_id" uuid NOT NULL,
	"order_line_id" uuid,
	"position_number" text,
	"description" text NOT NULL,
	"unit" text,
	"place" text NOT NULL,
	"formula" text NOT NULL,
	"openings" text,
	"quantity" numeric(14, 4) NOT NULL,
	"billed_invoice_id" uuid,
	"created_by_user_id" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sales_measurement_sheets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"order_id" uuid,
	"project_id" uuid,
	"title" text NOT NULL,
	"measured_on" date NOT NULL,
	"over_measure" text DEFAULT 'enums.rule.none' NOT NULL,
	"created_by_user_id" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN "register_court" text;--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN "managing_directors" text;--> statement-breakpoint
ALTER TABLE "sales_order_lines" ADD COLUMN "quantity_measured" numeric(14, 4);--> statement-breakpoint
ALTER TABLE "sales_measurement_entries" ADD CONSTRAINT "sales_measurement_entries_sheet_id_sales_measurement_sheets_id_fk" FOREIGN KEY ("sheet_id") REFERENCES "public"."sales_measurement_sheets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales_measurement_entries" ADD CONSTRAINT "sales_measurement_entries_order_line_id_sales_order_lines_id_fk" FOREIGN KEY ("order_line_id") REFERENCES "public"."sales_order_lines"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales_measurement_entries" ADD CONSTRAINT "sales_measurement_entries_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales_measurement_sheets" ADD CONSTRAINT "sales_measurement_sheets_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales_measurement_sheets" ADD CONSTRAINT "sales_measurement_sheets_order_id_sales_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."sales_orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales_measurement_sheets" ADD CONSTRAINT "sales_measurement_sheets_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales_measurement_sheets" ADD CONSTRAINT "sales_measurement_sheets_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_sales_measurement_entries_sheet" ON "sales_measurement_entries" USING btree ("sheet_id");--> statement-breakpoint
CREATE INDEX "idx_sales_measurement_entries_line" ON "sales_measurement_entries" USING btree ("order_line_id");--> statement-breakpoint
CREATE INDEX "idx_sales_measurement_sheets_company" ON "sales_measurement_sheets" USING btree ("company_id");--> statement-breakpoint
CREATE INDEX "idx_sales_measurement_sheets_order" ON "sales_measurement_sheets" USING btree ("order_id");--> statement-breakpoint
CREATE INDEX "idx_sales_measurement_sheets_project" ON "sales_measurement_sheets" USING btree ("project_id");