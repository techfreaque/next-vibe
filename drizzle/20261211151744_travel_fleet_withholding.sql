CREATE TABLE "fleet_vehicles" (
	"asset_id" uuid PRIMARY KEY NOT NULL,
	"company_id" uuid NOT NULL,
	"plate" text NOT NULL,
	"fuel" text NOT NULL,
	"power_kw" integer NOT NULL,
	"engine_cc" integer,
	"first_registration" date NOT NULL,
	"annual_tax_base_cents" bigint,
	"business_use_from" date NOT NULL,
	"business_use_to" date,
	"updated_by_user_id" uuid,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "fleet_vehicles_power" CHECK ("fleet_vehicles"."power_kw" > 0),
	CONSTRAINT "fleet_vehicles_use" CHECK ("fleet_vehicles"."business_use_to" is null or "fleet_vehicles"."business_use_to" >= "fleet_vehicles"."business_use_from")
);
--> statement-breakpoint
CREATE TABLE "travel_orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"employee_id" uuid NOT NULL,
	"order_number" text NOT NULL,
	"purpose" text NOT NULL,
	"destination" text NOT NULL,
	"destination_country" text NOT NULL,
	"depart_at" timestamp NOT NULL,
	"return_at" timestamp NOT NULL,
	"transport" text NOT NULL,
	"vehicle_asset_id" uuid,
	"distance_km" integer DEFAULT 0 NOT NULL,
	"breakfasts" integer DEFAULT 0 NOT NULL,
	"lunches" integer DEFAULT 0 NOT NULL,
	"dinners" integer DEFAULT 0 NOT NULL,
	"foreign_daily_rate_cents" bigint,
	"advance_cents" bigint DEFAULT 0 NOT NULL,
	"per_diem_cents" bigint DEFAULT 0 NOT NULL,
	"mileage_cents" bigint DEFAULT 0 NOT NULL,
	"currency" text NOT NULL,
	"profile_id" text NOT NULL,
	"status" text DEFAULT 'enums.status.requested' NOT NULL,
	"decided_by_user_id" uuid,
	"decided_at" timestamp,
	"decision_note" text,
	"expense_report_id" uuid,
	"settled_at" timestamp,
	"created_by_user_id" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "travel_orders_company_number_unique" UNIQUE("company_id","order_number"),
	CONSTRAINT "travel_orders_dates" CHECK ("travel_orders"."return_at" > "travel_orders"."depart_at"),
	CONSTRAINT "travel_orders_amounts" CHECK ("travel_orders"."distance_km" >= 0 and "travel_orders"."breakfasts" >= 0 and "travel_orders"."lunches" >= 0 and "travel_orders"."dinners" >= 0 and "travel_orders"."advance_cents" >= 0 and "travel_orders"."per_diem_cents" >= 0 and "travel_orders"."mileage_cents" >= 0),
	CONSTRAINT "travel_orders_country" CHECK ("travel_orders"."destination_country" ~ '^[A-Z]{2}$')
);
--> statement-breakpoint
CREATE TABLE "vehicle_trips" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"vehicle_asset_id" uuid NOT NULL,
	"driver_employee_id" uuid,
	"travel_order_id" uuid,
	"trip_date" date NOT NULL,
	"odometer_start" integer NOT NULL,
	"odometer_end" integer NOT NULL,
	"purpose" text NOT NULL,
	"route" text NOT NULL,
	"fuel_litres_milli" integer DEFAULT 0 NOT NULL,
	"fuel_cost_cents" bigint DEFAULT 0 NOT NULL,
	"created_by_user_id" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "vehicle_trips_odometer" CHECK ("vehicle_trips"."odometer_start" >= 0 and "vehicle_trips"."odometer_end" >= "vehicle_trips"."odometer_start"),
	CONSTRAINT "vehicle_trips_fuel" CHECK ("vehicle_trips"."fuel_litres_milli" >= 0 and "vehicle_trips"."fuel_cost_cents" >= 0)
);
--> statement-breakpoint
CREATE TABLE "tax_withholding_records" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"direction" text NOT NULL,
	"payee_name" text NOT NULL,
	"counterparty_country" text NOT NULL,
	"partner_id" uuid,
	"source_document_id" uuid,
	"income_type" text NOT NULL,
	"payment_date" date NOT NULL,
	"currency" text NOT NULL,
	"gross_cents" bigint NOT NULL,
	"basis" text NOT NULL,
	"statutory_rate_ppm" integer,
	"applied_rate_ppm" integer NOT NULL,
	"withheld_cents" bigint NOT NULL,
	"net_cents" bigint NOT NULL,
	"certificate_ref" text,
	"due_date" date,
	"status" text DEFAULT 'enums.status.open' NOT NULL,
	"settled_on" date,
	"settlement_ref" text,
	"profile_id" text,
	"created_by_user_id" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "tax_withholding_amounts" CHECK ("tax_withholding_records"."gross_cents" > 0 and "tax_withholding_records"."withheld_cents" >= 0 and "tax_withholding_records"."net_cents" >= 0 and "tax_withholding_records"."withheld_cents" + "tax_withholding_records"."net_cents" = "tax_withholding_records"."gross_cents"),
	CONSTRAINT "tax_withholding_rates" CHECK ("tax_withholding_records"."applied_rate_ppm" between 0 and 1000000 and ("tax_withholding_records"."statutory_rate_ppm" is null or "tax_withholding_records"."statutory_rate_ppm" between 0 and 1000000)),
	CONSTRAINT "tax_withholding_country" CHECK ("tax_withholding_records"."counterparty_country" ~ '^[A-Z]{2}$'),
	CONSTRAINT "tax_withholding_currency" CHECK ("tax_withholding_records"."currency" ~ '^[A-Z]{3}$')
);
--> statement-breakpoint
ALTER TABLE "fleet_vehicles" ADD CONSTRAINT "fleet_vehicles_asset_id_fixed_assets_id_fk" FOREIGN KEY ("asset_id") REFERENCES "public"."fixed_assets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fleet_vehicles" ADD CONSTRAINT "fleet_vehicles_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fleet_vehicles" ADD CONSTRAINT "fleet_vehicles_updated_by_user_id_users_id_fk" FOREIGN KEY ("updated_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "travel_orders" ADD CONSTRAINT "travel_orders_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "travel_orders" ADD CONSTRAINT "travel_orders_employee_id_hr_employees_id_fk" FOREIGN KEY ("employee_id") REFERENCES "public"."hr_employees"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "travel_orders" ADD CONSTRAINT "travel_orders_vehicle_asset_id_fixed_assets_id_fk" FOREIGN KEY ("vehicle_asset_id") REFERENCES "public"."fixed_assets"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "travel_orders" ADD CONSTRAINT "travel_orders_decided_by_user_id_users_id_fk" FOREIGN KEY ("decided_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "travel_orders" ADD CONSTRAINT "travel_orders_expense_report_id_expense_reports_id_fk" FOREIGN KEY ("expense_report_id") REFERENCES "public"."expense_reports"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "travel_orders" ADD CONSTRAINT "travel_orders_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vehicle_trips" ADD CONSTRAINT "vehicle_trips_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vehicle_trips" ADD CONSTRAINT "vehicle_trips_vehicle_asset_id_fixed_assets_id_fk" FOREIGN KEY ("vehicle_asset_id") REFERENCES "public"."fixed_assets"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vehicle_trips" ADD CONSTRAINT "vehicle_trips_driver_employee_id_hr_employees_id_fk" FOREIGN KEY ("driver_employee_id") REFERENCES "public"."hr_employees"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vehicle_trips" ADD CONSTRAINT "vehicle_trips_travel_order_id_travel_orders_id_fk" FOREIGN KEY ("travel_order_id") REFERENCES "public"."travel_orders"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vehicle_trips" ADD CONSTRAINT "vehicle_trips_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tax_withholding_records" ADD CONSTRAINT "tax_withholding_records_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tax_withholding_records" ADD CONSTRAINT "tax_withholding_records_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "fleet_vehicles_company_idx" ON "fleet_vehicles" USING btree ("company_id");--> statement-breakpoint
CREATE INDEX "travel_orders_company_status_idx" ON "travel_orders" USING btree ("company_id","status");--> statement-breakpoint
CREATE INDEX "travel_orders_employee_idx" ON "travel_orders" USING btree ("company_id","employee_id");--> statement-breakpoint
CREATE INDEX "vehicle_trips_vehicle_idx" ON "vehicle_trips" USING btree ("vehicle_asset_id","trip_date","odometer_start");--> statement-breakpoint
CREATE INDEX "vehicle_trips_company_idx" ON "vehicle_trips" USING btree ("company_id","trip_date");--> statement-breakpoint
CREATE INDEX "tax_withholding_company_date_idx" ON "tax_withholding_records" USING btree ("company_id","payment_date");--> statement-breakpoint
CREATE INDEX "tax_withholding_company_status_idx" ON "tax_withholding_records" USING btree ("company_id","status");