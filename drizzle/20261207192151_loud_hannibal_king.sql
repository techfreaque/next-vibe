CREATE TABLE "contact_partners" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"kind" text DEFAULT 'enums.partnerKind.company' NOT NULL,
	"parent_id" uuid,
	"address_type" text DEFAULT 'enums.partnerAddressType.contact' NOT NULL,
	"name" text NOT NULL,
	"code" text,
	"job_title" text,
	"email" text,
	"phone" text,
	"website" text,
	"vat_number" text,
	"tax_id" text,
	"registration_number" text,
	"address_line1" text,
	"address_line2" text,
	"city" text,
	"region" text,
	"postal_code" text,
	"country" text,
	"language" text,
	"is_customer" boolean DEFAULT false NOT NULL,
	"is_vendor" boolean DEFAULT false NOT NULL,
	"default_currency" text,
	"customer_payment_terms_days" integer,
	"vendor_payment_terms_days" integer,
	"iban" text,
	"bic" text,
	"tags" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"notes" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "uq_contact_partners_company_code" UNIQUE("company_id","code")
);
--> statement-breakpoint
CREATE TABLE "sales_deliveries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"delivery_number" text NOT NULL,
	"warehouse_id" uuid,
	"journal_entry_id" uuid,
	"delivered_by_user_id" uuid NOT NULL,
	"delivered_at" timestamp DEFAULT now() NOT NULL,
	"notes" text
);
--> statement-breakpoint
CREATE TABLE "sales_delivery_lines" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"delivery_id" uuid NOT NULL,
	"order_line_id" uuid NOT NULL,
	"quantity" numeric(12, 4) NOT NULL,
	"unit_cost" numeric(12, 4)
);
--> statement-breakpoint
CREATE TABLE "sales_order_invoices" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"invoice_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"amount" numeric(14, 4) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "uq_sales_order_invoices_invoice" UNIQUE("invoice_id")
);
--> statement-breakpoint
CREATE TABLE "sales_order_lines" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"product_id" uuid,
	"description" text NOT NULL,
	"quantity" numeric(12, 4) NOT NULL,
	"unit_price" numeric(12, 4) NOT NULL,
	"discount_percent" numeric(12, 4) DEFAULT 0 NOT NULL,
	"tax_rate" numeric(12, 4) DEFAULT 0 NOT NULL,
	"tax_amount" numeric(12, 4) DEFAULT 0 NOT NULL,
	"line_total" numeric(12, 4) NOT NULL,
	"quantity_delivered" numeric(12, 4) DEFAULT 0 NOT NULL,
	"quantity_invoiced" numeric(12, 4) DEFAULT 0 NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sales_orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"partner_id" uuid NOT NULL,
	"delivery_partner_id" uuid,
	"order_number" text NOT NULL,
	"status" text DEFAULT 'enums.orderStatus.draft' NOT NULL,
	"invoice_status" text DEFAULT 'enums.invoiceStatus.nothing' NOT NULL,
	"estimate_id" uuid,
	"currency" text NOT NULL,
	"order_date" timestamp DEFAULT now() NOT NULL,
	"commitment_date" timestamp,
	"warehouse_id" uuid,
	"customer_reference" text,
	"payment_terms_days" integer,
	"notes" text,
	"subtotal" numeric(14, 4) DEFAULT 0 NOT NULL,
	"tax_amount" numeric(14, 4) DEFAULT 0 NOT NULL,
	"total" numeric(14, 4) DEFAULT 0 NOT NULL,
	"created_by_user_id" uuid NOT NULL,
	"confirmed_at" timestamp,
	"cancelled_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "uq_sales_orders_company_number" UNIQUE("company_id","order_number")
);
--> statement-breakpoint
ALTER TABLE "stock_movements" ADD COLUMN "journal_entry_id" uuid;--> statement-breakpoint
ALTER TABLE "payment_bill_lines" ADD COLUMN "purchase_order_line_id" uuid;--> statement-breakpoint
ALTER TABLE "payment_bills" ADD COLUMN "vendor_id" uuid;--> statement-breakpoint
ALTER TABLE "payment_bills" ADD COLUMN "purchase_order_id" uuid;--> statement-breakpoint
ALTER TABLE "payment_estimates" ADD COLUMN "partner_id" uuid;--> statement-breakpoint
ALTER TABLE "payment_invoices" ADD COLUMN "partner_id" uuid;--> statement-breakpoint
ALTER TABLE "purchase_order_lines" ADD COLUMN "quantity_billed" numeric(12, 4) DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "purchase_receipt_lines" ADD COLUMN "unit_cost" numeric(12, 4);--> statement-breakpoint
ALTER TABLE "purchase_receipts" ADD COLUMN "journal_entry_id" uuid;--> statement-breakpoint
ALTER TABLE "purchasing_vendors" ADD COLUMN "partner_id" uuid;--> statement-breakpoint
ALTER TABLE "contact_partners" ADD CONSTRAINT "contact_partners_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contact_partners" ADD CONSTRAINT "contact_partners_parent_id_contact_partners_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."contact_partners"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales_deliveries" ADD CONSTRAINT "sales_deliveries_order_id_sales_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."sales_orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales_deliveries" ADD CONSTRAINT "sales_deliveries_delivered_by_user_id_users_id_fk" FOREIGN KEY ("delivered_by_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales_delivery_lines" ADD CONSTRAINT "sales_delivery_lines_delivery_id_sales_deliveries_id_fk" FOREIGN KEY ("delivery_id") REFERENCES "public"."sales_deliveries"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales_delivery_lines" ADD CONSTRAINT "sales_delivery_lines_order_line_id_sales_order_lines_id_fk" FOREIGN KEY ("order_line_id") REFERENCES "public"."sales_order_lines"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales_order_invoices" ADD CONSTRAINT "sales_order_invoices_order_id_sales_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."sales_orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales_order_lines" ADD CONSTRAINT "sales_order_lines_order_id_sales_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."sales_orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales_orders" ADD CONSTRAINT "sales_orders_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales_orders" ADD CONSTRAINT "sales_orders_partner_id_contact_partners_id_fk" FOREIGN KEY ("partner_id") REFERENCES "public"."contact_partners"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales_orders" ADD CONSTRAINT "sales_orders_delivery_partner_id_contact_partners_id_fk" FOREIGN KEY ("delivery_partner_id") REFERENCES "public"."contact_partners"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales_orders" ADD CONSTRAINT "sales_orders_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_contact_partners_company" ON "contact_partners" USING btree ("company_id");--> statement-breakpoint
CREATE INDEX "idx_contact_partners_company_active" ON "contact_partners" USING btree ("company_id","is_active");--> statement-breakpoint
CREATE INDEX "idx_contact_partners_parent" ON "contact_partners" USING btree ("parent_id");--> statement-breakpoint
CREATE INDEX "idx_contact_partners_company_vat" ON "contact_partners" USING btree ("company_id","vat_number");--> statement-breakpoint
CREATE INDEX "idx_sales_deliveries_order" ON "sales_deliveries" USING btree ("order_id");--> statement-breakpoint
CREATE INDEX "idx_sales_delivery_lines_delivery" ON "sales_delivery_lines" USING btree ("delivery_id");--> statement-breakpoint
CREATE INDEX "idx_sales_order_invoices_order" ON "sales_order_invoices" USING btree ("order_id");--> statement-breakpoint
CREATE INDEX "idx_sales_order_lines_order" ON "sales_order_lines" USING btree ("order_id");--> statement-breakpoint
CREATE INDEX "idx_sales_orders_company_status" ON "sales_orders" USING btree ("company_id","status");--> statement-breakpoint
CREATE INDEX "idx_sales_orders_company_invoice_status" ON "sales_orders" USING btree ("company_id","invoice_status");--> statement-breakpoint
CREATE INDEX "idx_sales_orders_partner" ON "sales_orders" USING btree ("partner_id");--> statement-breakpoint
CREATE INDEX "idx_sales_orders_estimate" ON "sales_orders" USING btree ("estimate_id");