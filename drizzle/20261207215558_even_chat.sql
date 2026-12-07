CREATE TABLE "payment_term_lines" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"term_id" uuid NOT NULL,
	"sequence" integer DEFAULT 0 NOT NULL,
	"percent" numeric(7, 4) NOT NULL,
	"days" integer DEFAULT 0 NOT NULL,
	"end_of_month" boolean DEFAULT false NOT NULL,
	"discount_percent" numeric(7, 4),
	"discount_days" integer,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "payment_terms" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"name" text,
	"name_key" text,
	"note" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "purchasing_vendor_prices" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"vendor_id" uuid NOT NULL,
	"product_id" uuid NOT NULL,
	"vendor_product_code" text,
	"vendor_product_name" text,
	"currency" text DEFAULT 'EUR' NOT NULL,
	"price" numeric(14, 4) NOT NULL,
	"min_quantity" numeric(14, 4) DEFAULT 1 NOT NULL,
	"lead_time_days" integer DEFAULT 0 NOT NULL,
	"is_preferred" boolean DEFAULT false NOT NULL,
	"valid_from" timestamp,
	"valid_to" timestamp,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sales_pricelist_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"pricelist_id" uuid NOT NULL,
	"product_id" uuid,
	"min_quantity" numeric(12, 4) DEFAULT 1 NOT NULL,
	"fixed_price" numeric(14, 4),
	"discount_percent" numeric(12, 4),
	"valid_from" timestamp,
	"valid_to" timestamp,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sales_pricelists" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"name" text NOT NULL,
	"currency" text DEFAULT 'EUR' NOT NULL,
	"is_default" boolean DEFAULT false NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "contact_partners" ADD COLUMN "customer_payment_terms_id" uuid;--> statement-breakpoint
ALTER TABLE "contact_partners" ADD COLUMN "vendor_payment_terms_id" uuid;--> statement-breakpoint
ALTER TABLE "contact_partners" ADD COLUMN "pricelist_id" uuid;--> statement-breakpoint
ALTER TABLE "payment_estimates" ADD COLUMN "pricelist_id" uuid;--> statement-breakpoint
ALTER TABLE "payment_invoices" ADD COLUMN "payment_terms_id" uuid;--> statement-breakpoint
ALTER TABLE "sales_orders" ADD COLUMN "pricelist_id" uuid;--> statement-breakpoint
ALTER TABLE "sales_orders" ADD COLUMN "payment_terms_id" uuid;--> statement-breakpoint
ALTER TABLE "payment_term_lines" ADD CONSTRAINT "payment_term_lines_term_id_payment_terms_id_fk" FOREIGN KEY ("term_id") REFERENCES "public"."payment_terms"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_terms" ADD CONSTRAINT "payment_terms_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchasing_vendor_prices" ADD CONSTRAINT "purchasing_vendor_prices_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchasing_vendor_prices" ADD CONSTRAINT "purchasing_vendor_prices_vendor_id_purchasing_vendors_id_fk" FOREIGN KEY ("vendor_id") REFERENCES "public"."purchasing_vendors"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales_pricelist_items" ADD CONSTRAINT "sales_pricelist_items_pricelist_id_sales_pricelists_id_fk" FOREIGN KEY ("pricelist_id") REFERENCES "public"."sales_pricelists"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales_pricelists" ADD CONSTRAINT "sales_pricelists_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "payment_term_lines_term_idx" ON "payment_term_lines" USING btree ("term_id");--> statement-breakpoint
CREATE INDEX "payment_terms_company_idx" ON "payment_terms" USING btree ("company_id");--> statement-breakpoint
CREATE INDEX "idx_purchasing_vendor_prices_product" ON "purchasing_vendor_prices" USING btree ("company_id","product_id");--> statement-breakpoint
CREATE INDEX "idx_purchasing_vendor_prices_vendor" ON "purchasing_vendor_prices" USING btree ("vendor_id");--> statement-breakpoint
CREATE INDEX "sales_pricelist_items_list_idx" ON "sales_pricelist_items" USING btree ("pricelist_id","product_id");--> statement-breakpoint
CREATE INDEX "sales_pricelists_company_idx" ON "sales_pricelists" USING btree ("company_id");