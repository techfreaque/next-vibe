import { describe, expect, it } from "vitest";

import { PaymentProvider } from "@/payment/enum";

import { CancellationTrigger, SubscriptionPlan } from "./enum";
import {
  type PaidTerm,
  RecurringRevenue,
  recurringTotal,
  renewalLate,
} from "./recurring-revenue";

const day = (date: number): number => Date.UTC(2026, 11, date);
const at = (date: number): Date => new Date(day(date));

function term(subscriptionId: string, start: number, end: number, fields: Partial<PaidTerm> = {}): PaidTerm {
  return {
    id: `${subscriptionId}-${start}`, subscriptionId, start: day(start), end: day(end),
    coverageEnd: day(end), autoRenews: true, provider: PaymentProvider.WHOP, plan: SubscriptionPlan.SUBSCRIPTION,
    currency: "USD", cents: 800, localMonthly: 8, loss: "left", reason: "expired",
    cancellations: [], ...fields,
  };
}

const canceled = (date: number, until: number | null = null): Pick<PaidTerm, "cancellations"> => ({
  cancellations: [{ at: day(date), until: until === null ? null : day(until), reason: CancellationTrigger.CUSTOMER_REQUEST }],
});

describe("paid plan movements", () => {
  it("balances cents and subscriptions for short lives, failure, fraud, price changes, a provider move and a reactivation", () => {
    const data = new RecurringRevenue([
      term("moves", -5, 6, { provider: PaymentProvider.STRIPE }),
      term("moves", 6, 50),
      term("leaves", 3, 10),
      term("failed", -6, 11, { loss: "paymentFailed" }),
      term("protected", 4, 12, { loss: "protective", reason: CancellationTrigger.ISSUER_ALERT_REFUND }),
      term("instant", 13, 13, { loss: "protective" }),
      term("upgrade", -12, 12),
      term("upgrade", 12, 49, { cents: 2000, plan: SubscriptionPlan.PLUS }),
      term("downgrade", -11, 12, { cents: 2000, plan: SubscriptionPlan.PLUS }),
      term("downgrade", 12, 49),
      term("reactivated", -9, 6),
      term("reactivated", 12, 40),
      term("scheduled", -5, 26, canceled(12)),
      term("already-left-and-scheduled", -4, 3),
      term("already-left-and-scheduled", 9, 28, canceled(13)),
    ]);
    const start = at(1);
    const end = at(20);
    const opening = data.snapshot(start);
    const closing = data.snapshot(end);
    const moves = data.window(start, end);
    const count = (kind: (typeof moves)[number]["kind"]): number => moves.filter((event) => event.kind === kind).length;
    expect(count("new")).toBe(3);
    expect(count("reactivated")).toBe(2);
    expect(count("moved")).toBe(1);
    expect(count("expansion")).toBe(1);
    expect(count("contraction")).toBe(1);
    expect(count("paymentFailed")).toBe(1);
    expect(count("protective")).toBe(2);
    expect(closing.length).toBe(opening.length + count("new") + count("reactivated")
      - count("left") - count("paymentFailed") - count("protective"));
    expect(recurringTotal(closing)).toBe(recurringTotal(opening) + moves.reduce((total, event) =>
      total + event.cents * (["left", "paymentFailed", "protective", "contraction"].includes(event.kind) ? -1 : 1), 0));
    expect(data.running(end).ending).toHaveLength(2);
    expect(data.running(at(11)).ending).toHaveLength(0);
    expect(data.churn(start, end)).toEqual({ base: 8, left: 5 });
  });

  it("keeps the previous amount at the exact transition boundary and reports both sides of a provider filter", () => {
    const terms = [term("move", 1, 6, { provider: PaymentProvider.STRIPE }), term("move", 6, 28)];
    const all = new RecurringRevenue(terms);
    expect(all.snapshot(at(6)).map(({ provider }) => provider)).toEqual([PaymentProvider.STRIPE]);
    expect(all.snapshot(at(7)).map(({ provider }) => provider)).toEqual([PaymentProvider.WHOP]);
    expect(all.window(at(6), at(8)).map(({ kind }) => kind)).toEqual(["moved"]);
    const stripe = new RecurringRevenue(terms, { provider: PaymentProvider.STRIPE });
    expect(stripe.window(at(6), at(8)).map(({ kind }) => kind)).toEqual(["transferOut"]);
  });

  it("counts a plan from its start to the day it was canceled, and again from the day that was taken back", () => {
    const data = new RecurringRevenue([term("kept", 1, 31, canceled(5, 9)), term("gone", 1, 31, canceled(10))]);
    const counted = (date: number): string[] => data.snapshot(at(date)).map(({ subscriptionId }) => subscriptionId);
    expect([4, 7, 10, 12, 30].map(counted)).toEqual([["kept", "gone"], ["gone"], ["kept", "gone"], ["kept"], ["kept"]]);
    expect(data.running(at(12)).ending.map(({ subscriptionId }) => subscriptionId)).toEqual(["gone"]);
    expect(data.window(at(2), at(40)).map(({ kind, at: when, reason }) => [kind, when, reason])).toEqual([
      ["left", day(5), CancellationTrigger.CUSTOMER_REQUEST],
      ["reactivated", day(9), "expired"],
      ["left", day(31), "expired"],
      ["left", day(10), CancellationTrigger.CUSTOMER_REQUEST],
    ]);
  });

  it("shows plans paid once apart, because nothing charges them again", () => {
    const data = new RecurringRevenue([term("crypto", 1, 31, { provider: PaymentProvider.NOWPAYMENTS, autoRenews: false })]);
    expect(data.running(at(10))).toMatchObject({ renewing: [], ending: [], paidOnce: [{ subscriptionId: "crypto" }] });
    expect(data.movements).toEqual([]);
  });

  it("keeps a plan during the grace period and marks its payment as late", () => {
    const late = term("late", 1, 18, { coverageEnd: day(11), loss: "paymentFailed" });
    const data = new RecurringRevenue([late]);
    expect(data.snapshot(at(15))).toEqual([late]);
    expect([renewalLate(late, at(10)), renewalLate(late, at(15))]).toEqual([false, true]);
    expect(data.window(at(2), at(30)).map(({ kind, at: when }) => [kind, when])).toEqual([["paymentFailed", day(18)]]);
  });

  it("waits for the first 30 days before reporting retention and counts first renewals due", () => {
    const data = new RecurringRevenue([
      term("renewed", -30, 0), term("renewed", 0, 31), term("declined", -30, 7, { coverageEnd: day(0), loss: "paymentFailed" }),
      term("lost", -31, -10),
      term("waiting", -5, 25, canceled(2)),
      term("annual", 1, 366), 
      term("crypto", 1, 28, { provider: PaymentProvider.NOWPAYMENTS, autoRenews: false }),
    ]);
    const result = data.retention(at(20));
    expect(result.renewals).toEqual([{ days: 7, due: 1, scheduled: 1 }, { days: 30, due: 1, scheduled: 1 }]);
    expect(result.cohorts.some((cohort) => cohort.retained === null)).toBe(true);
    expect(result.cohorts.some((cohort) => cohort.retained === 1 && cohort.joined === 3)).toBe(true);
  });
});
