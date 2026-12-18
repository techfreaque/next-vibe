import { describe, expect, it } from "bun:test";

import {
  PaymentRiskAction,
  PaymentRiskLevel,
  PaymentRiskSignalCode,
} from "./enum";
import {
  emailDomainCountry,
  type PaymentRiskFacts,
  type PaymentRiskSignal,
  scorePaymentRisk,
  unusedSubscriptionPackCase,
} from "./rules";
import { usAddressMismatch } from "./us-address";

const missingEvidence: PaymentRiskFacts = {
  processorScore: null,
  processorRiskLevel: null,
  threeDsVerified: null,
  cardCountry: null,
  billingCountry: null,
  accountIpCountry: null,
  accountLocaleCountry: null,
  emailDisposable: false,
  emailDomainFirstSeenDays: null,
  emailCountry: null,
  billingAddressMismatch: false,
  earlyRisingAttempts: 1,
  usageCredits: null,
  relatedAccounts: 0,
  priorRefunds: 0,
  priorDisputes: 0,
  priorLostFraudDisputes: 0,
};

const risingPlans: PaymentRiskFacts = {
  ...missingEvidence,
  processorScore: 63,
  threeDsVerified: false,
  cardCountry: "US",
  billingCountry: "US",
  accountIpCountry: "CL",
  accountLocaleCountry: "US",
  billingAddressMismatch: true,
  earlyRisingAttempts: 2,
  usageCredits: 10,
};

function signalCodes(facts: PaymentRiskFacts): PaymentRiskSignal["code"][] {
  return scorePaymentRisk(facts).signals.map(({ code }) => code);
}

describe("Card payment risk", () => {
  it("leaves missing evidence and ordinary country differences low", () => {
    expect(scorePaymentRisk(missingEvidence)).toEqual({
      score: 0,
      level: PaymentRiskLevel.LOW,
      action: PaymentRiskAction.NONE,
      signals: [],
      clearReason: null,
    });
    expect(
      scorePaymentRisk({
        ...missingEvidence,
        cardCountry: "GB",
        accountIpCountry: "IE",
        threeDsVerified: false,
        relatedAccounts: 6,
        usageCredits: 0,
      }).level,
    ).toBe(PaymentRiskLevel.LOW);
  });

  it("requires an ID check for cardholder name churn with independent weights", () => {
    for (const [count, points] of [
      [2, 25],
      [3, 35],
    ]) {
      const assessment = scorePaymentRisk({
        ...missingEvidence,
        globalCardholderNames: count,
      });
      expect(assessment.level).toBe(PaymentRiskLevel.HIGH_UNCLEAR);
      expect(assessment.action).toBe(PaymentRiskAction.IDENTITY_REVIEW);
      expect(assessment.signals).toContainEqual({
        code: PaymentRiskSignalCode.CARD_NAME_CHURN,
        points,
        evidence: { count },
      });
    }
    expect(
      scorePaymentRisk({
        ...missingEvidence,
        recentWhopAccountCount: 2,
        differentWhopAccountNames: true,
      }).level,
    ).toBe(PaymentRiskLevel.HIGH_UNCLEAR);
  });

  it("assigns zero points to a single blocked attempt", () => {
    expect(
      scorePaymentRisk({ ...missingEvidence, processorBlockedAttempts: 1 }),
    ).toEqual(scorePaymentRisk(missingEvidence));
    expect(
      scorePaymentRisk({ ...missingEvidence, processorBlockedAttempts: 2 })
        .signals,
    ).toContainEqual({
      code: PaymentRiskSignalCode.PROCESSOR_BLOCKS,
      points: 15,
      evidence: { count: 2 },
    });
  });

  it("treats unrelated cardholder names as a strong multi-name signal requiring identity review", () => {
    const standalone = scorePaymentRisk({
      ...missingEvidence,
      differentCardholderNames: true,
    });
    expect(standalone.level).toBe(PaymentRiskLevel.HIGH_UNCLEAR);
    expect(standalone.action).toBe(PaymentRiskAction.IDENTITY_REVIEW);
    expect(standalone.signals).toContainEqual({
      code: PaymentRiskSignalCode.PAYMENT_IDENTITIES,
      points: 25,
      evidence: {
        cardCount: 0,
        providerAccountCount: 0,
        differentCardholderNames: true,
      },
    });
    expect(
      scorePaymentRisk({
        ...missingEvidence,
        recentCardCount: 2,
        recentWhopAccountCount: 2,
        differentCardholderNames: true,
      }).signals,
    ).toContainEqual({
      code: PaymentRiskSignalCode.PAYMENT_IDENTITIES,
      points: 25,
      evidence: {
        cardCount: 2,
        providerAccountCount: 2,
        differentCardholderNames: true,
      },
    });
  });

  it("requires ID review for the fast two-plan ladder with multiple independent mismatches", () => {
    const result = scorePaymentRisk(risingPlans);
    expect(result.level).toBe(PaymentRiskLevel.HIGH_UNCLEAR);
    expect(result.action).toBe(PaymentRiskAction.IDENTITY_REVIEW);
    expect(result.signals.map((signal) => signal.code)).toEqual([
      PaymentRiskSignalCode.PROCESSOR,
      PaymentRiskSignalCode.THREE_DS,
      PaymentRiskSignalCode.PAYMENT_COUNTRY,
      PaymentRiskSignalCode.ADDRESS,
      PaymentRiskSignalCode.LADDER,
      PaymentRiskSignalCode.LOW_USAGE,
    ]);
  });

  it("requires a high processor assessment and independent corroboration for clear risk", () => {
    expect(
      scorePaymentRisk({
        ...risingPlans,
        processorScore: 91,
        billingAddressMismatch: false,
      }).level,
    ).toBe(PaymentRiskLevel.HIGH_UNCLEAR);
    expect(
      scorePaymentRisk({
        ...risingPlans,
        processorScore: 91,
        earlyRisingAttempts: 3,
        avsAddressFailed: true,
        avsZipFailed: true,
      }),
    ).toMatchObject({
      score: 100,
      level: PaymentRiskLevel.CLEAR,
      action: PaymentRiskAction.REFUND_REVIEW,
    });
    expect(
      scorePaymentRisk({
        ...risingPlans,
        processorRiskLevel: "highest",
        priorLostFraudDisputes: 1,
      }),
    ).toMatchObject({
      level: PaymentRiskLevel.CLEAR,
      action: PaymentRiskAction.REFUND_REVIEW,
    });
  });

  it("classifies a corroborated two-plan escalation as clear at the upgrade", () => {
    const upgrade: PaymentRiskFacts = {
      ...risingPlans,
      processorScore: 68,
      avsAddressFailed: true,
      avsZipFailed: true,
    };
    const result = scorePaymentRisk({
      ...upgrade,
      observedUsageCredits: 148,
      processorBlockedAttempts: 2,
    });
    expect(result).toMatchObject({
      level: PaymentRiskLevel.CLEAR,
      action: PaymentRiskAction.REFUND_REVIEW,
    });
    expect(
      result.signals.some(
        (signal) => signal.code === PaymentRiskSignalCode.PROCESSOR_BLOCKS,
      ),
    ).toBe(true);
    expect(scorePaymentRisk(upgrade).level).toBe(PaymentRiskLevel.CLEAR);
  });

  it("rates a rapid purchase sequence with repeated AVS failures on one card as clear", () => {
    const shared: PaymentRiskFacts = {
      ...missingEvidence,
      processorScore: 29,
      cardCountry: "US",
      billingCountry: "US",
      accountIpCountry: "TN",
      checkoutIpCountry: "TN",
      threeDsVerified: false,
      billingNameIssue: "placeholder",
    };
    const first = scorePaymentRisk({
      ...shared,
      earlyPaidPurchases: 1,
      avsAddressFailed: true,
      avsZipFailed: true,
      earlyAvsFailedPayments: 1,
    });
    expect(first).toMatchObject({
      score: 72,
      level: PaymentRiskLevel.HIGH_UNCLEAR,
    });
    expect(
      first.signals.filter(
        ({ code }) => code === PaymentRiskSignalCode.ADDRESS,
      ),
    ).toEqual([
      {
        code: PaymentRiskSignalCode.ADDRESS,
        points: 30,
        evidence: { country: "US", avsAddressFailed: true, avsZipFailed: true },
      },
    ]);
    const second = scorePaymentRisk({
      ...shared,
      earlyRisingAttempts: 2,
      earlyPaidPurchases: 2,
      earlyAvsFailedPayments: 1,
    });
    expect(second).toMatchObject({
      score: 62,
      level: PaymentRiskLevel.HIGH_UNCLEAR,
    });
    expect(
      second.signals.some(({ code }) => code === PaymentRiskSignalCode.LADDER),
    ).toBe(true);
    expect(
      second.signals.some(({ code }) => code === PaymentRiskSignalCode.ADDRESS),
    ).toBe(false);
    const third = {
      ...shared,
      earlyRisingAttempts: 3,
      earlyPaidPurchases: 3,
      avsAddressFailed: true,
      avsZipFailed: true,
      earlyAvsFailedPayments: 2,
      recentPaidCount: 3,
      observedUsageCredits: 125,
    };
    expect(scorePaymentRisk(third)).toMatchObject({
      score: 100,
      level: PaymentRiskLevel.CLEAR,
      action: PaymentRiskAction.REFUND_REVIEW,
    });
    for (const weaker of [
      { earlyAvsFailedPayments: 1 },
      { earlyPaidPurchases: 2 },
      { billingNameIssue: undefined },
      { threeDsVerified: true },
      { checkoutIpCountry: "CA" },
      { avsAddressFailed: false },
    ]) {
      expect(scorePaymentRisk({ ...third, ...weaker }).level).toBe(
        PaymentRiskLevel.HIGH_UNCLEAR,
      );
    }
  });

  it("uses verified geography for cross-continent weight and leaves ordinary mismatches at their existing weight", () => {
    const facts = { ...missingEvidence, billingCountry: "CA" };
    const countrySignal = (
      changes: Partial<PaymentRiskFacts>,
    ): number | undefined =>
      scorePaymentRisk({ ...facts, ...changes }).signals.find(
        ({ code }) => code === PaymentRiskSignalCode.PAYMENT_COUNTRY,
      )?.points;
    expect(countrySignal({ accountIpCountry: "US" })).toBe(12);
    expect(countrySignal({ accountIpCountry: "DE" })).toBe(22);
    expect(countrySignal({ checkoutIpCountry: "DE" })).toBe(22);
    expect(
      countrySignal({ checkoutIpCountry: "DE", accountIpCountry: "CA" }),
    ).toBe(12);
    expect(countrySignal({ accountLocaleCountry: "DE" })).toBe(4);
    expect(
      countrySignal({ accountIpCountry: "ZZ", accountLocaleCountry: "GLOBAL" }),
    ).toBeUndefined();
  });

  it("flags a second settled purchase even when checkout amounts did not rise", () => {
    const { level, signals } = scorePaymentRisk({
      ...missingEvidence,
      earlyPaidPurchases: 2,
    });
    expect(level).toBe(PaymentRiskLevel.LOW);
    expect(signals).toEqual([
      {
        code: PaymentRiskSignalCode.LADDER,
        points: 16,
        evidence: { count: 2, minutes: 15, rapidPaidPurchases: true },
      },
    ]);
    expect(
      scorePaymentRisk({ ...missingEvidence, earlyPaidPurchases: 1 }).signals,
    ).toEqual([]);
  });

  it("routes rapid repeat payments on two cards with no usage to review", () => {
    expect(
      scorePaymentRisk({
        ...missingEvidence,
        processorScore: 64,
        threeDsVerified: false,
        recentPaidCount: 4,
        recentCardCount: 2,
        observedUsageCredits: 0,
      }).level,
    ).toBe(PaymentRiskLevel.HIGH_UNCLEAR);
  });

  it("routes a fast mismatched card with no usage to review even when the city is unknown", () => {
    expect(
      usAddressMismatch({
        city: "North Glassfield",
        state: "CA",
        postal_code: "90027",
      }),
    ).toBe(false);
    expect(
      scorePaymentRisk({
        ...missingEvidence,
        processorScore: 54,
        threeDsVerified: false,
        cardCountry: "US",
        accountIpCountry: "CL",
        paymentDelayMinutes: 4,
        observedUsageCredits: 0,
      }).level,
    ).toBe(PaymentRiskLevel.HIGH_UNCLEAR);
  });

  it("routes a reused card across two provider accounts with substantial usage to review", () => {
    expect(
      scorePaymentRisk({
        ...missingEvidence,
        processorScore: 53,
        threeDsVerified: false,
        recentCardCount: 1,
        recentWhopAccountCount: 2,
        observedUsageCredits: 1310,
      }).level,
    ).toBe(PaymentRiskLevel.HIGH_UNCLEAR);
  });

  it("routes a fast payment using a newly observed domain to review despite substantial usage", () => {
    expect(
      scorePaymentRisk({
        ...missingEvidence,
        processorScore: 51,
        threeDsVerified: false,
        paymentDelayMinutes: 2,
        emailDomainFirstSeenDays: 0,
        observedUsageCredits: 710,
      }).level,
    ).toBe(PaymentRiskLevel.HIGH_UNCLEAR);
  });

  it("routes a fast risky payment with several related accounts to review when domain history is absent", () => {
    expect(
      scorePaymentRisk({
        ...missingEvidence,
        processorScore: 51,
        threeDsVerified: false,
        paymentDelayMinutes: 2,
        relatedAccounts: 4,
        observedUsageCredits: 710,
      }).level,
    ).toBe(PaymentRiskLevel.HIGH_UNCLEAR);
  });

  it("treats a global locale as missing geography and unverified 3DS as weak", () => {
    const result = scorePaymentRisk({
      ...missingEvidence,
      accountLocaleCountry: "GLOBAL",
      cardCountry: "US",
      billingCountry: "US",
      threeDsVerified: false,
    });
    expect(result.level).toBe(PaymentRiskLevel.LOW);
    expect(result.signals.map((signal) => signal.code)).toEqual([
      PaymentRiskSignalCode.THREE_DS,
    ]);
  });

  it("checks known US ZIP prefixes and a few unambiguous city labels", () => {
    expect(
      usAddressMismatch({
        city: "Los Angeles",
        state: "CA",
        postal_code: "90027-1234",
      }),
    ).toBe(false);
    expect(
      usAddressMismatch({
        city: "Los Angeles",
        state: "WA",
        postal_code: "90027",
      }),
    ).toBe(true);
    expect(
      usAddressMismatch({ city: "Seattle", state: "CA", postal_code: "90027" }),
    ).toBe(true);
    expect(
      usAddressMismatch({
        city: "Springfield",
        state: "OR",
        postal_code: "00000",
      }),
    ).toBe(false);
  });

  it("uses geographically meaningful email suffixes", () => {
    expect(emailDomainCountry("mail.example.co.uk")).toBe("GB");
    expect(emailDomainCountry("mail.example.com")).toBeNull();
    expect(emailDomainCountry("mail.example.ai")).toBeNull();
  });
});

describe("Early upsell", () => {
  const dispute1214: PaymentRiskFacts = {
    ...missingEvidence,
    processorScore: 33,
    threeDsVerified: false,
    cardCountry: "CA",
    billingCountry: "CA",
    accountIpCountry: "CA",
    emailDomainFirstSeenDays: 0,
    avsZipFailed: true,
    earlyRisingAttempts: 0,
    usageCredits: 635,
    paymentDelayMinutes: 805,
  };
  it("sends a day-one pack with failed ZIP and no 3DS to identity review", () => {
    const result = scorePaymentRisk(dispute1214);
    expect(result.score).toBe(53);
    expect(result.level).toBe(PaymentRiskLevel.HIGH_UNCLEAR);
    expect(result.action).toBe(PaymentRiskAction.IDENTITY_REVIEW);
    expect(result.signals.map(({ code }) => code)).toContain(
      PaymentRiskSignalCode.EARLY_UPSELL,
    );
  });
  it("ignores a first purchase, a later purchase and a passed address check", () => {
    for (const change of [
      { usageCredits: null },
      { paymentDelayMinutes: 2000 },
      { avsZipFailed: false },
      { threeDsVerified: true },
    ]) {
      expect(
        scorePaymentRisk({ ...dispute1214, ...change }).signals.map(
          ({ code }) => code,
        ),
      ).not.toContain(PaymentRiskSignalCode.EARLY_UPSELL);
    }
  });
});

describe("Card testing", () => {
  const testing: PaymentRiskFacts = {
    ...missingEvidence,
    failedAttempts24h: 7,
    cardholderNames24h: 8,
  };

  it("is CLEAR with a refund review when several names fail within a day", () => {
    const assessment = scorePaymentRisk(testing);
    expect(assessment.level).toBe(PaymentRiskLevel.CLEAR);
    expect(assessment.action).toBe(PaymentRiskAction.REFUND_REVIEW);
    expect(assessment.signals.map(({ code }) => code)).toContain(
      PaymentRiskSignalCode.CARD_TESTING,
    );
  });

  it("stays out of CLEAR for two names or a single failure", () => {
    for (const facts of [
      { ...testing, cardholderNames24h: 2 },
      { ...testing, failedAttempts24h: 1 },
      { ...missingEvidence },
    ]) {
      expect(scorePaymentRisk(facts).level).not.toBe(PaymentRiskLevel.CLEAR);
    }
  });
});

describe("Address check parts", () => {
  const base: PaymentRiskFacts = {
    ...missingEvidence,
    threeDsVerified: false,
    billingCountry: "DE",
    cardCountry: "DE",
  };
  it.each([
    ["only ZIP failed", { avsZipFailed: true, avsAddressFailed: false }],
    ["only street failed", { avsZipFailed: false, avsAddressFailed: true }],
    ["ZIP failed and street is missing", { avsZipFailed: true }],
    ["street failed and ZIP is missing", { avsAddressFailed: true }],
    ["both checks are missing", {}],
  ])(
    "requires identity review when %s even with a score above 95",
    (checkResult, avs) => {
      for (const escalation of [
        { processorScore: 68, processorBlockedAttempts: 2 },
        { processorScore: 91, earlyRisingAttempts: 3, usageCredits: null },
        {
          processorScore: 91,
          earlyRisingAttempts: 1,
          priorLostFraudDisputes: 1,
        },
      ]) {
        expect(
          scorePaymentRisk({ ...risingPlans, ...escalation, ...avs }),
          checkResult,
        ).toMatchObject({
          score: 100,
          level: PaymentRiskLevel.HIGH_UNCLEAR,
          action: PaymentRiskAction.IDENTITY_REVIEW,
        });
      }
    },
  );

  it("requires corroborated evidence to reach the prior-fraud threshold", () => {
    const facts: PaymentRiskFacts = {
      ...missingEvidence,
      processorScore: 91,
      earlyRisingAttempts: 2,
      priorLostFraudDisputes: 1,
      avsZipFailed: true,
    };
    expect(scorePaymentRisk(facts)).toMatchObject({
      score: 100,
      level: PaymentRiskLevel.HIGH_UNCLEAR,
      action: PaymentRiskAction.IDENTITY_REVIEW,
    });
    expect(
      scorePaymentRisk({ ...facts, avsAddressFailed: true }),
    ).toMatchObject({
      score: 100,
      level: PaymentRiskLevel.CLEAR,
      action: PaymentRiskAction.REFUND_REVIEW,
    });
  });

  it("scores a failed postal code as the strong address signal", () => {
    const result = scorePaymentRisk({ ...base, avsZipFailed: true });
    expect(result.signals).toContainEqual({
      code: PaymentRiskSignalCode.ADDRESS,
      points: 30,
      evidence: { country: "DE", avsZipFailed: true },
    });
    expect(signalCodes({ ...base, avsZipFailed: true })).not.toContain(
      PaymentRiskSignalCode.ADDRESS_STREET,
    );
  });

  it("keeps ZIP plus street failing as strong, without a second street signal", () => {
    const facts = { ...base, avsZipFailed: true, avsAddressFailed: true };
    expect(scorePaymentRisk(facts).signals).toContainEqual({
      code: PaymentRiskSignalCode.ADDRESS,
      points: 30,
      evidence: { country: "DE", avsAddressFailed: true, avsZipFailed: true },
    });
    expect(signalCodes(facts)).not.toContain(
      PaymentRiskSignalCode.ADDRESS_STREET,
    );
  });

  it("scores a street-only failure as a weak signal that cannot trigger review alone", () => {
    const result = scorePaymentRisk({ ...base, avsAddressFailed: true });
    expect(result.signals).toContainEqual({
      code: PaymentRiskSignalCode.ADDRESS_STREET,
      points: 6,
      evidence: { avsAddressFailed: true },
    });
    expect(result.signals.map(({ code }) => code)).not.toContain(
      PaymentRiskSignalCode.ADDRESS,
    );
    expect(result.score).toBeLessThan(50);
    expect(result.level).not.toBe(PaymentRiskLevel.CLEAR);
  });

  it("ignores a street-only failure for the early upsell signal", () => {
    expect(
      signalCodes({
        ...base,
        avsAddressFailed: true,
        usageCredits: 635,
        paymentDelayMinutes: 805,
      }),
    ).not.toContain(PaymentRiskSignalCode.EARLY_UPSELL);
  });
});

it("subtracts ten points once for a verified recovery and floors the score at zero", () => {
  const facts = { ...missingEvidence, earlyRisingAttempts: 2, sameCardRecovered: 3 };
  expect(scorePaymentRisk(facts)).toMatchObject({
    score: 10,
    signals: [
      expect.objectContaining({ code: PaymentRiskSignalCode.LADDER, points: 20 }),
      { code: PaymentRiskSignalCode.SAME_CARD_RECOVERED, points: -10, evidence: { count: 3, minutes: 15 } },
    ],
  });
  expect(scorePaymentRisk({ ...facts, earlyRisingAttempts: 1 }).score).toBe(0);
});

describe("Credit pack on an unused first-period plan", () => {
  const subscriptionPaymentId = "6f1c2c51-6c0a-4a58-9e8e-3d1a5e0f9b11";
  const pack = (usedCredits: number): PaymentRiskFacts => ({
    ...missingEvidence,
    usageCredits: usedCredits,
    firstPeriodSubscription: {
      usedCredits,
      grantedCredits: 800,
      subscriptionPaymentId,
    },
  });

  it("is CLEAR with an automatic refund case below 10% usage", () => {
    const assessment = scorePaymentRisk(pack(12));
    expect(assessment.level).toBe(PaymentRiskLevel.CLEAR);
    expect(assessment.action).toBe(PaymentRiskAction.REFUND_REVIEW);
    expect(assessment.clearReason).toBe("unusedSubscriptionPack");
    expect(
      assessment.signals.find(
        ({ code }) => code === PaymentRiskSignalCode.PACK_UNUSED_SUBSCRIPTION,
      )?.evidence,
    ).toMatchObject({ usedPercent: 1.5, grantedCredits: 800 });
    expect(unusedSubscriptionPackCase(assessment)).toEqual({
      subscriptionPaymentId,
    });
  });

  it("does not fire at 10% usage or more", () => {
    for (const used of [80, 120]) {
      const assessment = scorePaymentRisk(pack(used));
      expect(signalCodes(pack(used))).not.toContain(
        PaymentRiskSignalCode.PACK_UNUSED_SUBSCRIPTION,
      );
      expect(assessment.clearReason).toBeNull();
      expect(unusedSubscriptionPackCase(assessment)).toBeNull();
    }
  });

  it("leaves packs without a first-period plan unchanged", () => {
    const withoutPlan = { ...missingEvidence, usageCredits: 3 };
    const assessment = scorePaymentRisk(withoutPlan);
    expect(assessment.level).not.toBe(PaymentRiskLevel.CLEAR);
    expect(assessment.clearReason).toBeNull();
  });

  it("never lifts a fraud score into fraud CLEAR", () => {
    const fraudLike: PaymentRiskFacts = { ...risingPlans, usageCredits: 4 };
    const base = scorePaymentRisk(fraudLike);
    const withPack = scorePaymentRisk({
      ...fraudLike,
      firstPeriodSubscription: {
        usedCredits: 4,
        grantedCredits: 800,
        subscriptionPaymentId,
      },
    });
    expect(base.clearReason).not.toBe("fraud");
    expect(withPack.clearReason).toBe("unusedSubscriptionPack");
  });
});
