CREATE TABLE "payment_bill_schedules" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"bill_id" uuid NOT NULL,
	"planned_date" date,
	"planned_amount" numeric(14, 2),
	"on_hold" boolean DEFAULT false NOT NULL,
	"hold_reason" text,
	"note" text,
	"updated_by_user_id" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "payment_bill_schedules_amount" CHECK ("payment_bill_schedules"."planned_amount" IS NULL OR "payment_bill_schedules"."planned_amount" > 0)
);
--> statement-breakpoint
CREATE TABLE "purchase_requisition_lines" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"requisition_id" uuid NOT NULL,
	"product_id" uuid,
	"description" text NOT NULL,
	"quantity" numeric(12, 4) NOT NULL,
	"unit" text,
	"estimated_unit_price" numeric(14, 4),
	"sort_order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "purchase_requisition_lines_quantity" CHECK ("purchase_requisition_lines"."quantity" > 0)
);
--> statement-breakpoint
CREATE TABLE "purchase_requisitions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"requisition_number" text NOT NULL,
	"title" text NOT NULL,
	"justification" text,
	"requested_by_user_id" uuid NOT NULL,
	"needed_by" date,
	"suggested_vendor_id" uuid,
	"currency" text NOT NULL,
	"estimated_total" numeric(14, 2) DEFAULT '0' NOT NULL,
	"status" text DEFAULT 'enums.requisitionStatus.submitted' NOT NULL,
	"decided_by_user_id" uuid,
	"decided_at" timestamp,
	"decision_note" text,
	"purchase_order_id" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "purchase_requisitions_currency" CHECK ("purchase_requisitions"."currency" ~ '^[A-Z]{3}$')
);
--> statement-breakpoint
CREATE TABLE "purchase_rfq_lines" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"rfq_id" uuid NOT NULL,
	"product_id" uuid,
	"description" text NOT NULL,
	"quantity" numeric(12, 4) NOT NULL,
	"unit" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "purchase_rfq_lines_quantity" CHECK ("purchase_rfq_lines"."quantity" > 0)
);
--> statement-breakpoint
CREATE TABLE "purchase_rfq_quote_lines" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"rfq_vendor_id" uuid NOT NULL,
	"rfq_line_id" uuid NOT NULL,
	"unit_price" numeric(14, 4) NOT NULL,
	CONSTRAINT "purchase_rfq_quote_lines_price" CHECK ("purchase_rfq_quote_lines"."unit_price" >= 0)
);
--> statement-breakpoint
CREATE TABLE "purchase_rfq_vendors" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"rfq_id" uuid NOT NULL,
	"company_id" uuid NOT NULL,
	"vendor_id" uuid NOT NULL,
	"status" text DEFAULT 'enums.rfqVendorStatus.invited' NOT NULL,
	"invited_at" timestamp DEFAULT now() NOT NULL,
	"responded_at" timestamp,
	"valid_until" date,
	"lead_time_days" integer,
	"quote_total" numeric(14, 2),
	"notes" text,
	"revision" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "purchase_rfq_vendors_lead_time" CHECK ("purchase_rfq_vendors"."lead_time_days" IS NULL OR "purchase_rfq_vendors"."lead_time_days" >= 0)
);
--> statement-breakpoint
CREATE TABLE "purchase_rfqs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"rfq_number" text NOT NULL,
	"title" text NOT NULL,
	"requisition_id" uuid,
	"currency" text NOT NULL,
	"response_due" date,
	"status" text DEFAULT 'enums.rfqStatus.open' NOT NULL,
	"notes" text,
	"awarded_vendor_id" uuid,
	"purchase_order_id" uuid,
	"created_by_user_id" uuid NOT NULL,
	"awarded_by_user_id" uuid,
	"awarded_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "purchase_rfqs_currency" CHECK ("purchase_rfqs"."currency" ~ '^[A-Z]{3}$')
);
--> statement-breakpoint
CREATE TABLE "purchasing_vendor_score_rules" (
	"company_id" uuid PRIMARY KEY NOT NULL,
	"on_time_weight" integer NOT NULL,
	"fill_rate_weight" integer NOT NULL,
	"bill_accuracy_weight" integer NOT NULL,
	"response_weight" integer NOT NULL,
	"at_risk_below" integer NOT NULL,
	"watch_below" integer NOT NULL,
	"quote_price_weight" integer NOT NULL,
	"quote_lead_time_weight" integer NOT NULL,
	"quote_performance_weight" integer NOT NULL,
	"updated_by_user_id" uuid,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "purchasing_vendor_score_rules_weights" CHECK ("purchasing_vendor_score_rules"."on_time_weight" >= 0 AND "purchasing_vendor_score_rules"."fill_rate_weight" >= 0 AND "purchasing_vendor_score_rules"."bill_accuracy_weight" >= 0 AND "purchasing_vendor_score_rules"."response_weight" >= 0 AND "purchasing_vendor_score_rules"."quote_price_weight" >= 0 AND "purchasing_vendor_score_rules"."quote_lead_time_weight" >= 0 AND "purchasing_vendor_score_rules"."quote_performance_weight" >= 0),
	CONSTRAINT "purchasing_vendor_score_rules_bands" CHECK ("purchasing_vendor_score_rules"."at_risk_below" >= 0 AND "purchasing_vendor_score_rules"."at_risk_below" <= "purchasing_vendor_score_rules"."watch_below" AND "purchasing_vendor_score_rules"."watch_below" <= 100)
);
--> statement-breakpoint
ALTER TABLE "payment_bill_schedules" ADD CONSTRAINT "payment_bill_schedules_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_bill_schedules" ADD CONSTRAINT "payment_bill_schedules_bill_id_payment_bills_id_fk" FOREIGN KEY ("bill_id") REFERENCES "public"."payment_bills"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_bill_schedules" ADD CONSTRAINT "payment_bill_schedules_updated_by_user_id_users_id_fk" FOREIGN KEY ("updated_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchase_requisition_lines" ADD CONSTRAINT "purchase_requisition_lines_requisition_id_purchase_requisitions_id_fk" FOREIGN KEY ("requisition_id") REFERENCES "public"."purchase_requisitions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchase_requisitions" ADD CONSTRAINT "purchase_requisitions_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchase_requisitions" ADD CONSTRAINT "purchase_requisitions_requested_by_user_id_users_id_fk" FOREIGN KEY ("requested_by_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchase_requisitions" ADD CONSTRAINT "purchase_requisitions_suggested_vendor_id_contact_partners_id_fk" FOREIGN KEY ("suggested_vendor_id") REFERENCES "public"."contact_partners"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchase_requisitions" ADD CONSTRAINT "purchase_requisitions_decided_by_user_id_users_id_fk" FOREIGN KEY ("decided_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchase_requisitions" ADD CONSTRAINT "purchase_requisitions_purchase_order_id_purchase_orders_id_fk" FOREIGN KEY ("purchase_order_id") REFERENCES "public"."purchase_orders"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchase_rfq_lines" ADD CONSTRAINT "purchase_rfq_lines_rfq_id_purchase_rfqs_id_fk" FOREIGN KEY ("rfq_id") REFERENCES "public"."purchase_rfqs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchase_rfq_quote_lines" ADD CONSTRAINT "purchase_rfq_quote_lines_rfq_vendor_id_purchase_rfq_vendors_id_fk" FOREIGN KEY ("rfq_vendor_id") REFERENCES "public"."purchase_rfq_vendors"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchase_rfq_quote_lines" ADD CONSTRAINT "purchase_rfq_quote_lines_rfq_line_id_purchase_rfq_lines_id_fk" FOREIGN KEY ("rfq_line_id") REFERENCES "public"."purchase_rfq_lines"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchase_rfq_vendors" ADD CONSTRAINT "purchase_rfq_vendors_rfq_id_purchase_rfqs_id_fk" FOREIGN KEY ("rfq_id") REFERENCES "public"."purchase_rfqs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchase_rfq_vendors" ADD CONSTRAINT "purchase_rfq_vendors_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchase_rfq_vendors" ADD CONSTRAINT "purchase_rfq_vendors_vendor_id_contact_partners_id_fk" FOREIGN KEY ("vendor_id") REFERENCES "public"."contact_partners"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchase_rfqs" ADD CONSTRAINT "purchase_rfqs_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchase_rfqs" ADD CONSTRAINT "purchase_rfqs_requisition_id_purchase_requisitions_id_fk" FOREIGN KEY ("requisition_id") REFERENCES "public"."purchase_requisitions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchase_rfqs" ADD CONSTRAINT "purchase_rfqs_awarded_vendor_id_contact_partners_id_fk" FOREIGN KEY ("awarded_vendor_id") REFERENCES "public"."contact_partners"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchase_rfqs" ADD CONSTRAINT "purchase_rfqs_purchase_order_id_purchase_orders_id_fk" FOREIGN KEY ("purchase_order_id") REFERENCES "public"."purchase_orders"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchase_rfqs" ADD CONSTRAINT "purchase_rfqs_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchase_rfqs" ADD CONSTRAINT "purchase_rfqs_awarded_by_user_id_users_id_fk" FOREIGN KEY ("awarded_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchasing_vendor_score_rules" ADD CONSTRAINT "purchasing_vendor_score_rules_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchasing_vendor_score_rules" ADD CONSTRAINT "purchasing_vendor_score_rules_updated_by_user_id_users_id_fk" FOREIGN KEY ("updated_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_payment_bill_schedules_bill" ON "payment_bill_schedules" USING btree ("bill_id");--> statement-breakpoint
CREATE INDEX "idx_payment_bill_schedules_company" ON "payment_bill_schedules" USING btree ("company_id");--> statement-breakpoint
CREATE INDEX "idx_purchase_requisition_lines_requisition" ON "purchase_requisition_lines" USING btree ("requisition_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_purchase_requisitions_company_number" ON "purchase_requisitions" USING btree ("company_id","requisition_number");--> statement-breakpoint
CREATE INDEX "idx_purchase_requisitions_company_status" ON "purchase_requisitions" USING btree ("company_id","status");--> statement-breakpoint
CREATE INDEX "idx_purchase_rfq_lines_rfq" ON "purchase_rfq_lines" USING btree ("rfq_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_purchase_rfq_quote_lines_vendor_line" ON "purchase_rfq_quote_lines" USING btree ("rfq_vendor_id","rfq_line_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_purchase_rfq_vendors_rfq_vendor" ON "purchase_rfq_vendors" USING btree ("rfq_id","vendor_id");--> statement-breakpoint
CREATE INDEX "idx_purchase_rfq_vendors_company_vendor" ON "purchase_rfq_vendors" USING btree ("company_id","vendor_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_purchase_rfqs_company_number" ON "purchase_rfqs" USING btree ("company_id","rfq_number");--> statement-breakpoint
CREATE INDEX "idx_purchase_rfqs_company_status" ON "purchase_rfqs" USING btree ("company_id","status");