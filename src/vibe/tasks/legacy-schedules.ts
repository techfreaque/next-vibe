/**
 * Earlier default schedules of system cron tasks (first those at minute 0).
 *
 * Used by startup seeding (`seeds.ts`) to migrate untouched default DB rows
 * onto their staggered off-zero schedules while leaving any operator-customized
 * schedule intact.
 */

export const LEGACY_MINUTE_ZERO_SCHEDULES: Readonly<
  Record<string, readonly string[]>
> = {
  // Every 5 minutes
  "stale-run-reaper": ["*/5 * * * *"],
  "free-tier-quota-alert": ["*/5 * * * *"],
  "vibe-sense-graph-runner": ["*/5 * * * *"],

  // Every 15 minutes
  "subscription-switch-period-start-credits": ["*/15 * * * *"],
  "leads-lifecycle-run": ["*/15 * * * *"],
  "provider-cap-alert": ["*/15 * * * *"],
  "imap-sync": ["*/15 * * * *"],
  "storage-purge": ["*/15 * * * *"],
  // indexnow-submit previously defaulted to hourly at :00 before moving to 15m
  "indexnow-submit": ["*/15 * * * *", "0 * * * *"],

  // Every 30 minutes
  "payment-checkout-health": ["*/30 * * * *"],
  "signup-reminder": ["*/30 * * * *"],

  // Hourly
  // Hourly at :11 until 2026-12-26, every 15 minutes since.
  "finance-balances-hourly": ["0 * * * *", "11 * * * *"],
  "geo-ip-update": ["0 * * * *"],
  "payment-nowpayments-reconcile": ["0 * * * *"],
  "payment-expire-pending": ["0 * * * *"],
  "verify-email-reminder": ["0 * * * *"],
  "subscription-switch-renewal-reminder": ["0 * * * *"],
  "system-mailbox-bills-intake": ["0 * * * *"],
  // Shared :23 with the NOWPayments reconcile, ran 2 minutes after :35.
  "payment-renewal-reminder": ["23 * * * *"],
  "idempotency-cleanup": ["37 * * * *"],

  // Every 6 hours
  "support-thread-cleanup": ["0 */6 * * *"],
  "newsletter-unsubscribe-sync": ["0 */6 * * *"],

  // Daily midnight (00:xx UTC)
  "credits-expire": ["0 0 * * *"],
  "referral-earnings-confirm": ["0 0 * * *"],
  "api-reliability-cleanup": ["0 0 * * *"],
  "lead-retention-cleanup": ["0 0 * * *"],

  // Daily 06:xx UTC
  "subscription-yearly-monthly-credits": ["0 6 * * *"],
  "session-cleanup": ["0 6 * * *"],
  "recurring-invoices-runner": ["0 6 * * *"],
  "finance-revenue-daily": ["0 6 * * *"],
  "guest-media-cleanup": ["0 6 * * *"],
  "leads-ip-match-linking": ["0 6 * * *"],
  // Daily at 06:45 until 2026-12-28, hourly since.
  "subscription-provider-reconcile": ["0 6 * * *", "45 6 * * *"],
  "ecb-exchange-rates-sync": ["0 6 * * *"],
  "bank-feed-maintenance": ["0 6 * * *"],
  "vibe-sense-cleanup": ["0 6 * * *"],
  "finance-supplier-costs": ["0 6 * * *"],
  "system-mailbox-daily-report": ["0 6 * * *"],

  // Daily 08:xx / 12:xx UTC
  "newsletter-nov-2026-blast": ["0 8 * * *"],
  "thread-orphan-sweep": ["0 12 * * *"],

  // Weekly
  "url-cache-cleanup": ["0 0 * * 0"],
  "refusal-index-weekly": ["0 3 * * 0"],
  "update-all-model-prices": ["0 6 * * 1"],
};

/**
 * Earlier code defaults of a system task's input. Seeding never overwrites a
 * stored taskInput (operators may customise it), so a changed code default
 * only reaches rows that still hold one of these exact old values.
 *
 * provider-cost-settle: 50 rows per run became 500 on 2026-12-09 (def5b8127a),
 * but prod kept the stored 50 (300 settles/h against 280-430 attempts/h): the
 * due backlog grew 14 h behind and a NanoGPT receipt passed its 24 h window
 * unlooked-up (prod 2026-12-14 Nd8iu5XZmNPC28qt).
 */
export const LEGACY_TASK_INPUTS: Readonly<
  Record<string, readonly Readonly<Record<string, string | number | boolean>>[]>
> = {
  "provider-cost-settle": [{ batchSize: 50, dryRun: false }],
};
