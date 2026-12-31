/**
 * Retry-screen inputs: which checkout rows count as "didn't go through" and
 * how decline codes map to the reason the buyer reads.
 */

import { describe, expect, it } from "vitest";

import { BillingInterval, SubscriptionPlan } from "../../subscription/enum";
import { PaymentProvider, PaymentStatus, type PaymentStatusValue } from "../enum";
import { declineReason } from "./decline-reason";
import {
  HIGH_RISK_PRE_PAYMENT_FAILURE_CODE,
  RISK_HOLD_METADATA_KEY,
  RISK_HOLD_PAYMENT_ID_KEY,
  RISK_HOLD_VOID_FAILURE_CODE,
  RiskHoldState,
} from "./risk-hold";
import { toUnpaidCheckout, UNPAID_CHECKOUT_WINDOW_MS } from "./unpaid";

const now = new Date("2026-11-29T20:00:00Z");
const minutesAgo = (minutes: number): Date =>
  new Date(now.getTime() - minutes * 60_000);

const planMetadata = {
  type: "subscription",
  planId: SubscriptionPlan.SUBSCRIPTION,
  billingInterval: BillingInterval.MONTHLY,
};

describe("toUnpaidCheckout", () => {
  it("returns a declined plan checkout with its reason code", () => {
    expect(
      toUnpaidCheckout(
        {
          status: PaymentStatus.FAILED,
          provider: PaymentProvider.WHOP,
          metadata: planMetadata,
          failureCode: "insufficient_funds",
          createdAt: minutesAgo(5),
        },
        now,
      ),
    ).toEqual({
      status: "failed",
      kind: "subscription",
      provider: PaymentProvider.WHOP,
      planId: SubscriptionPlan.SUBSCRIPTION,
      billingInterval: BillingInterval.MONTHLY,
      quantity: undefined,
      failureCode: "insufficient_funds",
      createdAt: minutesAgo(5).toISOString(),
    });
  });

  it("keeps a Whop subscription paid once after the bank check expired", () => {
    expect(
      toUnpaidCheckout(
        {
          status: PaymentStatus.FAILED,
          provider: PaymentProvider.WHOP,
          metadata: { ...planMetadata, payOnce: "true" },
          failureCode: "three_d_secure_timeout",
          createdAt: minutesAgo(5),
        },
        now,
      ),
    ).toMatchObject({
      kind: "subscription",
      planId: SubscriptionPlan.SUBSCRIPTION,
      billingInterval: BillingInterval.MONTHLY,
      payOnce: true,
    });
  });

  it("returns a pending pack checkout once the grace minute passed", () => {
    const row = {
      status: PaymentStatus.PENDING,
      provider: PaymentProvider.WHOP,
      metadata: { type: "credit_pack", quantity: "3" },
      failureCode: null,
      createdAt: minutesAgo(10),
    };
    expect(toUnpaidCheckout(row, now)).toMatchObject({
      status: "pending",
      kind: "credits",
      quantity: 3,
    });
    // Still on the provider page: no retry screen yet.
    expect(
      toUnpaidCheckout({ ...row, createdAt: new Date(now.getTime() - 20_000) }, now),
    ).toBeNull();
  });

  it("keeps the retry screen for a crypto payment that ran out unpaid", () => {
    const row = {
      status: PaymentStatus.EXPIRED,
      provider: PaymentProvider.NOWPAYMENTS,
      metadata: {
        ...planMetadata,
        nowpayments: { payments: { "1": { status: "expired", actuallyPaid: "0" } } },
      },
      failureCode: null,
      createdAt: minutesAgo(30),
    };
    expect(toUnpaidCheckout(row, now)).toMatchObject({ status: "pending" });
    expect(
      toUnpaidCheckout(
        {
          ...row,
          metadata: { ...row.metadata, nowpaymentsCancelledAt: now.toISOString() },
        },
        now,
      ),
    ).toBeNull();
  });

  it("ignores paid, expired, old and foreign checkouts", () => {
    const base = {
      provider: PaymentProvider.WHOP,
      metadata: planMetadata,
      failureCode: null,
      createdAt: minutesAgo(10),
    };
    expect(
      toUnpaidCheckout({ ...base, status: PaymentStatus.SUCCEEDED }, now),
    ).toBeNull();
    expect(
      toUnpaidCheckout({ ...base, status: PaymentStatus.EXPIRED }, now),
    ).toBeNull();
    expect(
      toUnpaidCheckout(
        {
          ...base,
          status: PaymentStatus.FAILED,
          createdAt: new Date(now.getTime() - UNPAID_CHECKOUT_WINDOW_MS - 1),
        },
        now,
      ),
    ).toBeNull();
    expect(
      toUnpaidCheckout(
        { ...base, status: PaymentStatus.FAILED, metadata: { type: "erp_invoice" } },
        now,
      ),
    ).toBeNull();
    expect(toUnpaidCheckout(undefined, now)).toBeNull();
  });
});

describe("toUnpaidCheckout risk hold", () => {
  const held = (
    riskHold: string,
    status: typeof PaymentStatusValue,
    failureCode: string | null,
  ) => ({
    status,
    provider: PaymentProvider.WHOP,
    metadata: {
      ...planMetadata,
      [RISK_HOLD_METADATA_KEY]: riskHold,
      [RISK_HOLD_PAYMENT_ID_KEY]: "pay_held1",
    },
    failureCode,
    // Inside the pending grace minute: a hold still shows at once.
    createdAt: new Date(now.getTime() - 5_000),
  });

  it("reports a held or captured-but-unsettled payment as confirming", () => {
    for (const state of [RiskHoldState.HELD, RiskHoldState.CAPTURED]) {
      for (const status of [PaymentStatus.PENDING, PaymentStatus.PROCESSING]) {
        expect(toUnpaidCheckout(held(state, status, null), now)).toMatchObject({
          status: "confirming",
          kind: "subscription",
          paymentId: "pay_held1",
        });
      }
    }
  });

  it("lets a captured payment settle and a voided one fail calmly", () => {
    expect(
      toUnpaidCheckout(
        held(RiskHoldState.CAPTURED, PaymentStatus.SUCCEEDED, null),
        now,
      ),
    ).toBeNull();
    const voided = toUnpaidCheckout(
      held(RiskHoldState.VOIDED, PaymentStatus.FAILED, RISK_HOLD_VOID_FAILURE_CODE),
      now,
    );
    expect(voided).toMatchObject({
      status: "failed",
      failureCode: RISK_HOLD_VOID_FAILURE_CODE,
    });
    expect(declineReason(voided?.failureCode)).toBe("reviewVoided");
  });

  it("ignores a malformed hold marker", () => {
    expect(
      toUnpaidCheckout(
        {
          ...held(RiskHoldState.HELD, PaymentStatus.PENDING, null),
          metadata: { ...planMetadata, [RISK_HOLD_METADATA_KEY]: 42 },
        },
        now,
      ),
    ).toBeNull();
  });
});

describe("declineReason", () => {
  it("groups provider codes into what the buyer can act on", () => {
    expect(declineReason("insufficient_funds")).toBe("funds");
    expect(declineReason("bank_declined")).toBe("bankDeclined");
    expect(declineReason("do_not_honor")).toBe("bankDeclined");
    expect(declineReason("transaction_not_permitted")).toBe("notAllowed");
    expect(declineReason("suspected_fraud")).toBe("security");
    expect(declineReason("three_d_secure_failed")).toBe("verificationFailed");
    expect(declineReason("three_d_secure_timeout")).toBe("verificationExpired");
    expect(declineReason(HIGH_RISK_PRE_PAYMENT_FAILURE_CODE)).toBe("reviewVoided");
    expect(declineReason("invalid_cvc")).toBe("cardDetails");
    expect(declineReason("INSUFFICIENT_FUNDS")).toBe("funds");
    expect(declineReason("something_new")).toBe("other");
    expect(declineReason(undefined)).toBe("other");
  });
});
