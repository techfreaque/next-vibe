import { describe, expect, it } from "bun:test";

import { PaymentProvider } from "@/payment/enum";
import { ProductIds } from "@/products/repository-client";

import { SubscriptionStatus } from "./enum";
import {
  canPayOneTimePlanAgain,
  isOneTimePlan,
  isUpiCountry,
  ONE_TIME_INTERVAL,
  oneTimePeriod,
  oneTimePlanEnded,
} from "./one-time-plan";

const DAY = 86_400_000;
const at = (days: number): Date => new Date(Date.now() + days * DAY);
const plan = {
  provider: PaymentProvider.WHOP,
  status: SubscriptionStatus.ACTIVE,
  interval: ONE_TIME_INTERVAL,
  productId: ProductIds.SUBSCRIPTION_PLUS,
  providerSubscriptionId: "mem_first",
  currentPeriodStart: at(-27),
  currentPeriodEnd: at(3),
};
const purchase = {
  membershipId: "mem_second",
  productId: ProductIds.SUBSCRIPTION_PLUS,
  start: at(0),
  end: at(30),
};

describe("plans paid once", () => {
  it("offers UPI in India only", () => {
    expect(isUpiCountry("IN")).toBe(true);
    expect(isUpiCountry("AT")).toBe(false);
    expect(isUpiCountry(null)).toBe(false);
  });

  it("leaves card subscriptions alone", () => {
    const card = { ...plan, interval: "month", currentPeriodEnd: at(-1) };
    expect(isOneTimePlan(card)).toBe(false);
    expect(oneTimePlanEnded(card)).toBe(false);
    expect(canPayOneTimePlanAgain({ ...card, currentPeriodEnd: at(3) })).toBe(
      false,
    );
  });

  it("can be paid again in the last week, not before", () => {
    expect(canPayOneTimePlanAgain(plan)).toBe(true);
    expect(canPayOneTimePlanAgain({ ...plan, currentPeriodEnd: at(20) })).toBe(
      false,
    );
    expect(oneTimePlanEnded({ ...plan, currentPeriodEnd: at(-1) })).toBe(true);
  });

  it("adds the new days to the end of the same plan", () => {
    const period = oneTimePeriod(purchase, plan);
    expect(period.rowStart).toEqual(plan.currentPeriodStart);
    expect(period.paidFrom).toEqual(plan.currentPeriodEnd);
    expect(period.end.getTime()).toBe(
      plan.currentPeriodEnd.getTime() + 30 * DAY,
    );
  });

  it("starts today when the old plan is over or was another tier", () => {
    for (const row of [
      undefined,
      { ...plan, currentPeriodEnd: at(-1) },
      { ...plan, productId: ProductIds.SUBSCRIPTION },
    ]) {
      expect(oneTimePeriod(purchase, row)).toEqual({
        rowStart: purchase.start,
        paidFrom: purchase.start,
        end: purchase.end,
      });
    }
  });
});
