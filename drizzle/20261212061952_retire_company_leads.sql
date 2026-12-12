-- CRM lead identities live in leads. Refuse to discard links on an installation
-- that used the retired company association table.
LOCK TABLE "company_leads" IN ACCESS EXCLUSIVE MODE;
--> statement-breakpoint
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM "company_leads") THEN
    RAISE EXCEPTION 'Reconcile existing company lead associations before retiring company_leads';
  END IF;
END $$;
--> statement-breakpoint
DROP TABLE "company_leads";
