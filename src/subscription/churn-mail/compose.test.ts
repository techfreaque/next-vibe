import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { describe, expect, it } from "vitest";

import { ProjectTaskStatus } from "@/projects/enum";
import { PaymentProvider } from "@/payment/enum";

import type { ChurnExperience } from "../cancellation-experience";
import type { Subscription } from "../db";
import {
  BillingInterval,
  CancellationReason,
  CancellationSource,
  CancellationTrigger,
  SubscriptionPlan,
  SubscriptionStatus,
} from "../enum";
import { composeChurnMail } from "./compose";

const now = new Date("2026-12-27T14:00:00Z");
const paid = [
  { currency: "USD", gross: "8.00", refunded: "0.00", net: "8.00" },
];
const subscription: Subscription = {
  id: "105f2212-0000-4000-8000-000000000001",
  userId: "60fc459a-0000-4000-8000-000000000002",
  deletedUserRef: null,
  status: SubscriptionStatus.ACTIVE,
  planId: SubscriptionPlan.SUBSCRIPTION,
  billingInterval: BillingInterval.MONTHLY,
  currentPeriodStart: now,
  currentPeriodEnd: new Date("2027-01-26T14:00:00Z"),
  cancelAtPeriodEnd: true,
  cancelAt: null,
  canceledAt: now,
  endedAt: null,
  cancellationReason: null,
  cancellationFeedback: null,
  cancellationComment: null,
  cancellationTrigger: CancellationTrigger.CUSTOMER_REQUEST,
  cancellationSource: CancellationSource.IN_APP,
  cancellationAlertedAt: now,
  paymentFailedAt: null,
  gracePeriodEndsAt: null,
  trialStart: null,
  trialEnd: null,
  productId: "subscription",
  interval: "month",
  provider: PaymentProvider.STRIPE,
  providerSubscriptionId: "sub_fixture_nothing_used",
  providerPriceId: null,
  providerProductId: null,
  catalogProductId: null,
  createdAt: now,
  updatedAt: now,
};
const unused: ChurnExperience = {
  userId: subscription.userId ?? "",
  tenureDays: 0,
  account: null,
  credits: {
    balance: 800,
    freeRemaining: 0,
    spentSinceSignup: 0,
    spentSinceSubscribing: 0,
    packsRemaining: [],
    topFeaturesByCredits: [],
  },
  usage: {
    turnsSinceSignup: 0,
    turnsSinceSubscribing: 0,
    threads: 0,
    lastActiveAt: null,
    topModelsByTurns: [],
    skills: [],
    tools: [],
    failedTools: [],
    activeDays: 0,
  },
  incognito: {
    threads: 0,
    messages: 0,
    messagesWithoutThread: 0,
    messagesPerThread: 0,
    threadSizes: [],
    models: [],
    lastUsedAt: null,
  },
  media: { byKind: [] },
  friction: null,
  unavailable: [],
};

describe("churn alert rules", () => {
  it("summarizes same-day cancellation with unused access", () => {
    const alert = composeChurnMail(
      subscription,
      paid,
      now,
      null,
      null,
      unused,
      "en-US",
    );
    expect(alert.summary).toContain("after 0 days");
    expect(alert.summary).toContain("No use recorded since purchase.");
    expect(alert.summary).toContain("Access until January 26, 2027.");
    expect(alert.why.reason).toBe("No reason given");
    expect(alert.next).toContain("No follow-up");
    expect(alert.subject).not.toContain("Customer Request");
    expect(alert.body).not.toContain("sub_fixture");
    const userLink = new URL(alert.actions[0]?.href ?? "");
    expect(userLink.pathname).toBe("/en-US/tools/users-view");
    expect(userLink.searchParams.get("arg.userId")).toBe(subscription.userId);
    const billingLink = new URL(alert.actions[1]?.href ?? "");
    expect(billingLink.pathname).toBe("/en-US/tools/users-view");
    expect(billingLink.searchParams.get("arg.userId")).toBe(
      subscription.userId,
    );
    expect(billingLink.searchParams.get("arg.tab")).toBe("billing");
    const ticketsLink = new URL(alert.actions[2]?.href ?? "");
    expect(ticketsLink.pathname).toBe("/en-US/tools/support-tickets-admin");
    expect(ticketsLink.searchParams.get("arg.customerId")).toBe(
      subscription.userId,
    );
  });

  it("prioritizes observed errors for an active account and shows the fix date", () => {
    const experience: ChurnExperience = {
      ...unused,
      usage: {
        turnsSinceSignup: 180,
        turnsSinceSubscribing: 147,
        threads: 19,
        lastActiveAt: "2026-12-26 16:00",
        topModelsByTurns: [],
        skills: [],
        tools: [],
        failedTools: [],
        activeDays: 8,
        weeklyAnswers: [{ week: "2026-12-21", count: 40 }],
      },
      friction: {
        turnErrors: [{ key: "STREAM_ERROR", count: 3 }],
        contentFilteredTurns: 1,
        lengthLimitedTurns: 2,
        freePoolLimits: {
          waitsBeforePlan: 3,
          waitsSincePlan: 2,
          otherRefusals: 0,
        },
        turnLimitHits: 1,
        p95TtftSeconds: null,
        errorGroups: [
          {
            errorType: "NETWORK",
            resolved: true,
            resolvedAt: "2026-12-26",
            daysHit: 2,
            lastDay: "2026-12-25",
          },
        ],
        errorGroupsTotal: 1,
        errorGroupsUnresolved: 0,
        failedPayments: 0,
        tickets: [],
      },
    };
    const alert = composeChurnMail(
      {
        ...subscription,
        cancellationReason: CancellationReason.TECHNICAL_ISSUES,
        cancellationComment: "It stopped halfway through my answers.",
      },
      paid,
      now,
      null,
      null,
      experience,
      "en-US",
    );
    expect(alert.why.quotes[0]?.value).toBe(
      "It stopped halfway through my answers.",
    );
    expect(alert.issues.rows[0]?.value).toBe(
      "Marked resolved on December 26, 2026",
    );
    expect(alert.body).toContain("Answers cut short: 3");
    expect(alert.body).toContain(
      "Free-pool waits on linked visits before the plan: 3",
    );
    expect(alert.body).toContain(
      "Free-pool waits on linked visits after the plan started: 2",
    );
    expect(alert.body).toContain("Answers stopped by a per-turn limit: 1");
    expect(alert.body).not.toContain("STREAM_ERROR");
    expect(alert.next).toContain("Let them know");
    expect(alert.context.join(" ")).toContain("▰");
  });

  it("localizes the cancellation digest in every supported language", () => {
    const locales: CountryLanguage[] = [
      "en-US",
      "de-DE",
      "pl-PL",
      "es-ES",
      "fr-FR",
      "it-IT",
      "sk-SK",
      "hi-IN",
      "id-ID",
      "pt-BR",
    ];
    const headings = locales.map((locale) => {
      const alert = composeChurnMail(
        subscription,
        paid,
        now,
        null,
        null,
        unused,
        locale,
      );
      expect(alert.body).not.toContain("{{");
      expect(alert.body).not.toContain("enums.");
      return alert.issues.title;
    });
    expect(new Set(headings).size).toBe(locales.length);
  });

  it("shows a comparable cohort, interaction counts and an explicitly linked task", () => {
    const taskId = crypto.randomUUID();
    const alert = composeChurnMail(
      subscription,
      paid,
      now,
      null,
      null,
      {
        ...unused,
        comparison: { days: 7, peers: 20, answers: 12, medianAnswers: 18 },
        usage: unused.usage && {
          ...unused.usage,
          modelSwitches: 3,
          regeneratedAnswers: 2,
        },
        bugTasks: [
          { id: taskId, ticketNumber: 42, status: ProjectTaskStatus.DONE },
        ],
      },
      "en-US",
    );
    expect(alert.body).toContain(
      "Answers in the first 7 days: 12 (18 median across 20 customers",
    );
    expect(alert.body).toContain("Model changes within chats: 3");
    expect(alert.body).toContain("Additional answers to the same prompt: 2");
    expect(alert.body).toContain("Projects task for T-42");
    expect(alert.body).toContain(`/tools/projects-task?arg.taskId=${taskId}`);
  });

  it("uses net revenue and keeps issuer refund references out of the notice", () => {
    const alert = composeChurnMail(
      {
        ...subscription,
        status: SubscriptionStatus.CANCELED,
        cancelAtPeriodEnd: false,
        cancellationTrigger: CancellationTrigger.ISSUER_ALERT_REFUND,
      },
      [{ currency: "USD", gross: "8.00", refunded: "8.00", net: "0.00" }],
      now,
      {
        amount: "8.00",
        currency: "USD",
        refundedAt: now,
        providerRefundId: "rf_opaque",
      },
      null,
      null,
      "en-US",
    );
    expect(alert.subject).toContain("USD\u00a00.00");
    expect(alert.subject).toContain("issuer dispute alert");
    expect(alert.body).not.toContain("rf_opaque");
    expect(alert.next).toContain("No follow-up");
  });

  it("identifies a payment failure even with the payment query unavailable", () => {
    const alert = composeChurnMail(
      {
        ...subscription,
        status: SubscriptionStatus.CANCELED,
        cancelAtPeriodEnd: false,
        cancellationTrigger: CancellationTrigger.PAYMENT_FAILED,
        cancellationSource: CancellationSource.PROVIDER,
      },
      null,
      now,
      null,
      null,
      null,
      "de-DE",
    );
    expect(alert.subject).toContain("Zahlung");
    expect(alert.issues.rows[0]?.label).toBe("Fehlgeschlagene Zahlungen: 1");
    expect(alert.body).not.toContain("January");
    expect(
      alert.figures.some(({ label }) => label === "Bezahlt nach Erstattungen"),
    ).toBe(false);
  });
});
