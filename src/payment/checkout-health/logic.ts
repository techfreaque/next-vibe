/**
 * Compare unpaid checkout streaks with historical conversion for the same
 * provider and UTC hours. Each buyer contributes once per comparison window.
 */
import { AlertSeverity, FinanceAlertType } from "@/finance/enum";
import type { AlertCandidate } from "@/finance/logic";

import type { PaymentProviderValue } from "../enum";

export const CHECKOUT_HEALTH = {
  windowHours: 12,
  maturityMinutes: 45,
  baselineDays: 28,
  minBaselineBuyers: 30,
  minBuyers: 5,
  maxZeroProbability: 0.01,
} as const;

export const CHECKOUT_STALL_DEDUP_KEY = `${FinanceAlertType.CHECKOUT_STALL}:payments`;

const HOUR_MS = 60 * 60 * 1000;

export interface CheckoutHealthSnapshot {
  provider: typeof PaymentProviderValue;
  now: Date;
  checkoutsStarted: number;
  buyersStarted: number;
  baselineBuyers: number;
  baselinePaidBuyers: number;
  bankDeclineCodes: readonly string[];
  lastPaidAt: Date | null;
}

export function hoursSince(at: Date | null, now: Date): number | null {
  return at === null
    ? null
    : Math.round(((now.getTime() - at.getTime()) / HOUR_MS) * 10) / 10;
}

/** Posterior predictive P(zero sales) with a uniform prior on conversion. */
export function zeroPaymentProbability(
  buyers: number,
  baselineBuyers: number,
  baselinePaidBuyers: number,
): number {
  let probability = 1;
  for (let index = 0; index < buyers; index++) {
    probability *=
      (baselineBuyers - baselinePaidBuyers + 1 + index) /
      (baselineBuyers + 2 + index);
  }
  return probability;
}

export function detectCheckoutStall(
  snapshot: CheckoutHealthSnapshot,
): AlertCandidate | null {
  const {
    provider,
    now,
    checkoutsStarted,
    buyersStarted,
    baselineBuyers,
    baselinePaidBuyers,
    bankDeclineCodes,
    lastPaidAt,
  } = snapshot;
  const { windowHours, minBuyers, minBaselineBuyers, maxZeroProbability } =
    CHECKOUT_HEALTH;
  if (buyersStarted < minBuyers || baselineBuyers < minBaselineBuyers) {
    return null;
  }
  const zeroProbability = zeroPaymentProbability(
    buyersStarted,
    baselineBuyers,
    baselinePaidBuyers,
  );
  if (zeroProbability > maxZeroProbability) {
    return null;
  }

  const declineCodes = [...new Set(bankDeclineCodes)].toSorted().join(", ");
  const bankDeclines = bankDeclineCodes.length;
  const lastPaid = lastPaidAt?.toISOString() ?? null;
  return {
    type: FinanceAlertType.CHECKOUT_STALL,
    severity: bankDeclines > 0 ? AlertSeverity.WARNING : AlertSeverity.CRITICAL,
    subject: provider,
    dedupKey: `${CHECKOUT_STALL_DEDUP_KEY}:${provider}`,
    message: `${String(buyersStarted)} buyers opened ${String(checkoutsStarted)} checkouts since the last payment. In the same hours historically, ${String(baselinePaidBuyers)} of ${String(baselineBuyers)} buyers paid. ${String(bankDeclines)} card attempts were declined.`,
    metadata: {
      provider,
      rule:
        bankDeclines > 0
          ? "started-none-paid-bank-declines"
          : "started-none-paid",
      windowHours,
      checkoutsStarted,
      buyersStarted,
      checkoutsPaid: 0,
      baselineBuyers,
      baselinePaidBuyers,
      baselineConversion: baselinePaidBuyers / baselineBuyers,
      zeroProbability,
      bankDeclines,
      bankDeclineCodes: declineCodes,
      lastPaidAt: lastPaid,
      hoursSinceLastPaid: hoursSince(lastPaidAt, now),
    },
  };
}
