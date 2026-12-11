-- Manual exchange rates become per company: a company's manual rate only
-- drives that company's ledger, shared ECB rates keep company_id NULL.
ALTER TABLE "exchange_rates" DROP CONSTRAINT "uq_exchange_rate_pair_date_source";--> statement-breakpoint
ALTER TABLE "exchange_rates" ADD COLUMN "company_id" uuid;--> statement-breakpoint
-- Existing manual rates move to the company their creator keeps the books
-- for (oldest active OWNER/ADMIN/ACCOUNTANT membership of an active company).
UPDATE "exchange_rates" AS er
SET "company_id" = (
  SELECT cm."company_id"
  FROM "company_members" cm
  JOIN "companies" c ON c."id" = cm."company_id"
  WHERE cm."user_id" = er."created_by_user_id"
    AND cm."is_active" = true
    AND c."is_active" = true
    AND cm."role" IN ('enums.companyMemberRole.owner', 'enums.companyMemberRole.admin', 'enums.companyMemberRole.accountant')
  ORDER BY cm."joined_at" ASC, cm."company_id" ASC
  LIMIT 1
)
WHERE er."source" = 'MANUAL';--> statement-breakpoint
-- A manual rate nobody can be attributed to would keep overriding ECB for
-- every company: it is dropped (production held none on 2026-12-11).
DELETE FROM "exchange_rates" WHERE "source" = 'MANUAL' AND "company_id" IS NULL;--> statement-breakpoint
ALTER TABLE "exchange_rates" ADD CONSTRAINT "uq_exchange_rate_pair_date_source_company" UNIQUE NULLS NOT DISTINCT("base_currency","quote_currency","rate_date","source","company_id");--> statement-breakpoint
ALTER TABLE "exchange_rates" ADD CONSTRAINT "ck_exchange_rates_manual_company" CHECK (("exchange_rates"."source" = 'MANUAL') = ("exchange_rates"."company_id" IS NOT NULL));
