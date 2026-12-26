/**
 * Finance Config
 *
 * ONE place for every default the finance monitor uses. Thresholds are
 * admin-editable rows in finance_thresholds; the values here are the defaults
 * seeded and used until a row exists.
 *
 * Client+server safe. No server imports.
 */

const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;

export const FINANCE_CONFIG = {
  hourMs: HOUR_MS,
  dayMs: DAY_MS,

  /** Revenue window re-pulled on every ingest (late refunds / disputes land here). */
  revenueWindowDays: 3,
  /** Trailing window the drain / cancellation baselines use. */
  baselineDays: 7,
  /** Usage-based model cost estimates a supplier or month view lists (top N). */
  supplierModelCostLimit: 20,
  /**
   * Minimum hours of gap-free snapshot coverage in the baseline window before a
   * trailing spend RATE can be formed. Snapshots are unreliable early on, so the
   * window can be almost all gaps; under this much clean coverage there is no
   * meaningful rate (insufficient data, NOT a baseline of ~$0), and the relative
   * drain tripwire stays silent - the absolute hourly cap still guards. One clean
   * hour anchors a rate; below that there is no gap-free measurement at all.
   */
  baselineMinCoveredHours: 1,
  /**
   * Hours of missing provider snapshots a fully-tracked day may still have and
   * count as COMPLETE cost coverage (one or two missed hourly cron runs is noise,
   * a wide gap is not). Beyond this a day is PARTIAL.
   */
  costGapToleranceHours: 2,
  /** Hard cap on a single rollup backfill range (days), so one call cannot run away. */
  backfillMaxDays: 400,
  /** Hard page cap per paginated external list: a runaway account cannot hang a run. */
  maxPages: 50,
  /** Per external request timeout. */
  requestTimeoutMs: 15_000,

  /**
   * Static FX to USD for non-USD revenue. Rough on purpose: monitoring, not
   * accounting. A currency missing here is counted as unconvertible, not guessed.
   */
  fxToUsd: { usd: 1, eur: 1.08, pln: 0.25, gbp: 1.31 } as Readonly<
    Record<string, number>
  >,

  /** Internal credit value (1 credit = $0.01), mirrors products CREDIT_VALUE_USD. */
  creditValueUsd: 0.01,

  /**
   * Default recipients for every finance alert. Actual low-balance crossings
   * can add recipients from LOW_BALANCE_ALERT_EXTRA_TO. The platform SYSTEM
   * mailer sends from hi@unbottled.ai.
   */
  alertRecipients: [
    "hi@unbottled.ai",
    "thea@unbottled.ai",
  ] as readonly string[],

  /**
   * Prepaid wallets without auto top-up alert when the balance covers fewer
   * than this many hours at the latest hourly burn (uncensored.ai 2026-12-15:
   * 44.65 USD gone in 4 h at 7-13 USD/h, under the 25 USD/h cap and 3x drain).
   */
  balanceRunwayAlertHours: 6,
  /**
   * Critical runway: the wallet is empty within this many hours at the current
   * burn (OpenUncensored 2026-12-25: $5.7-9.2/h burn, empty minutes after the
   * fixed $5 / $2.50 floors fired).
   */
  balanceRunwayCriticalHours: 1.5,

  /**
   * Balances are read every 15 minutes, each against the previous hour's last
   * reading, so a window grows from about 0.25 to 1 hour. The drain check
   * compares with an hourly baseline and needs a full window: a single clip or
   * a late ledger row in a 15 minute window reads as a 3x drain or a stolen key.
   * Below 1 because cron start times drift by a few minutes.
   */
  fullSpendWindowHours: 0.9,

  /** Native-credit balances reach critical at half the warning threshold. */
  creditLowBalanceCriticalFraction: 0.5,
  /** uncensored.ai reaches critical at $3 with the default $10 warning floor. */
  uncensoredAiLowBalanceCriticalFraction: 0.3,
  /** A provider reading failing for longer than this raises a stale-reading alert. */
  staleReadingHours: 2,

  /**
   * Flat-rate provider plans, USD per month. Added to every tracked day's
   * upstream cost as monthly / days-in-month, so margin carries the real cost
   * even though usage against the plan is $0 per call.
   *
   * Gab AI: the API key rides the "Gab Plus" plan (GET /v1/credits reports
   * is_plus=true, a 2,000 credit monthly_allotment and purchased.available=0).
   * gab.ai/pricing (2026-11-12): Plus $20.00/month or $200.00/year. The
   * account is on the yearly plan ($200/year), spread evenly per month.
   */
  fixedMonthlyCostUsd: { gab: 200 / 12 },

  /**
   * When provider USD spend is unavailable, estimate with billed calls in
   * credit_transactions x the per-call raw
   * price from the model definitions (creditCost of the direct provider entry,
   * 1 credit = $0.01). One assistant turn can be split across several usage rows
   * (free + pack credits); they share a messageId and count once.
   */
  usageLedgerNote:
    "estimated from our own usage log (billed calls x per-call price)",

  /** Wallets named in a ledger-estimated spike alert (biggest spenders first). */
  ledgerTopWallets: 3,
  /** Maximum relative difference between provider spend and ledger cost. */
  providerLedgerTolerance: 0.2,

  /** Default thresholds. Keyed by ThresholdKey value suffix (see enum.ts). */
  thresholdDefaults: {
    marginFloorPct: 20,
    drainMultiplier: 3,
    hourlySpendCapUsd: 25,
    minSpikeUsd: 2,
    refundRatePct: 10,
    disputeCountDaily: 2,
    cancellationMultiplier: 3,
    cancellationMin: 3,
    billingGapPct: 50,
    alertDedupHours: 12,
    minRevenueUsd: 5,
    minCostUsd: 1,
    // These accounts automatically top up. Alert only if they fail to recover.
    openrouterAutoTopUpFloorUsd: 5,
    openrouterAutoTopUpGraceHours: 1,
    gabLowBalanceCredits: 100,
    uncensoredAiLowBalanceUsd: 10,
    freedomGptLowBalanceCredits: 100,
    nanoGptAutoTopUpFloorUsd: 5,
    nanoGptAutoTopUpGraceHours: 1,
    veniceAutoTopUpFloorUsd: 5,
    veniceAutoTopUpGraceHours: 1,
    aimlApiAutoTopUpFloorUsd: 5,
    aimlApiAutoTopUpGraceHours: 1,
    // Prepaid USD wallets without auto top-up: alert below this balance.
    edenAiLowBalanceUsd: 5,
    // ModelsLab has no auto top-up (Max 2026-12-18, Q74): warn at $10,
    // critical at half; the alert also goes to LOW_BALANCE_ALERT_EXTRA_TO.
    modelsLabLowBalanceUsd: 10,
    // Prepaid search wallets with no balance API: balance is tracked from our ledger.
    mojeekLowBalanceUsd: 5,
    yepLowBalanceUsd: 5,
    braveLowBalanceUsd: 5,
    kagiLowBalanceUsd: 2,
    openUncensoredLowBalanceUsd: 5,
  },
} as const;
