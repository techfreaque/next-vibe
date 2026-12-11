CREATE TABLE "nonprofit_settings" (
	"company_id" uuid PRIMARY KEY NOT NULL,
	"is_nonprofit" boolean DEFAULT true NOT NULL,
	"sphere_dimensions" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"updated_by_user_id" uuid,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sales_commission_plans" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"salesperson_user_id" uuid,
	"rate_percent" numeric(7, 4) NOT NULL,
	"basis" text DEFAULT 'enums.basis.invoiced' NOT NULL,
	"updated_by_user_id" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "uq_sales_commission_plans_company_person" UNIQUE NULLS NOT DISTINCT("company_id","salesperson_user_id")
);
--> statement-breakpoint
ALTER TABLE "nonprofit_settings" ADD CONSTRAINT "nonprofit_settings_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "nonprofit_settings" ADD CONSTRAINT "nonprofit_settings_updated_by_user_id_users_id_fk" FOREIGN KEY ("updated_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales_commission_plans" ADD CONSTRAINT "sales_commission_plans_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales_commission_plans" ADD CONSTRAINT "sales_commission_plans_salesperson_user_id_users_id_fk" FOREIGN KEY ("salesperson_user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales_commission_plans" ADD CONSTRAINT "sales_commission_plans_updated_by_user_id_users_id_fk" FOREIGN KEY ("updated_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_sales_commission_plans_company" ON "sales_commission_plans" USING btree ("company_id");