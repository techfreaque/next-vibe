CREATE TABLE "statutory_filings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"country" text NOT NULL,
	"kind" text NOT NULL,
	"mode" text NOT NULL,
	"status" text NOT NULL,
	"source" text NOT NULL,
	"period" text,
	"period_from" date NOT NULL,
	"period_to" date NOT NULL,
	"form_code" text NOT NULL,
	"form_variant" text,
	"form_valid_from" date,
	"form_valid_to" date,
	"form_url" text,
	"portal_name" text,
	"portal_url" text,
	"portal_guide" text,
	"previous_id" uuid,
	"relation" text,
	"artifact_name" text NOT NULL,
	"artifact_mime" text NOT NULL,
	"artifact_sha256" text NOT NULL,
	"artifact_contents" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid NOT NULL,
	"created_platform" text NOT NULL,
	"downloaded_at" timestamp with time zone,
	"downloaded_by" uuid,
	"downloaded_platform" text,
	"resolved_at" timestamp with time zone,
	"resolved_by" uuid,
	"resolved_platform" text,
	"sandbox_reference" text,
	"receipt_reference" text,
	"receipt_reference_key" text,
	"receipt_issuer" text,
	"submitted_on" date,
	"acknowledged_on" date,
	"receipt_name" text,
	"receipt_mime" text,
	"receipt_sha256" text,
	"receipt_contents" text,
	CONSTRAINT "statutory_filings_company_id_key" UNIQUE("company_id","id"),
	CONSTRAINT "statutory_filings_one_successor" UNIQUE("company_id","previous_id"),
	CONSTRAINT "statutory_filings_receipt_reference_key" UNIQUE("company_id","country","receipt_reference_key"),
	CONSTRAINT "statutory_filings_receipt_hash_key" UNIQUE("company_id","receipt_sha256"),
	CONSTRAINT "statutory_filings_period_order" CHECK ("statutory_filings"."period_from" <= "statutory_filings"."period_to"),
	CONSTRAINT "statutory_filings_relation_pair" CHECK (("statutory_filings"."previous_id" is null) = ("statutory_filings"."relation" is null) and "statutory_filings"."previous_id" is distinct from "statutory_filings"."id"),
	CONSTRAINT "statutory_filings_download_audit" CHECK (num_nonnulls("statutory_filings"."downloaded_at", "statutory_filings"."downloaded_by", "statutory_filings"."downloaded_platform") in (0, 3)),
	CONSTRAINT "statutory_filings_resolution_audit" CHECK (num_nonnulls("statutory_filings"."resolved_at", "statutory_filings"."resolved_by", "statutory_filings"."resolved_platform") in (0, 3)),
	CONSTRAINT "statutory_filings_receipt_audit" CHECK (num_nonnulls("statutory_filings"."receipt_reference", "statutory_filings"."receipt_reference_key", "statutory_filings"."receipt_issuer", "statutory_filings"."submitted_on", "statutory_filings"."acknowledged_on", "statutory_filings"."receipt_name", "statutory_filings"."receipt_mime", "statutory_filings"."receipt_sha256", "statutory_filings"."receipt_contents") in (0, 9) and "statutory_filings"."submitted_on" <= "statutory_filings"."acknowledged_on"),
	CONSTRAINT "statutory_filings_status_evidence" CHECK (
    ("statutory_filings"."status" = 'statuses.draft' and "statutory_filings"."downloaded_at" is null and "statutory_filings"."resolved_at" is null and "statutory_filings"."sandbox_reference" is null and "statutory_filings"."receipt_sha256" is null)
    or ("statutory_filings"."status" = 'statuses.downloaded' and "statutory_filings"."mode" = 'modes.manual' and "statutory_filings"."downloaded_at" is not null and "statutory_filings"."resolved_at" is null and "statutory_filings"."sandbox_reference" is null and "statutory_filings"."receipt_sha256" is null)
    or ("statutory_filings"."status" = 'statuses.simulated' and "statutory_filings"."mode" = 'modes.sandbox' and "statutory_filings"."downloaded_at" is null and "statutory_filings"."resolved_at" is not null and "statutory_filings"."sandbox_reference" is not null and "statutory_filings"."receipt_sha256" is null)
    or ("statutory_filings"."status" = 'statuses.confirmed' and "statutory_filings"."mode" = 'modes.manual' and "statutory_filings"."downloaded_at" is not null and "statutory_filings"."resolved_at" is not null and "statutory_filings"."sandbox_reference" is null and "statutory_filings"."receipt_sha256" is not null)
  )
);
--> statement-breakpoint
ALTER TABLE "statutory_filings" ADD CONSTRAINT "statutory_filings_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "statutory_filings" ADD CONSTRAINT "statutory_filings_previous_company_fk" FOREIGN KEY ("company_id","previous_id") REFERENCES "public"."statutory_filings"("company_id","id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "statutory_filings_original_key" ON "statutory_filings" USING btree ("company_id","country","kind","form_code","mode","period_from","period_to") WHERE "statutory_filings"."previous_id" is null;--> statement-breakpoint
CREATE INDEX "statutory_filings_company_history_idx" ON "statutory_filings" USING btree ("company_id","created_at","id");