import { describe, expect, it } from "bun:test";

import { PaymentProvider } from "@/payment/enum";

import { SubscriptionStatus } from "./enum";
import { pastDuePlanEnded, withEndedGrace } from "./past-due-ended";
import { isSwitchableSubscription } from "./provider-switch/repository";

const DAY = 86_400_000;
const at = (days: number): Date => new Date(Date.now() + days * DAY);
const plan = {
  provider: PaymentProvider.STRIPE,
  providerSubscriptionId: "sub_old",
  status: SubscriptionStatus.PAST_DUE,
  currentPeriodEnd: at(-5),
  gracePeriodEndsAt: at(2),
  endedAt: null,
};

describe("past-due plans after their grace period", () => {
  it("stays past due and movable while the grace period runs", () => {
    expect(withEndedGrace(plan)).toBe(plan);
    expect(isSwitchableSubscription(plan)).toBe(true);
  });

  it("is ended for its owner before a credit read writes it", () => {
    const over = { ...plan, gracePeriodEndsAt: at(-1) };
    expect(withEndedGrace(over)).toMatchObject({
      status: SubscriptionStatus.CANCELED,
      endedAt: over.gracePeriodEndsAt,
    });
    expect(isSwitchableSubscription(over)).toBe(false);
  });

  it("gives a renewal without a stored date the same seven days", () => {
    const undated = { ...plan, gracePeriodEndsAt: null };
    expect(pastDuePlanEnded(undated)).toBe(false);
    expect(pastDuePlanEnded({ ...undated, currentPeriodEnd: at(-8) })).toBe(
      true,
    );
  });

  it("leaves running plans alone", () => {
    expect(
      pastDuePlanEnded({ ...plan, status: SubscriptionStatus.ACTIVE }),
    ).toBe(false);
  });
});
