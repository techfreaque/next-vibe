/**
 * Checkout health detection: started-but-unpaid and 24 h payment silence.
 */

import { describe, expect, it } from "bun:test";

import { AlertSeverity, FinanceAlertType } from "@/finance/enum";

import {
  CHECKOUT_STALL_DEDUP_KEY,
  detectCheckoutStall,
  hoursSince,
} from "./logic";

const now = new Date("2026-12-04T13:00:00.000Z");
const hoursAgo = (h: number): Date => new Date(now.getTime() - h * 3_600_000);

describe("detectCheckoutStall", () => {
  it("is critical when 5 checkouts start in 12 h and none is paid", () => {
    const alert = detectCheckoutStall({
      now,
      checkoutsStarted: 7,
      buyersStarted: 7,
      bankDeclineCodes: [],
      checkoutsPaid: 0,
      lastPaidAt: hoursAgo(14.5),
    });
    expect(alert).toMatchObject({
      type: FinanceAlertType.CHECKOUT_STALL,
      severity: AlertSeverity.CRITICAL,
      dedupKey: CHECKOUT_STALL_DEDUP_KEY,
      metadata: { rule: "started-none-paid", checkoutsStarted: 7 },
    });
    expect(alert?.message).toContain("7 checkouts from 7 buyers started");
    expect(alert?.message).toContain("14.5 h ago");
  });

  it("counts buyers, not attempts: one buyer retrying stays quiet", () => {
    expect(
      detectCheckoutStall({
        now,
        checkoutsStarted: 7,
        buyersStarted: 2,
        checkoutsPaid: 0,
        bankDeclineCodes: [],
        lastPaidAt: hoursAgo(13),
      }),
    ).toBeNull();
  });

  it("only warns when the banks answered: declines prove the checkout works", () => {
    // 2026-12-06 09:43-21:43 UTC: 10 checkouts, 6 buyers, 3 bank declines.
    const alert = detectCheckoutStall({
      now,
      checkoutsStarted: 10,
      buyersStarted: 6,
      checkoutsPaid: 0,
      bankDeclineCodes: [
        "suspected_fraud",
        "three_d_secure_timeout",
        "restricted_card",
      ],
      lastPaidAt: hoursAgo(12.3),
    });
    expect(alert).toMatchObject({
      severity: AlertSeverity.WARNING,
      metadata: {
        rule: "started-none-paid-bank-declines",
        bankDeclines: 3,
        buyersStarted: 6,
      },
    });
    expect(alert?.message).toContain(
      "restricted_card, suspected_fraud, three_d_secure_timeout",
    );
  });

  it("stays quiet below 5 unpaid checkouts while a payment is recent", () => {
    expect(
      detectCheckoutStall({
        now,
        checkoutsStarted: 4,
        buyersStarted: 4,
        bankDeclineCodes: [],
        checkoutsPaid: 0,
        lastPaidAt: hoursAgo(13),
      }),
    ).toBeNull();
  });

  it("stays quiet when one checkout in the window got paid", () => {
    expect(
      detectCheckoutStall({
        now,
        checkoutsStarted: 30,
        buyersStarted: 30,
        bankDeclineCodes: [],
        checkoutsPaid: 1,
        lastPaidAt: hoursAgo(2),
      }),
    ).toBeNull();
  });

  it("warns when no checkout was paid for 24 h, even with few checkouts", () => {
    const alert = detectCheckoutStall({
      now,
      checkoutsStarted: 1,
      buyersStarted: 1,
      bankDeclineCodes: [],
      checkoutsPaid: 0,
      lastPaidAt: hoursAgo(24),
    });
    expect(alert).toMatchObject({
      severity: AlertSeverity.WARNING,
      dedupKey: CHECKOUT_STALL_DEDUP_KEY,
      metadata: { rule: "no-payment-24h", hoursSinceLastPaid: 24 },
    });
  });

  it("never alerts on an instance that never sold and has no checkouts", () => {
    expect(
      detectCheckoutStall({
        now,
        checkoutsStarted: 0,
        buyersStarted: 0,
        bankDeclineCodes: [],
        checkoutsPaid: 0,
        lastPaidAt: null,
      }),
    ).toBeNull();
  });

  it("rounds hours since the last payment to one decimal", () => {
    expect(hoursSince(hoursAgo(1.26), now)).toBe(1.3);
    expect(hoursSince(null, now)).toBeNull();
  });
});
