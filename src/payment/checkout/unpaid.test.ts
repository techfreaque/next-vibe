/**
 * Retry-screen inputs: which checkout rows count as "didn't go through" and
 * how decline codes map to the reason the buyer reads.
 */

import { describe, expect, it } from "vitest";

import { BillingInterval, SubscriptionPlan } from "../../subscription/enum";
import { PaymentProvider, PaymentStatus } from "../enum";
import { declineReason } from "./decline-reason";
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

describe("declineReason", () => {
  it("groups provider codes into what the buyer can act on", () => {
    expect(declineReason("insufficient_funds")).toBe("funds");
    expect(declineReason("bank_declined")).toBe("bankDeclined");
    expect(declineReason("do_not_honor")).toBe("bankDeclined");
    expect(declineReason("transaction_not_permitted")).toBe("notAllowed");
    expect(declineReason("suspected_fraud")).toBe("security");
    expect(declineReason("invalid_cvc")).toBe("cardDetails");
    expect(declineReason("INSUFFICIENT_FUNDS")).toBe("funds");
    expect(declineReason("something_new")).toBe("other");
    expect(declineReason(undefined)).toBe("other");
  });
});
