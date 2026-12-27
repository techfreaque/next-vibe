import { describe, expect, it } from "bun:test";

import { AlertSeverity, FinanceAlertType } from "@/finance/enum";

import { PaymentProvider } from "../enum";
import {
  CHECKOUT_STALL_DEDUP_KEY,
  detectCheckoutStall,
  hoursSince,
  type CheckoutHealthSnapshot,
  zeroPaymentProbability,
} from "./logic";

const now = new Date("2026-12-27T18:25:00.000Z");
const hoursAgo = (hours: number): Date =>
  new Date(now.getTime() - hours * 3_600_000);
const snapshot: CheckoutHealthSnapshot = {
  provider: PaymentProvider.WHOP,
  now,
  checkoutsStarted: 12,
  buyersStarted: 10,
  baselineBuyers: 100,
  baselinePaidBuyers: 45,
  bankDeclineCodes: [],
  lastPaidAt: hoursAgo(3.7),
};

describe("detectCheckoutStall", () => {
  it("alerts when zero payments is unusual at the provider's baseline rate", () => {
    expect(detectCheckoutStall(snapshot)).toMatchObject({
      type: FinanceAlertType.CHECKOUT_STALL,
      subject: PaymentProvider.WHOP,
      severity: AlertSeverity.CRITICAL,
      dedupKey: `${CHECKOUT_STALL_DEDUP_KEY}:${PaymentProvider.WHOP}`,
      metadata: {
        checkoutsStarted: 12,
        buyersStarted: 10,
        baselinePaidBuyers: 45,
        hoursSinceLastPaid: 3.7,
      },
    });
  });

  it("stays quiet during low traffic regardless of the last payment's age", () => {
    for (const buyersStarted of [0, 1, 4]) {
      expect(
        detectCheckoutStall({ ...snapshot, buyersStarted, lastPaidAt: hoursAgo(72) }),
      ).toBeNull();
    }
  });

  it("requires a historical sample and tolerates a normally low conversion rate", () => {
    expect(
      detectCheckoutStall({ ...snapshot, baselineBuyers: 22, baselinePaidBuyers: 5 }),
    ).toBeNull();
    expect(
      detectCheckoutStall({ ...snapshot, baselinePaidBuyers: 15 }),
    ).toBeNull();
  });

  it("includes known bank declines in an abnormal streak", () => {
    expect(
      detectCheckoutStall({ ...snapshot, bankDeclineCodes: ["insufficient_funds"] }),
    ).toMatchObject({
      severity: AlertSeverity.WARNING,
      metadata: { bankDeclines: 1, bankDeclineCodes: "insufficient_funds" },
    });
  });
});

describe("zeroPaymentProbability", () => {
  it("accounts for baseline uncertainty when estimating a run of non-payers", () => {
    expect(zeroPaymentProbability(2, 8, 3)).toBeCloseTo((6 / 10) * (7 / 11));
  });
});

describe("hoursSince", () => {
  it("rounds hours since the last payment to one decimal", () => {
    expect(hoursSince(hoursAgo(1.26), now)).toBe(1.3);
    expect(hoursSince(null, now)).toBeNull();
  });
});
