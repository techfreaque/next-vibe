CREATE TABLE "vendor_credit_allocations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"credit_note_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"bill_id" uuid,
	"amount" numeric(12, 4) NOT NULL,
	"journal_entry_id" uuid,
	"allocated_at" timestamp DEFAULT now() NOT NULL,
	"created_by_user_id" uuid,
	"reversed_at" timestamp,
	"reversed_by_user_id" uuid
);
--> statement-breakpoint
CREATE TABLE "vendor_credit_note_lines" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"credit_note_id" uuid NOT NULL,
	"original_bill_line_id" uuid,
	"description" text NOT NULL,
	"product_id" uuid,
	"account_id" uuid,
	"quantity" numeric(12, 4) DEFAULT 1 NOT NULL,
	"unit_price" numeric(12, 4) DEFAULT 0 NOT NULL,
	"tax_rate" numeric(12, 4) DEFAULT 0 NOT NULL,
	"tax_amount" numeric(12, 4) DEFAULT 0 NOT NULL,
	"line_total" numeric(12, 4) DEFAULT 0 NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "vendor_credit_notes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"vendor_id" uuid,
	"partner_id" uuid,
	"supplier_name" text NOT NULL,
	"supplier_vat_number" text,
	"credit_note_number" text NOT NULL,
	"original_bill_id" uuid,
	"issue_date" timestamp NOT NULL,
	"currency" text DEFAULT 'EUR' NOT NULL,
	"status" text DEFAULT 'enums.status.draft' NOT NULL,
	"subtotal" numeric(12, 4) DEFAULT 0 NOT NULL,
	"tax_amount" numeric(12, 4) DEFAULT 0 NOT NULL,
	"total" numeric(12, 4) DEFAULT 0 NOT NULL,
	"reason" text,
	"journal_entry_id" uuid,
	"metadata" jsonb,
	"created_by_user_id" uuid,
	"posted_at" timestamp,
	"voided_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "vendor_credit_allocations" ADD CONSTRAINT "vendor_credit_allocations_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vendor_credit_allocations" ADD CONSTRAINT "vendor_credit_allocations_credit_note_id_vendor_credit_notes_id_fk" FOREIGN KEY ("credit_note_id") REFERENCES "public"."vendor_credit_notes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vendor_credit_allocations" ADD CONSTRAINT "vendor_credit_allocations_bill_id_payment_bills_id_fk" FOREIGN KEY ("bill_id") REFERENCES "public"."payment_bills"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vendor_credit_allocations" ADD CONSTRAINT "vendor_credit_allocations_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vendor_credit_allocations" ADD CONSTRAINT "vendor_credit_allocations_reversed_by_user_id_users_id_fk" FOREIGN KEY ("reversed_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vendor_credit_note_lines" ADD CONSTRAINT "vendor_credit_note_lines_credit_note_id_vendor_credit_notes_id_fk" FOREIGN KEY ("credit_note_id") REFERENCES "public"."vendor_credit_notes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vendor_credit_note_lines" ADD CONSTRAINT "vendor_credit_note_lines_original_bill_line_id_payment_bill_lines_id_fk" FOREIGN KEY ("original_bill_line_id") REFERENCES "public"."payment_bill_lines"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vendor_credit_note_lines" ADD CONSTRAINT "vendor_credit_note_lines_account_id_account_nodes_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."account_nodes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vendor_credit_notes" ADD CONSTRAINT "vendor_credit_notes_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vendor_credit_notes" ADD CONSTRAINT "vendor_credit_notes_original_bill_id_payment_bills_id_fk" FOREIGN KEY ("original_bill_id") REFERENCES "public"."payment_bills"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vendor_credit_notes" ADD CONSTRAINT "vendor_credit_notes_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "vendor_credit_allocations_note_idx" ON "vendor_credit_allocations" USING btree ("credit_note_id");--> statement-breakpoint
CREATE INDEX "vendor_credit_allocations_bill_idx" ON "vendor_credit_allocations" USING btree ("company_id","bill_id");--> statement-breakpoint
CREATE INDEX "vendor_credit_note_lines_note_idx" ON "vendor_credit_note_lines" USING btree ("credit_note_id");--> statement-breakpoint
CREATE INDEX "vendor_credit_notes_company_idx" ON "vendor_credit_notes" USING btree ("company_id","issue_date");--> statement-breakpoint
CREATE INDEX "vendor_credit_notes_vendor_idx" ON "vendor_credit_notes" USING btree ("company_id","vendor_id");--> statement-breakpoint
CREATE INDEX "vendor_credit_notes_bill_idx" ON "vendor_credit_notes" USING btree ("original_bill_id");