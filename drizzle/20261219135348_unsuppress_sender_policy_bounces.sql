-- The 20261216194758 backfill suppressed every address with a bounced
-- outbound row, including Microsoft's S3150 sender-IP block ("SMTP policy
-- rejection ... 5.7.x"). A sender-policy rejection says nothing about the
-- address (isRecipientDeliveryFailure skips it on every live path), yet
-- those suppressed accounts were refused even login and verification codes.
-- Remove suppressions whose only evidence is such policy bounces.
-- Prod 2026-12-19: 57 addresses (34 accounts, 2 with an active
-- subscription) matched; the count is raised as a notice.
DO $$
DECLARE
  removed integer;
BEGIN
  DELETE FROM "recipient_delivery_failures" r
  WHERE EXISTS (
    SELECT 1 FROM "emails" e
    WHERE lower(btrim(e."recipient_email")) = r."email"
      AND e."uid" IS NULL AND e."bounced_at" IS NOT NULL
      AND e."error" LIKE 'SMTP policy rejection%'
  )
  AND NOT EXISTS (
    SELECT 1 FROM "emails" e
    WHERE lower(btrim(e."recipient_email")) = r."email"
      AND e."uid" IS NULL AND e."bounced_at" IS NOT NULL
      AND (e."error" IS NULL OR e."error" NOT LIKE 'SMTP policy rejection%')
  )
  AND NOT EXISTS (
    SELECT 1 FROM "pending_signups" s
    WHERE lower(s."email") = r."email"
      AND s."bounce_reason" IS NOT NULL
      AND s."bounce_reason" <> 'confirmation.bouncePolicy'
  );
  GET DIAGNOSTICS removed = ROW_COUNT;
  RAISE NOTICE 'recipient_delivery_failures: % sender-policy-only suppressions removed', removed;
END $$;
