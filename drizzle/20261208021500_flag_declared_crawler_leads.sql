-- Declared crawlers are bot leads (2026-12-08). Lead creation never set
-- leads.is_bot, so 65k crawler/HeadlessChrome guest leads stayed unflagged and
-- bridged same-IP guest pools: one IP's walk reached 21k leads and hit the
-- 15 s statement timeout ("Failed to get lead pool", credits 500). Flagged
-- leads get no free credits (claimGuestPool) and never extend a guest pool
-- walk (credits/pool-members.ts). New leads are flagged at creation
-- (vibe/identity/lead/middleware-ops.ts, matchDeclaredCrawler). Script
-- clients (curl, python, ...) and device names like Cubot stay unflagged.
-- Only guest leads: no email, not converted, not linked to an account.
UPDATE "leads" l SET "is_bot" = true
WHERE l."is_bot" = false
  AND l."device_type" = 'enums.deviceType.bot'
  AND l."email" IS NULL
  AND l."converted_user_id" IS NULL
  AND (l."user_agent" ILIKE '%headlesschrome%' OR l."user_agent" ~* '(bot|crawler|spider|slurp)')
  AND l."user_agent" !~* 'cubot'
  AND NOT EXISTS (SELECT 1 FROM "user_lead_links" u WHERE u."lead_id" = l."id");
