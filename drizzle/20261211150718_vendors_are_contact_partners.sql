-- Vendors become contact partners (is_vendor = true): one supplier master.
-- Every vendor keeps its id: the partner behind it takes the vendor's id, so
-- vendor_id columns, bill metadata ("vendorId") and saved links stay valid.

-- 1. Purchasing settings move onto the partner.
ALTER TABLE "contact_partners" ADD COLUMN "default_tax_rate_id" uuid;--> statement-breakpoint
ALTER TABLE "contact_partners" ADD COLUMN "reverse_charge_services" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "contact_partners" ADD COLUMN "bank_counterparty_names" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint

-- 2. Foreign keys come off while ids move.
ALTER TABLE "supplier_evidence_records" DROP CONSTRAINT "supplier_evidence_records_vendor_id_purchasing_vendors_id_fk";--> statement-breakpoint
ALTER TABLE "supplier_provider_bindings" DROP CONSTRAINT "supplier_provider_bindings_vendor_id_purchasing_vendors_id_fk";--> statement-breakpoint
ALTER TABLE "supplier_document_review_items" DROP CONSTRAINT "supplier_document_review_items_matched_vendor_id_purchasing_vendors_id_fk";--> statement-breakpoint
ALTER TABLE "bill_mailbox_review" DROP CONSTRAINT "bill_mailbox_review_vendor_id_purchasing_vendors_id_fk";--> statement-breakpoint
ALTER TABLE "purchase_orders" DROP CONSTRAINT "purchase_orders_vendor_id_purchasing_vendors_id_fk";--> statement-breakpoint
ALTER TABLE "purchasing_vendor_mail_bindings" DROP CONSTRAINT "purchasing_vendor_mail_bindings_vendor_id_purchasing_vendors_id_fk";--> statement-breakpoint
ALTER TABLE "purchasing_vendor_prices" DROP CONSTRAINT "purchasing_vendor_prices_vendor_id_purchasing_vendors_id_fk";--> statement-breakpoint
ALTER TABLE "sales_orders" DROP CONSTRAINT "sales_orders_partner_id_contact_partners_id_fk";--> statement-breakpoint
ALTER TABLE "sales_orders" DROP CONSTRAINT "sales_orders_delivery_partner_id_contact_partners_id_fk";--> statement-breakpoint
ALTER TABLE "contact_partners" DROP CONSTRAINT "contact_partners_parent_id_contact_partners_id_fk";--> statement-breakpoint

-- 3. One vendor per partner: invalid or shared links are dropped (the oldest
--    vendor keeps a shared partner, the others get their own below).
UPDATE "purchasing_vendors" AS "v" SET "partner_id" = NULL
WHERE "v"."partner_id" IS NOT NULL
  AND (
    NOT EXISTS (
      SELECT 1 FROM "contact_partners" AS "p"
      WHERE "p"."id" = "v"."partner_id" AND "p"."company_id" = "v"."company_id"
    )
    OR EXISTS (
      SELECT 1 FROM "purchasing_vendors" AS "o"
      WHERE "o"."partner_id" = "v"."partner_id"
        AND ("o"."created_at", "o"."id") < ("v"."created_at", "v"."id")
    )
  );--> statement-breakpoint

-- 4. Unlinked vendors reuse a free top-level partner with the same VAT ID.
WITH "candidates" AS (
  SELECT DISTINCT ON ("v"."id") "v"."id" AS "vendor_id", "p"."id" AS "partner_id", "v"."created_at"
  FROM "purchasing_vendors" AS "v"
  JOIN "contact_partners" AS "p"
    ON "p"."company_id" = "v"."company_id"
   AND "p"."vat_number" = "v"."vat_number"
   AND "p"."parent_id" IS NULL
  WHERE "v"."partner_id" IS NULL
    AND "v"."vat_number" IS NOT NULL
    AND NOT EXISTS (SELECT 1 FROM "purchasing_vendors" AS "o" WHERE "o"."partner_id" = "p"."id")
  ORDER BY "v"."id", "p"."created_at", "p"."id"
), "picked" AS (
  SELECT DISTINCT ON ("partner_id") "vendor_id", "partner_id"
  FROM "candidates"
  ORDER BY "partner_id", "created_at", "vendor_id"
)
UPDATE "purchasing_vendors" AS "v" SET "partner_id" = "picked"."partner_id"
FROM "picked" WHERE "v"."id" = "picked"."vendor_id";--> statement-breakpoint

-- 5. Still unlinked: a new supplier partner under the vendor's own id.
INSERT INTO "contact_partners" (
  "id", "company_id", "kind", "address_type", "name", "code", "email", "phone",
  "website", "vat_number", "tax_id", "address_line1", "address_line2", "city",
  "region", "postal_code", "country", "is_vendor", "default_currency",
  "vendor_payment_terms_days", "notes", "is_active", "created_at", "updated_at"
)
SELECT
  "v"."id", "v"."company_id", 'enums.partnerKind.company', 'enums.partnerAddressType.contact',
  "v"."name",
  CASE WHEN "v"."code" IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM "contact_partners" AS "p"
    WHERE "p"."company_id" = "v"."company_id" AND "p"."code" = "v"."code"
  ) THEN "v"."code" END,
  "v"."email", "v"."phone", "v"."website", "v"."vat_number", "v"."tax_id",
  "v"."address_line1", "v"."address_line2", "v"."city", "v"."region",
  "v"."postal_code", "v"."country", true, "v"."default_currency",
  "v"."default_payment_terms_days", "v"."notes", "v"."is_active",
  "v"."created_at", "v"."updated_at"
FROM "purchasing_vendors" AS "v"
WHERE "v"."partner_id" IS NULL;--> statement-breakpoint
UPDATE "purchasing_vendors" SET "partner_id" = "id" WHERE "partner_id" IS NULL;--> statement-breakpoint

-- 6. The partner carries the supplier flag and purchasing settings.
UPDATE "contact_partners" AS "p" SET
  "is_vendor" = true,
  "default_tax_rate_id" = "v"."default_tax_rate_id",
  "reverse_charge_services" = "v"."reverse_charge_services",
  "bank_counterparty_names" = "v"."bank_counterparty_names",
  "default_currency" = coalesce("p"."default_currency", "v"."default_currency"),
  "vendor_payment_terms_days" = coalesce("p"."vendor_payment_terms_days", "v"."default_payment_terms_days"),
  "updated_at" = now()
FROM "purchasing_vendors" AS "v"
WHERE "v"."partner_id" = "p"."id";--> statement-breakpoint

-- 7. Re-key linked partners to the vendor id; references to the old partner id follow.
UPDATE "sales_orders" AS "t" SET "partner_id" = "v"."id" FROM "purchasing_vendors" AS "v" WHERE "t"."partner_id" = "v"."partner_id" AND "v"."partner_id" <> "v"."id";--> statement-breakpoint
UPDATE "sales_orders" AS "t" SET "delivery_partner_id" = "v"."id" FROM "purchasing_vendors" AS "v" WHERE "t"."delivery_partner_id" = "v"."partner_id" AND "v"."partner_id" <> "v"."id";--> statement-breakpoint
UPDATE "contact_partners" AS "t" SET "parent_id" = "v"."id" FROM "purchasing_vendors" AS "v" WHERE "t"."parent_id" = "v"."partner_id" AND "v"."partner_id" <> "v"."id";--> statement-breakpoint
UPDATE "payment_invoices" AS "t" SET "partner_id" = "v"."id" FROM "purchasing_vendors" AS "v" WHERE "t"."partner_id" = "v"."partner_id" AND "v"."partner_id" <> "v"."id";--> statement-breakpoint
UPDATE "payment_invoices" AS "t" SET "metadata" = jsonb_set("t"."metadata", '{partnerId}', to_jsonb("v"."id"::text)) FROM "purchasing_vendors" AS "v" WHERE "t"."metadata"->>'partnerId' = "v"."partner_id"::text AND "v"."partner_id" <> "v"."id";--> statement-breakpoint
UPDATE "payment_estimates" AS "t" SET "partner_id" = "v"."id" FROM "purchasing_vendors" AS "v" WHERE "t"."partner_id" = "v"."partner_id" AND "v"."partner_id" <> "v"."id";--> statement-breakpoint
UPDATE "projects" AS "t" SET "partner_id" = "v"."id" FROM "purchasing_vendors" AS "v" WHERE "t"."partner_id" = "v"."partner_id" AND "v"."partner_id" <> "v"."id";--> statement-breakpoint
UPDATE "crm_opportunities" AS "t" SET "partner_id" = "v"."id" FROM "purchasing_vendors" AS "v" WHERE "t"."partner_id" = "v"."partner_id" AND "v"."partner_id" <> "v"."id";--> statement-breakpoint
UPDATE "contact_partners" AS "p" SET "id" = "v"."id" FROM "purchasing_vendors" AS "v" WHERE "p"."id" = "v"."partner_id" AND "v"."partner_id" <> "v"."id";--> statement-breakpoint

-- 8. Foreign keys back, now on the partner master.
ALTER TABLE "contact_partners" ADD CONSTRAINT "contact_partners_parent_id_contact_partners_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."contact_partners"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales_orders" ADD CONSTRAINT "sales_orders_partner_id_contact_partners_id_fk" FOREIGN KEY ("partner_id") REFERENCES "public"."contact_partners"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales_orders" ADD CONSTRAINT "sales_orders_delivery_partner_id_contact_partners_id_fk" FOREIGN KEY ("delivery_partner_id") REFERENCES "public"."contact_partners"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "supplier_evidence_records" ADD CONSTRAINT "supplier_evidence_records_vendor_id_contact_partners_id_fk" FOREIGN KEY ("vendor_id") REFERENCES "public"."contact_partners"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "supplier_provider_bindings" ADD CONSTRAINT "supplier_provider_bindings_vendor_id_contact_partners_id_fk" FOREIGN KEY ("vendor_id") REFERENCES "public"."contact_partners"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "supplier_document_review_items" ADD CONSTRAINT "supplier_document_review_items_matched_vendor_id_contact_partners_id_fk" FOREIGN KEY ("matched_vendor_id") REFERENCES "public"."contact_partners"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bill_mailbox_review" ADD CONSTRAINT "bill_mailbox_review_vendor_id_contact_partners_id_fk" FOREIGN KEY ("vendor_id") REFERENCES "public"."contact_partners"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchase_orders" ADD CONSTRAINT "purchase_orders_vendor_id_contact_partners_id_fk" FOREIGN KEY ("vendor_id") REFERENCES "public"."contact_partners"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchasing_vendor_mail_bindings" ADD CONSTRAINT "purchasing_vendor_mail_bindings_vendor_id_contact_partners_id_fk" FOREIGN KEY ("vendor_id") REFERENCES "public"."contact_partners"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchasing_vendor_prices" ADD CONSTRAINT "purchasing_vendor_prices_vendor_id_contact_partners_id_fk" FOREIGN KEY ("vendor_id") REFERENCES "public"."contact_partners"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint

-- 9. The vendor table and the duplicate partner link on credit notes go.
ALTER TABLE "vendor_credit_notes" DROP COLUMN "partner_id";--> statement-breakpoint
DROP TABLE "purchasing_vendors";
