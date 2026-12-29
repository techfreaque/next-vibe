import { describe, expect, it } from "bun:test";

import { PaymentProvider } from "@/payment/enum";

import {
  BillingInterval,
  NON_CHURN_CANCELLATION_TRIGGERS,
  SubscriptionStatus,
} from "./enum";
import { canKeepPlan } from "./keep-plan";

const NOW = Date.parse("2027-01-10T00:00:00Z");
const canceled: Parameters<typeof canKeepPlan>[0] = {
  provider: PaymentProvider.WHOP,
  providerSubscriptionId: "mem_1",
  interval: BillingInterval.MONTHLY,
  status: SubscriptionStatus.ACTIVE,
  cancelAtPeriodEnd: true,
  currentPeriodEnd: new Date("2027-01-20T00:00:00Z"),
  cancellationTrigger: null,
};

describe("canKeepPlan", () => {
  it("offers to keep a canceled plan that still runs", () => {
    expect(canKeepPlan(canceled, NOW)).toBe(true);
  });

  it("does not once it ended, renews anyway or is paid elsewhere", () => {
    const after = Date.parse("2027-01-21T00:00:00Z");
    expect(canKeepPlan(canceled, after)).toBe(false);
    expect(canKeepPlan({ ...canceled, cancelAtPeriodEnd: false }, NOW)).toBe(
      false,
    );
    expect(
      canKeepPlan({ ...canceled, provider: PaymentProvider.NOWPAYMENTS }, NOW),
    ).toBe(false);
  });

  it("does not after a dispute or a protective refund", () => {
    for (const cancellationTrigger of NON_CHURN_CANCELLATION_TRIGGERS) {
      expect(canKeepPlan({ ...canceled, cancellationTrigger }, NOW)).toBe(
        false,
      );
    }
  });
});
