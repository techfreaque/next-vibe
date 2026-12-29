ALTER TABLE "recurring_invoice_schedules" ADD COLUMN "partner_id" uuid;--> statement-breakpoint
ALTER TABLE "recurring_invoice_schedules" ADD COLUMN "anchor_day" integer;--> statement-breakpoint
ALTER TABLE "recurring_invoice_schedules" ADD COLUMN "vat_treatment" text;--> statement-breakpoint
-- A recurring invoice used to hold a typed name. It now bills a contact: the
-- one with that address or name, or a new one.
UPDATE "recurring_invoice_schedules" SET "anchor_day" = extract(day from "next_run_date")::integer;--> statement-breakpoint
INSERT INTO "contact_partners" ("company_id", "name", "email", "is_customer")
SELECT DISTINCT ON (s."company_id", lower(s."customer_name"))
  s."company_id", s."customer_name", s."customer_email", true
FROM "recurring_invoice_schedules" s
WHERE NOT EXISTS (
  SELECT 1 FROM "contact_partners" p
  WHERE p."company_id" = s."company_id" AND p."is_active"
    AND (lower(p."email") = lower(s."customer_email") OR lower(p."name") = lower(s."customer_name"))
)
ORDER BY s."company_id", lower(s."customer_name"), s."customer_email" NULLS LAST;--> statement-breakpoint
UPDATE "recurring_invoice_schedules" s SET "partner_id" = (
  SELECT p."id" FROM "contact_partners" p
  WHERE p."company_id" = s."company_id" AND p."is_active"
    AND (lower(p."email") = lower(s."customer_email") OR lower(p."name") = lower(s."customer_name"))
  ORDER BY (lower(p."email") = lower(s."customer_email")) DESC NULLS LAST, p."is_customer" DESC, p."created_at"
  LIMIT 1
);
