CREATE TABLE "tax_record_entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"year" integer NOT NULL,
	"cash_date" date NOT NULL,
	"classification" text NOT NULL,
	"amount" numeric(20, 4) NOT NULL,
	"currency" text NOT NULL,
	"reference" text NOT NULL,
	"recorded_by" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "tax_record_entries_source_key" UNIQUE("company_id","year","cash_date","classification","reference","currency","amount"),
	CONSTRAINT "tax_record_entries_amount_positive" CHECK ("tax_record_entries"."amount" > 0),
	CONSTRAINT "tax_record_entries_currency_code" CHECK ("tax_record_entries"."currency" ~ '^[A-Z]{3}$'),
	CONSTRAINT "tax_record_entries_cash_year" CHECK (extract(year from "tax_record_entries"."cash_date") = "tax_record_entries"."year")
);
--> statement-breakpoint
CREATE TABLE "tax_record_methods" (
	"company_id" uuid NOT NULL,
	"year" integer NOT NULL,
	"method" text NOT NULL,
	"profile_country" text NOT NULL,
	"eligibility_reference" text,
	"recorded_by" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "tax_record_methods_company_id_year_pk" PRIMARY KEY("company_id","year")
);
--> statement-breakpoint
ALTER TABLE "tax_record_entries" ADD CONSTRAINT "tax_record_entries_recorded_by_users_id_fk" FOREIGN KEY ("recorded_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tax_record_entries" ADD CONSTRAINT "tax_record_entries_method_fk" FOREIGN KEY ("company_id","year") REFERENCES "public"."tax_record_methods"("company_id","year") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tax_record_methods" ADD CONSTRAINT "tax_record_methods_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tax_record_methods" ADD CONSTRAINT "tax_record_methods_recorded_by_users_id_fk" FOREIGN KEY ("recorded_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "tax_record_entries_period_idx" ON "tax_record_entries" USING btree ("company_id","year","cash_date","id");