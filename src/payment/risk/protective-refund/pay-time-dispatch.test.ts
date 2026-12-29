import { describe, expect, it } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  type ClearRefundDispatcherDeps,
  dispatchClearProtectiveRefund,
} from "../facts";
import { PaymentRiskLevel } from "../enum";
import {
  buildPreCaptureAttemptSnapshot,
  preCaptureSnapshotSchema,
} from "../pre-capture-snapshot";
import { dossierUrl } from "../review-alert";
import { type PaymentRiskFacts, scorePaymentRisk } from "../rules";

const logger = createEndpointLogger(false, defaultLocale);

const cleanFacts: PaymentRiskFacts = {
  processorScore: 12,
  processorRiskLevel: "normal",
  threeDsVerified: true,
  cardCountry: "US",
  billingCountry: "US",
  accountIpCountry: "US",
  accountLocaleCountry: "US",
  emailDisposable: false,
  emailDomainFirstSeenDays: 90,
  emailCountry: null,
  billingAddressMismatch: false,
  avsCheck: "PASS",
  earlyRisingAttempts: 0,
  usageCredits: null,
  relatedAccounts: 0,
  priorRefunds: 0,
  priorDisputes: 0,
  priorLostFraudDisputes: 0,
};

function makeSpyDeps(): {
  deps: ClearRefundDispatcherDeps;
  calls: string[];
} {
  const calls: string[] = [];
  return {
    calls,
    deps: {
      refundStolenCard: async ({ paymentId }) => {
        calls.push(`stolenCard:${paymentId}`);
      },
      decideUnusedPack: async (paymentId) => {
        calls.push(`unusedPlanPack:${paymentId}`);
      },
      alertReview: async (paymentId) => {
        calls.push(`review:${paymentId}`);
      },
    },
  };
}

describe("dispatchClearProtectiveRefund", () => {
  it("alerts for review instead of refunding card-testing CLEAR payments (score 75)", async () => {
    const assessment = scorePaymentRisk({
      ...cleanFacts,
      processorScore: 26,
      threeDsVerified: false,
      avsCheck: "UNAVAILABLE",
      cardCountry: "BR",
      billingCountry: "BR",
      accountIpCountry: "BR",
      differentCardholderNames: true,
      cardholderNames24h: 3,
      failedAttempts24h: 2,
      relatedAccounts: 1,
    });
    expect(assessment.score).toBe(75);
    expect(assessment.level).toBe(PaymentRiskLevel.CLEAR);

    const { deps, calls } = makeSpyDeps();
    const route = await dispatchClearProtectiveRefund(
      "pay-card-testing",
      "user-1",
      assessment,
      logger,
      deps,
    );
    expect(route).toBe("review");
    expect(calls).toEqual(["review:pay-card-testing"]);
  });

  it("alerts for review instead of refunding purchase cluster and script card abuse", async () => {
    const cluster = scorePaymentRisk({
      ...cleanFacts,
      purchaseCluster: { payments: 3, names: 2 },
    });
    expect(cluster.level).toBe(PaymentRiskLevel.CLEAR);
    const s1 = makeSpyDeps();
    expect(
      await dispatchClearProtectiveRefund(
        "pay-cluster",
        "user-1",
        cluster,
        logger,
        s1.deps,
      ),
    ).toBe("review");
    expect(s1.calls).toEqual(["review:pay-cluster"]);

    const script = scorePaymentRisk({
      ...cleanFacts,
      scriptSignup: { hostingNetwork: true },
      processorScore: 70,
      threeDsVerified: false,
      distinctCards24h: 3,
    });
    expect(script.level).toBe(PaymentRiskLevel.CLEAR);
    const s2 = makeSpyDeps();
    expect(
      await dispatchClearProtectiveRefund(
        "pay-script",
        "user-1",
        script,
        logger,
        s2.deps,
      ),
    ).toBe("review");
    expect(s2.calls).toEqual(["review:pay-script"]);
  });

  it("auto-refunds stolen card and unused-plan pack CLEAR classes via their specialized handlers", async () => {
    const stolen = scorePaymentRisk({
      ...cleanFacts,
      threeDsVerified: false,
      cardCountry: "PR",
      billingCountry: "US",
      accountIpCountry: "HK",
    });
    expect(stolen.level).toBe(PaymentRiskLevel.CLEAR);
    const s1 = makeSpyDeps();
    expect(
      await dispatchClearProtectiveRefund(
        "pay-stolen",
        "user-1",
        stolen,
        logger,
        s1.deps,
      ),
    ).toBe("stolenCard");
    expect(s1.calls).toEqual(["stolenCard:pay-stolen"]);

    const unusedPack = scorePaymentRisk({
      ...cleanFacts,
      threeDsVerified: false,
      firstPeriodSubscription: {
        usedCredits: 0,
        grantedCredits: 800,
        packCredits: 500,
        subscriptionPaymentId: "sub-pay-1",
        grantedAt: "2026-12-22T14:00:00.000Z",
        paidAt: "2026-12-22T14:10:00.000Z",
        plan: {
          threeDsVerified: false,
          avsCheck: "UNAVAILABLE",
          cardCountry: "US",
          billingCountry: "US",
          ipCountry: "US",
          processorScore: 20,
        },
      },
      recentWhopAccountCount: 2,
      recentCardCount: 2,
    });
    expect(unusedPack.level).toBe(PaymentRiskLevel.CLEAR);
    const s2 = makeSpyDeps();
    expect(
      await dispatchClearProtectiveRefund(
        "pay-pack",
        "user-1",
        unusedPack,
        logger,
        s2.deps,
      ),
    ).toBe("unusedPlanPack");
    expect(s2.calls).toEqual(["unusedPlanPack:pay-pack"]);
  });

  it("alerts for review instead of refunding composite score >= 95 (immediateEscalation)", async () => {
    const escalation = scorePaymentRisk({
      ...cleanFacts,
      processorScore: 70,
      threeDsVerified: false,
      cardCountry: "US",
      billingCountry: "US",
      accountIpCountry: "DE",
      avsAddressFailed: true,
      avsZipFailed: true,
      earlyRisingAttempts: 2,
      usageCredits: 0,
    });
    expect(escalation.level).toBe(PaymentRiskLevel.CLEAR);
    expect(escalation.score).toBeGreaterThanOrEqual(95);

    const { deps, calls } = makeSpyDeps();
    const route = await dispatchClearProtectiveRefund(
      "pay-escalation",
      "user-1",
      escalation,
      logger,
      deps,
    );
    expect(route).toBe("review");
    expect(calls).toEqual(["review:pay-escalation"]);
  });

  it("does not shadow card-testing CLEAR when an exempt unused-plan pack signal is also present", async () => {
    const combined = scorePaymentRisk({
      ...cleanFacts,
      threeDsVerified: false,
      cardholderNames24h: 3,
      failedAttempts24h: 2,
      firstPeriodSubscription: {
        usedCredits: 0,
        grantedCredits: 800,
        packCredits: 500,
        subscriptionPaymentId: "sub-pay-1",
        grantedAt: "2026-12-22T14:00:00.000Z",
        paidAt: "2026-12-22T14:10:00.000Z",
        plan: {
          threeDsVerified: true,
          avsCheck: "PASS",
          cardCountry: "US",
          billingCountry: "US",
          ipCountry: "US",
          processorScore: 10,
        },
      },
    });
    expect(combined.level).toBe(PaymentRiskLevel.CLEAR);
    const { deps, calls } = makeSpyDeps();
    expect(
      await dispatchClearProtectiveRefund(
        "pay-combined",
        "user-1",
        combined,
        logger,
        deps,
      ),
    ).toBe("review");
    expect(calls).toEqual(["review:pay-combined"]);
  });

  it("does not auto-refund LOW or HIGH_UNCLEAR payments", async () => {
    const low = scorePaymentRisk(cleanFacts);
    expect(low.level).toBe(PaymentRiskLevel.LOW);
    const s1 = makeSpyDeps();
    expect(
      await dispatchClearProtectiveRefund(
        "pay-low",
        "user-1",
        low,
        logger,
        s1.deps,
      ),
    ).toBe("none");
    expect(s1.calls).toEqual([]);

    const unclear = scorePaymentRisk({
      ...cleanFacts,
      processorScore: 65,
      threeDsVerified: false,
      avsZipFailed: true,
    });
    expect(unclear.level).toBe(PaymentRiskLevel.HIGH_UNCLEAR);
    const s2 = makeSpyDeps();
    expect(
      await dispatchClearProtectiveRefund(
        "pay-unclear",
        "user-1",
        unclear,
        logger,
        s2.deps,
      ),
    ).toBe("none");
    expect(s2.calls).toEqual([]);
  });
});

describe("pre-capture attempt snapshot", () => {
  it("extracts non-PII pre-capture signals and validates against preCaptureSnapshotSchema", () => {
    const attempt = buildPreCaptureAttemptSnapshot(
      {
        id: "pay_test_snapshot",
        risk_score: 28,
        risk_level: "normal",
        three_ds_verified: false,
        avs_check: "PARTIAL",
        verification_checks: {
          address_line1: "PASS",
          zip_code: "FAIL",
        },
        billing_address: {
          country: "ca",
          name: "Synthetic Buyer",
        },
        payment_instrument: {
          card: {
            issuing_country: "CA",
            last4: "4242",
          },
        },
        payment_method_type: "card",
        decline_code: "do_not_honor",
        last_payment_attempt_at: "2026-12-26T14:15:00.000Z",
      },
      undefined,
      "do_not_honor",
    );
    const parsed = preCaptureSnapshotSchema.parse({ attempt });
    expect(parsed.attempt).toEqual({
      capturedAt: "2026-12-26T14:15:00.000Z",
      providerPaymentId: "pay_test_snapshot",
      riskScore: 28,
      riskLevel: "normal",
      threeDsVerified: false,
      avsCheck: "PARTIAL",
      avsAddressFailed: false,
      avsZipFailed: true,
      cardCountry: "CA",
      billingCountry: "CA",
      paymentMethodType: "card",
      failureCode: "do_not_honor",
    });
  });
});

it("links the review alert to the account's dossier", () => {
  const url = new URL(dossierUrl("3f6b2a1e-9c4d-4e8a-b7f2-5d1c0a9e8b47"));
  expect(url.pathname).toEndWith("/tools/payment-attempt-dossier");
  expect(url.searchParams.get("arg.userId")).toBe(
    "3f6b2a1e-9c4d-4e8a-b7f2-5d1c0a9e8b47",
  );
});
