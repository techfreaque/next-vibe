import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";

import { getUsdPriceCents } from "@/products/repository-client";

/**
 * Referral program configuration - single source of truth.
 * Both the payout algorithm (repository.ts) and the UI (page-client.tsx)
 * derive all values from these constants.
 */
export const REFERRAL_CONFIG = {
  /** Flat commission always paid to the direct referrer (chain[0]) */
  DIRECT_PERCENTAGE: 0.1,
  /** Total pool paid to the upline (chain[1..MAX_UPLINE_LEVELS]) with decay */
  UPLINE_PERCENTAGE: 0.1,
  /** Each upline level receives DECAY_RATIO × the previous level's share */
  DECAY_RATIO: 0.5,
  /** Max depth of upline chain paid from the upline pool */
  MAX_UPLINE_LEVELS: 5,
  /** Minimum payout threshold in cents ($40) */
  MIN_PAYOUT_CENTS: 4000,
  /**
   * Example spend in UI illustrations: the real monthly subscription price
   * (USD cents), so "every X/mo subscriber earns you Y" always matches pricing.
   */
  EXAMPLE_PRICE_CENTS: getUsdPriceCents().subscriptionMonthly,
  /** Crypto payout processing time in hours (used in UI and emails) */
  CRYPTO_PAYOUT_HOURS: 48,
  /**
   * Refund window: a new earning stays PENDING (not spendable, not payable)
   * for this many days. A refund or dispute inside the window cancels it
   * outright; after it, the confirm cron turns it into earned credits.
   */
  EARNING_HOLD_DAYS: 30,
} as const;

/**
 * Hardcoded upline level shares using simple halving.
 * Level 1 gets UPLINE_PERCENTAGE / 2, each subsequent level halves,
 * the last level receives whatever remains from the upline pool.
 *
 * With UPLINE_PERCENTAGE=0.1 and MAX_UPLINE_LEVELS=5:
 *   level 1: 5%  (0.1 / 2)
 *   level 2: 2.5%
 *   level 3: 1.25%
 *   level 4: 0.625%
 *   level 5: 0.625% (remainder - same as level 4 here)
 */
export function computeLevelPercentages(): number[] {
  const { DIRECT_PERCENTAGE, UPLINE_PERCENTAGE, MAX_UPLINE_LEVELS } =
    REFERRAL_CONFIG;

  const percentages: number[] = [DIRECT_PERCENTAGE];

  const n: number = MAX_UPLINE_LEVELS;
  if (n === 0) {
    return percentages;
  }

  let remaining = UPLINE_PERCENTAGE;
  for (let k = 0; k < n; k++) {
    const isLast = k === n - 1;
    if (isLast) {
      // Last level gets whatever is left
      percentages.push(remaining);
    } else {
      const share = remaining / 2;
      percentages.push(share);
      remaining -= share;
    }
  }

  return percentages;
}

/** Localized rates for public referral copy. */
export function getReferralRateParams(
  locale: CountryLanguage,
): Record<string, string> {
  const format = new Intl.NumberFormat(toIntlLocale(locale), {
    style: "percent",
    maximumFractionDigits: 3,
  });
  const percentages = computeLevelPercentages();
  return {
    directPct: format.format(REFERRAL_CONFIG.DIRECT_PERCENTAGE),
    skillBonusPct: format.format(percentages[1] ?? 0),
    uplinePct: format.format(REFERRAL_CONFIG.UPLINE_PERCENTAGE),
    totalPct: format.format(
      REFERRAL_CONFIG.DIRECT_PERCENTAGE + REFERRAL_CONFIG.UPLINE_PERCENTAGE,
    ),
    level2Pct: format.format(percentages[1] ?? 0),
    level3Pct: format.format(percentages[2] ?? 0),
    level4Pct: format.format(percentages[3] ?? 0),
    level5Pct: format.format(percentages[4] ?? 0),
  };
}

/**
 * Idempotency key of the one-time referral-code bonus a referred user gets on
 * their first paid plan. One per user, ever.
 */
export function referralSubscriptionBonusKey(userId: string): string {
  return `referral-subscription-bonus:${userId}`;
}
