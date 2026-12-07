CREATE TABLE "accounting_year_closings" (
  "id" uuid PRIMARY KEY NOT NULL,
  "company_id" uuid NOT NULL,
  "year_start" date NOT NULL,
  "year_end" date NOT NULL,
  "closing_period_id" uuid NOT NULL,
  "opening_period_id" uuid NOT NULL,
  "preview_token" text NOT NULL,
  "posted_by" uuid NOT NULL,
  "posted_at" timestamp with time zone NOT NULL,
  "evidence" jsonb NOT NULL,
  "snapshot" jsonb NOT NULL,
  "postings" jsonb NOT NULL,
  CONSTRAINT "uq_accounting_year_closing_scope" UNIQUE("company_id", "year_start"),
  CONSTRAINT "uq_accounting_year_closing_period" UNIQUE("closing_period_id"),
  CONSTRAINT "uq_accounting_year_opening_period" UNIQUE("opening_period_id"),
  CONSTRAINT "ck_accounting_year_closing_dates" CHECK ("year_start" <= "year_end")
);
--> statement-breakpoint
ALTER TABLE "accounting_year_closings" ADD CONSTRAINT "fk_year_closing_company" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "accounting_year_closings" ADD CONSTRAINT "fk_year_closing_close_period" FOREIGN KEY ("closing_period_id") REFERENCES "public"."accounting_periods"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "accounting_year_closings" ADD CONSTRAINT "fk_year_closing_open_period" FOREIGN KEY ("opening_period_id") REFERENCES "public"."accounting_periods"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint

CREATE FUNCTION "protect_accounting_year_closing_history"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'Accounting year-end history is append-only' USING ERRCODE = '23000';
END;
$$;
--> statement-breakpoint
CREATE TRIGGER "protect_accounting_year_closing_history" BEFORE UPDATE OR DELETE
ON "accounting_year_closings" FOR EACH ROW
EXECUTE FUNCTION "protect_accounting_year_closing_history"();
--> statement-breakpoint
CREATE TRIGGER "protect_accounting_year_closing_truncation" BEFORE TRUNCATE
ON "accounting_year_closings" FOR EACH STATEMENT
EXECUTE FUNCTION "protect_accounting_year_closing_history"();
--> statement-breakpoint

CREATE FUNCTION "protect_accounting_year_closing_journals"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.reversal_of_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM "journal_entries" entry
      JOIN "accounting_year_closings" history ON history.id = entry.source_id
        AND history.company_id = entry.company_id
      WHERE entry.id = NEW.reversal_of_id
        AND history.postings @> jsonb_build_array(jsonb_build_object('entryId', entry.id))
    ) THEN
      RAISE EXCEPTION 'Accounting year-end journals require a separate correction' USING ERRCODE = '23000';
    END IF;
    RETURN NEW;
  END IF;

  IF OLD.source_id IS NOT NULL AND EXISTS (
    SELECT 1 FROM "accounting_year_closings" history
    WHERE history.id = OLD.source_id AND history.company_id = OLD.company_id
      AND history.postings @> jsonb_build_array(jsonb_build_object('entryId', OLD.id))
  ) THEN
    IF TG_OP = 'UPDATE' THEN
      -- The users foreign key may redact the mutable actor link. The immutable
      -- historical actor ID remains on the year-closing row.
      IF OLD.posted_by_user_id IS NOT NULL AND NEW.posted_by_user_id IS NULL
        AND (to_jsonb(OLD) - 'posted_by_user_id') = (to_jsonb(NEW) - 'posted_by_user_id') THEN
        RETURN NEW;
      END IF;
    END IF;
    RAISE EXCEPTION 'Accounting year-end journals require a separate correction' USING ERRCODE = '23000';
  END IF;
  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER "protect_accounting_year_closing_journals" BEFORE INSERT OR UPDATE OR DELETE
ON "journal_entries" FOR EACH ROW
EXECUTE FUNCTION "protect_accounting_year_closing_journals"();
--> statement-breakpoint

CREATE FUNCTION "protect_accounting_year_closing_lines"() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  target uuid;
  former uuid;
BEGIN
  IF TG_OP <> 'DELETE' THEN
    target := NEW.journal_entry_id;
  END IF;
  IF TG_OP <> 'INSERT' THEN
    former := OLD.journal_entry_id;
  END IF;
  IF EXISTS (
    SELECT 1 FROM "journal_entries" entry
    JOIN "accounting_year_closings" history ON history.id = entry.source_id
      AND history.company_id = entry.company_id
    WHERE entry.id IN (target, former)
      AND history.postings @> jsonb_build_array(jsonb_build_object('entryId', entry.id))
  ) THEN
    RAISE EXCEPTION 'Accounting year-end journal lines are immutable' USING ERRCODE = '23000';
  END IF;
  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER "protect_accounting_year_closing_lines" BEFORE INSERT OR UPDATE OR DELETE
ON "journal_entry_lines" FOR EACH ROW
EXECUTE FUNCTION "protect_accounting_year_closing_lines"();
