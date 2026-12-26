-- The planner ignores the statistics of a partial index, so lower(btrim(email))
-- was guessed at 0.5 % of leads per address (prod 2026-12-26: 4,237 rows instead
-- of 1). From about 100 addresses it read the whole table with parallel workers
-- instead of idx_leads_email_lower: 180 full reads per lifecycle run, every 15
-- minutes. Statistics on the expression itself give it the real row count.
CREATE STATISTICS IF NOT EXISTS "leads_email_lower_stats" ON (lower(btrim("email"))) FROM "leads";--> statement-breakpoint
ANALYZE "leads";
