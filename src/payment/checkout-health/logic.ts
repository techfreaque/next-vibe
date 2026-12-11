/**
 * Checkout health - pure detection.
 * Checkouts that open but never get paid are the first sign of a broken card
 * provider (12-03/04: 0 of 7 Whop checkouts paid for 14 h, nobody noticed).
 * Renewals are left out: a renewal still arriving says nothing about new
 * buyers getting through checkout.
 */

import { AlertSeverity, FinanceAlertType } from "@/finance/enum";
import type { AlertCandidate } from "@/finance/logic";

export const CHECKOUT_HEALTH = {
  /** Window for the "checkouts start, none succeed" rule. */
  windowHours: 12,
  /** Checkouts in the window before "none succeeded" means something. */
  minCheckouts: 5,
  /** No paid checkout for this long is an alert on its own. */
  silenceHours: 24,
} as const;

/** One dedup key for both rules: at most one mail per dedup window (12 h). */
export const CHECKOUT_STALL_DEDUP_KEY = `${FinanceAlertType.CHECKOUT_STALL}:payments`;

const HOUR_MS = 60 * 60 * 1000;

export interface CheckoutHealthSnapshot {
  now: Date;
  /** Checkouts opened in the last `windowHours` (renewals excluded). */
  checkoutsStarted: number;
  /** Distinct buyers behind `checkoutsStarted` (one buyer retrying counts once). */
  buyersStarted: number;
  /** Checkouts that succeeded in the last `windowHours`. */
  checkoutsPaid: number;
  /**
   * Decline codes of checkouts the card provider sent to the bank in the
   * window (insufficient_funds, three_d_secure_timeout, ...). A bank answer
   * proves the provider's checkout and webhooks work.
   */
  bankDeclineCodes: readonly string[];
  /** Last time any checkout succeeded; null on an instance that never sold. */
  lastPaidAt: Date | null;
}

export function hoursSince(at: Date | null, now: Date): number | null {
  return at === null
    ? null
    : Math.round(((now.getTime() - at.getTime()) / HOUR_MS) * 10) / 10;
}

export function detectCheckoutStall(
  snapshot: CheckoutHealthSnapshot,
): AlertCandidate | null {
  const {
    now,
    checkoutsStarted,
    buyersStarted,
    checkoutsPaid,
    bankDeclineCodes,
    lastPaidAt,
  } = snapshot;
  const { windowHours, minCheckouts, silenceHours } = CHECKOUT_HEALTH;
  const silent = hoursSince(lastPaidAt, now);
  const declineCodes = [...new Set(bankDeclineCodes)].toSorted().join(", ");
  const metadata = {
    windowHours,
    checkoutsStarted,
    buyersStarted,
    checkoutsPaid,
    bankDeclines: bankDeclineCodes.length,
    bankDeclineCodes: declineCodes,
    lastPaidAt: lastPaidAt?.toISOString() ?? null,
    hoursSinceLastPaid: silent,
  };
  const lastPaid =
    lastPaidAt === null
      ? "No checkout was ever paid."
      : `Last paid checkout: ${lastPaidAt.toISOString()} (${String(silent)} h ago).`;

  // 12-06: 10 checkouts from 6 buyers, none paid: 3 bank declines, 7 left
  // open (one buyer three times). Count buyers, not attempts, and name what
  // the banks answered: a declined card is the buyer's bank, not a broken
  // checkout.
  if (checkoutsPaid === 0 && buyersStarted >= minCheckouts) {
    const declined = bankDeclineCodes.length;
    const started = `${String(checkoutsStarted)} checkouts from ${String(buyersStarted)} buyers started in the last ${String(windowHours)} h and none was paid.`;
    if (declined > 0) {
      return {
        type: FinanceAlertType.CHECKOUT_STALL,
        severity: AlertSeverity.WARNING,
        subject: "payments",
        dedupKey: CHECKOUT_STALL_DEDUP_KEY,
        message: `${started} ${String(declined)} reached the bank and were declined (${declineCodes}), so the card provider checkout works; the rest were left open. ${lastPaid} Check whether the open ones share a country, device or plan.`,
        metadata: { ...metadata, rule: "started-none-paid-bank-declines" },
      };
    }
    return {
      type: FinanceAlertType.CHECKOUT_STALL,
      severity: AlertSeverity.CRITICAL,
      subject: "payments",
      dedupKey: CHECKOUT_STALL_DEDUP_KEY,
      message: `${started} No checkout reached a bank decision. ${lastPaid} Check the card provider checkout and webhooks now (payment_transactions statuses, failure_code).`,
      metadata: { ...metadata, rule: "started-none-paid" },
    };
  }
  if (silent !== null && silent >= silenceHours) {
    return {
      type: FinanceAlertType.CHECKOUT_STALL,
      severity: AlertSeverity.WARNING,
      subject: "payments",
      dedupKey: CHECKOUT_STALL_DEDUP_KEY,
      message: `No checkout was paid in the last ${String(silenceHours)} h. ${lastPaid} ${String(checkoutsStarted)} checkouts started in the last ${String(windowHours)} h. Check the card provider checkout and webhooks.`,
      metadata: { ...metadata, rule: "no-payment-24h" },
    };
  }
  return null;
}
