CREATE TABLE "journal_templates" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"name" text NOT NULL,
	"country" text,
	"currency" text NOT NULL,
	"description" text NOT NULL,
	"memo" text,
	"lines" jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "ck_journal_template_name" CHECK (length(btrim("journal_templates"."name")) between 1 and 120),
	CONSTRAINT "ck_journal_template_lines" CHECK (case when jsonb_typeof("journal_templates"."lines") = 'array' then jsonb_array_length("journal_templates"."lines") between 2 and 200 else false end),
	CONSTRAINT "ck_journal_template_currency" CHECK ("journal_templates"."currency" ~ '^[A-Z]{3}$')
);
--> statement-breakpoint
ALTER TABLE "journal_templates" ADD CONSTRAINT "journal_templates_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_journal_template_company_name" ON "journal_templates" USING btree ("company_id",lower("name"));