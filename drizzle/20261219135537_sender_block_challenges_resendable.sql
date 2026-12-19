-- A sender block (Microsoft S3150) marked account email challenges bounced,
-- and a bounced challenge never rotates: the account could not get a new
-- code once the block was gone. The bounce report path now records such
-- blocks as a failed delivery; the existing rows follow. Only challenges
-- whose address has policy-rejection bounces and no other bounced outbound
-- mail change. Prod 2026-12-19: 1 row (an unverified account).
DO $$
DECLARE
  changed integer;
BEGIN
  UPDATE "account_email_challenges" c
  SET "bounced" = false, "delivery_failed" = true
  WHERE c."bounced" = true
    AND EXISTS (
      SELECT 1 FROM "emails" e
      WHERE lower(btrim(e."recipient_email")) = lower(btrim(c."email"))
        AND e."uid" IS NULL AND e."bounced_at" IS NOT NULL
        AND e."error" LIKE 'SMTP policy rejection%'
    )
    AND NOT EXISTS (
      SELECT 1 FROM "emails" e
      WHERE lower(btrim(e."recipient_email")) = lower(btrim(c."email"))
        AND e."uid" IS NULL AND e."bounced_at" IS NOT NULL
        AND (e."error" IS NULL OR e."error" NOT LIKE 'SMTP policy rejection%')
    );
  GET DIAGNOSTICS changed = ROW_COUNT;
  RAISE NOTICE 'account_email_challenges: % sender-block bounces made resendable', changed;
END $$;
