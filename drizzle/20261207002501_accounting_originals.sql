CREATE TABLE "accounting_original_hold_events" (
	"sequence" serial PRIMARY KEY NOT NULL,
	"evidence_id" uuid NOT NULL,
	"previous_sequence" integer NOT NULL,
	"active" boolean NOT NULL,
	"reason" text NOT NULL,
	"recorded_at" timestamp with time zone DEFAULT now() NOT NULL,
	"recorded_by" uuid NOT NULL,
	"platform" text NOT NULL,
	CONSTRAINT "accounting_original_hold_events_transition_key" UNIQUE("evidence_id","previous_sequence"),
	CONSTRAINT "accounting_original_hold_events_previous" CHECK ("accounting_original_hold_events"."previous_sequence" >= 0 and "accounting_original_hold_events"."previous_sequence" < "accounting_original_hold_events"."sequence"),
	CONSTRAINT "accounting_original_hold_events_reason" CHECK (length(trim("accounting_original_hold_events"."reason")) between 1 and 500)
);
--> statement-breakpoint
CREATE TABLE "accounting_originals" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sequence" serial NOT NULL,
	"company_id" uuid NOT NULL,
	"bill_id" uuid NOT NULL,
	"document_date" date NOT NULL,
	"document_year" integer NOT NULL,
	"bill_number" text NOT NULL,
	"supplier" text NOT NULL,
	"amount" text NOT NULL,
	"currency" text NOT NULL,
	"filename" text NOT NULL,
	"mime_type" text NOT NULL,
	"extension" text NOT NULL,
	"length" integer NOT NULL,
	"contents" "bytea" NOT NULL,
	"sha256" text NOT NULL,
	"recorded_at" timestamp with time zone DEFAULT now() NOT NULL,
	"recorded_by" uuid NOT NULL,
	"platform" text NOT NULL,
	"country" text,
	"profile" text,
	"act" text,
	"source_url" text,
	"minimum_through" date,
	"review_reason" text NOT NULL,
	CONSTRAINT "accounting_originals_sequence_unique" UNIQUE("sequence"),
	CONSTRAINT "accounting_originals_record_hash_key" UNIQUE("company_id","bill_id","sha256"),
	CONSTRAINT "accounting_originals_length" CHECK ("accounting_originals"."length" between 1 and 2097152 and octet_length("accounting_originals"."contents") = "accounting_originals"."length"),
	CONSTRAINT "accounting_originals_digest" CHECK ("accounting_originals"."sha256" = encode(sha256("accounting_originals"."contents"), 'hex')),
	CONSTRAINT "accounting_originals_year" CHECK ("accounting_originals"."document_year" = extract(year from "accounting_originals"."document_date")),
	CONSTRAINT "accounting_originals_retention" CHECK (num_nonnulls("accounting_originals"."profile", "accounting_originals"."act", "accounting_originals"."source_url", "accounting_originals"."minimum_through") in (0, 4)
    and ("accounting_originals"."review_reason" = 'retention.extensions') = ("accounting_originals"."profile" is not null))
);
--> statement-breakpoint
ALTER TABLE "accounting_original_hold_events" ADD CONSTRAINT "accounting_original_hold_events_evidence_id_accounting_originals_id_fk" FOREIGN KEY ("evidence_id") REFERENCES "public"."accounting_originals"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "accounting_originals" ADD CONSTRAINT "accounting_originals_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "accounting_originals" ADD CONSTRAINT "accounting_originals_bill_id_payment_bills_id_fk" FOREIGN KEY ("bill_id") REFERENCES "public"."payment_bills"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "accounting_original_hold_events_evidence_idx" ON "accounting_original_hold_events" USING btree ("evidence_id","sequence");--> statement-breakpoint
CREATE INDEX "accounting_originals_company_idx" ON "accounting_originals" USING btree ("company_id","sequence");--> statement-breakpoint
CREATE INDEX "accounting_originals_year_idx" ON "accounting_originals" USING btree ("company_id","document_year","sequence");--> statement-breakpoint
CREATE INDEX "accounting_originals_bill_idx" ON "accounting_originals" USING btree ("company_id","bill_id","sequence");
--> statement-breakpoint
-- Additive sidecar. Append after the generated accounting archive table DDL.
-- Preserve this SQL in the same migration transaction as the table creation.
CREATE FUNCTION accounting_archive_reject_change() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'Registered accounting originals and their hold history are append-only'
    USING ERRCODE = 'check_violation';
END;
$$;
--> statement-breakpoint
CREATE TRIGGER accounting_originals_append_only
BEFORE UPDATE OR DELETE OR TRUNCATE ON accounting_originals
FOR EACH STATEMENT EXECUTE FUNCTION accounting_archive_reject_change();
--> statement-breakpoint
CREATE TRIGGER accounting_original_hold_events_append_only
BEFORE UPDATE OR DELETE OR TRUNCATE ON accounting_original_hold_events
FOR EACH STATEMENT EXECUTE FUNCTION accounting_archive_reject_change();
--> statement-breakpoint
CREATE FUNCTION accounting_archive_check_bill() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  PERFORM 1 FROM payment_bills
  WHERE id = NEW.bill_id AND company_id = NEW.company_id
  FOR SHARE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Accounting original requires a bill in the same company'
      USING ERRCODE = 'foreign_key_violation';
  END IF;
  RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER accounting_originals_bill_company
BEFORE INSERT ON accounting_originals
FOR EACH ROW EXECUTE FUNCTION accounting_archive_check_bill();
--> statement-breakpoint
CREATE FUNCTION accounting_archive_protect_bill_company() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.company_id IS DISTINCT FROM NEW.company_id AND EXISTS (
    SELECT 1 FROM accounting_originals
    WHERE company_id = OLD.company_id AND bill_id = OLD.id
  ) THEN
    RAISE EXCEPTION 'A bill with registered originals cannot change company'
      USING ERRCODE = 'foreign_key_violation';
  END IF;
  RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER accounting_originals_protect_bill_company
BEFORE UPDATE OF company_id ON payment_bills
FOR EACH ROW EXECUTE FUNCTION accounting_archive_protect_bill_company();
