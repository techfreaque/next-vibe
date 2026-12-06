CREATE TABLE "accounting_period_reopenings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"period_id" uuid NOT NULL,
	"closed_at" timestamp NOT NULL,
	"closed_by_user_id" uuid NOT NULL,
	"reopened_by_user_id" uuid NOT NULL,
	"reopened_at" timestamp DEFAULT now() NOT NULL,
	"reason" text NOT NULL,
	CONSTRAINT "uq_accounting_period_reopening_lock" UNIQUE("period_id","closed_at"),
	CONSTRAINT "ck_accounting_period_reopening_reason" CHECK (length(btrim("accounting_period_reopenings"."reason")) between 1 and 1000)
);
--> statement-breakpoint
ALTER TABLE "accounting_period_reopenings" ADD CONSTRAINT "accounting_period_reopenings_period_id_accounting_periods_id_fk" FOREIGN KEY ("period_id") REFERENCES "public"."accounting_periods"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
CREATE FUNCTION accounting_period_reopenings_prevent_change()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'Accounting period reopening history is append-only';
END;
$$;
--> statement-breakpoint
CREATE TRIGGER accounting_period_reopenings_no_change
BEFORE UPDATE OR DELETE ON "accounting_period_reopenings"
FOR EACH ROW EXECUTE FUNCTION accounting_period_reopenings_prevent_change();
--> statement-breakpoint
CREATE TRIGGER accounting_period_reopenings_no_truncate
BEFORE TRUNCATE ON "accounting_period_reopenings"
FOR EACH STATEMENT EXECUTE FUNCTION accounting_period_reopenings_prevent_change();
