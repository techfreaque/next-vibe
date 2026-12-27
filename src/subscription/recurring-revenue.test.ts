import { describe, expect, it } from "vitest";

import { PaymentProvider } from "@/payment/enum";

import { CancellationTrigger, SubscriptionPlan } from "./enum";
import {
  type PaidTerm,
  RecurringRevenue,
  recurringTotal,
  scheduledTerms,
} from "./recurring-revenue";

const day = (date: number): number => Date.UTC(2026, 11, date);
const at = (date: number): Date => new Date(day(date));

function term(subscriptionId: string, start: number, end: number, fields: Partial<PaidTerm> = {}): PaidTerm {
  return {
    id: `${subscriptionId}-${start}`, subscriptionId, start: day(start), end: day(end),
    coverageEnd: day(end), autoRenews: true, provider: PaymentProvider.WHOP, plan: SubscriptionPlan.SUBSCRIPTION,
    currency: "USD", cents: 800, localMonthly: 8, loss: "left", reason: "expired",
    scheduledAt: null, cancellationRequestedAt: null, ...fields,
  };
}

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
      term("scheduled", -5, 26, { scheduledAt: day(26), cancellationRequestedAt: day(12) }),
      term("already-left-and-scheduled", -4, 3),
      term("already-left-and-scheduled", 9, 28, { scheduledAt: day(28), cancellationRequestedAt: day(13) }),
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
    expect(scheduledTerms(closing, end)).toHaveLength(2);
    expect(scheduledTerms(data.snapshot(at(11)), at(11))).toHaveLength(0);
    expect(data.churn(start, end)).toEqual({ base: 8, left: 4, includingScheduled: 5 });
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

  it("waits for the first 30 days before reporting retention and counts first renewals due", () => {
    const data = new RecurringRevenue([
      term("renewed", -30, 0), term("renewed", 0, 31),
      term("lost", -31, -10),
      term("waiting", -5, 25, { scheduledAt: day(25), cancellationRequestedAt: day(2) }),
      term("annual", 1, 366), 
      term("crypto", 1, 28, { provider: PaymentProvider.NOWPAYMENTS, autoRenews: false }),
    ]);
    const result = data.retention(at(20));
    expect(result.renewals).toEqual([{ days: 7, due: 1, scheduled: 1 }, { days: 30, due: 1, scheduled: 1 }]);
    expect(result.cohorts.some((cohort) => cohort.retained === null)).toBe(true);
    expect(result.cohorts.some((cohort) => cohort.retained === 1)).toBe(true);
  });
});
