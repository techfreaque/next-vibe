import { describe, expect, it } from "bun:test";

import { ProductIds } from "@/products/repository-client";

import {
  PaymentRiskAction,
  PaymentRiskLevel,
  PaymentRiskSignalCode,
} from "./enum";
import {
  emailDomainCountry,
  isGibberishBillingAddress,
  isStolenCardPayment,
  MISSING_EVIDENCE_POINTS,
  mustDeclineHighRiskOffer,
  type PaymentRiskFacts,
  type PaymentRiskSignal,
  scorePaymentRisk,
  shouldRefuseUnusedPlanPackCheckout,
  unusedPackCandidate,
} from "./rules";
import { usAddressMismatch } from "./us-address";

it("requires a qualifying network, offer and prior usage", () => {
  const offer = {
    productId: ProductIds.CREDIT_PACK,
    prices: [{ amountMinor: 9000, currency: "EUR" }],
    networks: ["vpn"] as const,
    usageCredits: 25,
  };
  expect(mustDeclineHighRiskOffer(offer)).toBe(true);
  expect(mustDeclineHighRiskOffer({ ...offer, networks: ["proxy"] })).toBe(true);
  expect(mustDeclineHighRiskOffer({ ...offer, networks: ["hosting"] })).toBe(true);
  expect(mustDeclineHighRiskOffer({ ...offer, networks: ["relay", "unknown"] })).toBe(false);
  expect(mustDeclineHighRiskOffer({ ...offer, usageCredits: 25.01 })).toBe(false);
  expect(mustDeclineHighRiskOffer({ ...offer, usageCredits: null })).toBe(false);
  expect(mustDeclineHighRiskOffer({
    ...offer,
    prices: [{ amountMinor: 8999, currency: "EUR" }],
  })).toBe(false);
  expect(mustDeclineHighRiskOffer({
    ...offer,
    prices: [{ amountMinor: 33750, currency: "PLN" }],
  })).toBe(true);
  for (const productId of [ProductIds.SUBSCRIPTION_PRO, ProductIds.SUBSCRIPTION_ULTRA]) {
    expect(mustDeclineHighRiskOffer({ ...offer, productId, prices: [] })).toBe(true);
  }
});

it("declines a plan bought by a fresh account with no usage on any network", () => {
  const offer = {
    productId: ProductIds.SUBSCRIPTION_ULTRA,
    prices: [{ amountMinor: 18698, currency: "EUR" }],
    networks: ["unknown"] as const,
    usageCredits: 0,
    accountAgeMinutes: 1,
  };
  expect(mustDeclineHighRiskOffer(offer)).toBe(true);
  expect(mustDeclineHighRiskOffer({ ...offer, accountAgeMinutes: 120 })).toBe(true);
  expect(mustDeclineHighRiskOffer({ ...offer, accountAgeMinutes: 164 })).toBe(false);
  expect(mustDeclineHighRiskOffer({ ...offer, usageCredits: 26 })).toBe(false);
  expect(mustDeclineHighRiskOffer({ ...offer, accountAgeMinutes: null })).toBe(false);
  expect(
    mustDeclineHighRiskOffer({
      ...offer,
      productId: ProductIds.CREDIT_PACK,
      prices: [{ amountMinor: 9000, currency: "EUR" }],
    }),
  ).toBe(false);
});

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

const cleanEvidence: PaymentRiskFacts = {
  ...missingEvidence,
  threeDsVerified: true,
};

function signalCodes(facts: PaymentRiskFacts): PaymentRiskSignal["code"][] {
  return scorePaymentRisk(facts).signals.map(({ code }) => code);
}

describe("Card payment risk", () => {
  // Facts recorded at the hold on 2026-12-31: three accounts, four payments.
  const ringPurchase: PaymentRiskFacts = {
    ...missingEvidence,
    processorScore: 28,
    threeDsVerified: false,
    cardCountry: "US",
    billingCountry: "IN",
    accountIpCountry: "IN",
    checkoutIpCountry: "IN",
    observedUsageCredits: 0,
    recentCardCount: 1,
    recentWhopAccountCount: 1,
    differentCardholderNames: true,
    globalCardholderNames: 2,
    relatedAccounts: 1,
    strongRelatedAccounts: 1,
  };
  const cardRunPurchase: PaymentRiskFacts = {
    ...missingEvidence,
    processorScore: 60,
    threeDsVerified: false,
    cardCountry: "US",
    billingCountry: "IN",
    accountIpCountry: "ET",
    checkoutIpCountry: "IN",
    observedUsageCredits: 3.34,
    rapidCardCount: 3,
    recentCardCount: 3,
    distinctCards24h: 3,
    failedAttempts24h: 2,
    hardFraudDeclines: 1,
    processorBlockedAttempts: 1,
    cardholderNames24h: 1,
    globalCardholderNames: 1,
  };

  it("clears one foreign card under several names on linked accounts", () => {
    const second = scorePaymentRisk(ringPurchase);
    expect(second.level).toBe(PaymentRiskLevel.CLEAR);
    expect(second.action).toBe(PaymentRiskAction.REFUND_REVIEW);
    expect(second.signals).toContainEqual({
      code: PaymentRiskSignalCode.SHARED_CARD_RING,
      points: 40,
      evidence: { count: 2, countries: 0, accounts: 1 },
    });
    expect(
      scorePaymentRisk({
        ...ringPurchase,
        processorScore: 26,
        billingCountry: "US",
        billingAddressMismatch: true,
        globalCardholderNames: 3,
        relatedAccounts: 2,
        strongRelatedAccounts: 2,
      }).level,
    ).toBe(PaymentRiskLevel.CLEAR);
  });

  it("clears one card billed in two countries on linked accounts without any typed name", () => {
    const facts = {
      ...ringPurchase,
      differentCardholderNames: false,
      globalCardholderNames: 0,
    };
    expect(scorePaymentRisk(facts).level).toBe(PaymentRiskLevel.LOW);
    expect(
      scorePaymentRisk({ ...facts, cardBillingCountries: 2 }).level,
    ).toBe(PaymentRiskLevel.CLEAR);
  });

  it.each<[string, PaymentRiskFacts["checkoutIdentities"], boolean]>([
    ["typed names", { addresses: 3, countries: 1, names: 2 }, true],
    ["billing countries", { addresses: 3, countries: 2, names: 0 }, true],
    ["one corrected address", { addresses: 2, countries: 2, names: 2 }, false],
    ["spellings of one address", { addresses: 4, countries: 1, names: 1 }, false],
  ])("judges several addresses within minutes with %s", (_case, checkoutIdentities, clear) => {
    const facts = {
      ...missingEvidence,
      threeDsVerified: false,
      cardCountry: "US",
      billingCountry: "US",
      checkoutIpCountry: "PK",
      observedUsageCredits: 0,
      checkoutIdentities,
    };
    expect(scorePaymentRisk(facts).level === PaymentRiskLevel.CLEAR).toBe(clear);
    for (const honest of [
      { threeDsVerified: true },
      { checkoutIpCountry: "US" },
      { observedUsageCredits: 400 },
    ]) {
      expect(scorePaymentRisk({ ...facts, ...honest }).level).not.toBe(
        PaymentRiskLevel.CLEAR,
      );
    }
  });

  it("clears a card from another country than its billing address on a new account", () => {
    const facts: PaymentRiskFacts = {
      ...missingEvidence,
      threeDsVerified: false,
      cardCountry: "AE",
      billingCountry: "US",
      checkoutIpCountry: "US",
      paymentDelayMinutes: 4,
    };
    const first = scorePaymentRisk(facts);
    expect(first.level).toBe(PaymentRiskLevel.CLEAR);
    expect(first.signals).toContainEqual({
      code: PaymentRiskSignalCode.FOREIGN_CARD_NEW_ACCOUNT,
      points: 40,
      evidence: { cardCountry: "AE", billingCountry: "US", minutes: 4 },
    });
    for (const honest of [
      { threeDsVerified: true },
      { threeDsVerified: null },
      { cardCountry: "US" },
      { cardCountry: null },
      { billingCountry: null },
      { paymentDelayMinutes: 2738 },
      { paymentDelayMinutes: undefined },
    ]) {
      expect(scorePaymentRisk({ ...facts, ...honest }).level).toBe(
        PaymentRiskLevel.LOW,
      );
    }
  });

  it("clears several foreign cards within minutes of a fraud decline", () => {
    const first = scorePaymentRisk(cardRunPurchase);
    expect(first.level).toBe(PaymentRiskLevel.CLEAR);
    expect(first.signals).toContainEqual({
      code: PaymentRiskSignalCode.STOLEN_CARD_RUN,
      points: 40,
      evidence: { count: 3, minutes: 15, fraudDeclines: 1 },
    });
    expect(
      scorePaymentRisk({
        ...cardRunPurchase,
        processorScore: 52,
        billingCountry: "US",
        checkoutIpCountry: "PK",
        rapidCardCount: 4,
      }).level,
    ).toBe(PaymentRiskLevel.CLEAR);
  });

  it.each<[string, PaymentRiskFacts]>([
    ["a card two people share at home", { ...ringPurchase, cardCountry: "IN" }],
    ["3D Secure passed", { ...ringPurchase, threeDsVerified: true }],
    ["3D Secure unknown", { ...ringPurchase, threeDsVerified: null }],
    [
      "a buyer who uses the product",
      { ...ringPurchase, observedUsageCredits: 1720 },
    ],
    [
      "an account linked only by a shared network",
      { ...ringPurchase, strongRelatedAccounts: 0 },
    ],
    ["one name on the card", { ...ringPurchase, globalCardholderNames: 1 }],
    [
      "three cards without a fraud decline",
      {
        ...cardRunPurchase,
        hardFraudDeclines: 0,
        processorBlockedAttempts: 0,
      },
    ],
    [
      "three cards at home",
      { ...cardRunPurchase, cardCountry: "IN", billingCountry: "IN" },
    ],
    [
      "a fraud decline and only one more card",
      { ...cardRunPurchase, rapidCardCount: undefined, recentCardCount: 2 },
    ],
  ])("never clears %s", (_reason, facts) => {
    expect(scorePaymentRisk(facts).level).not.toBe(PaymentRiskLevel.CLEAR);
  });

  it("does not clear an honest buyer whose address check failed", () => {
    const honest: PaymentRiskFacts = {
      ...missingEvidence,
      processorScore: 40,
      threeDsVerified: false,
      cardCountry: "DE",
      billingCountry: "DE",
      accountIpCountry: "DE",
      checkoutIpCountry: "DE",
      avsCheck: "FAIL",
      avsAddressFailed: true,
      avsZipFailed: true,
      observedUsageCredits: 0,
      recentCardCount: 1,
      globalCardholderNames: 1,
    };
    expect(scorePaymentRisk(honest).level).toBe(PaymentRiskLevel.LOW);
    // Also while travelling, on a network another account uses.
    expect(
      scorePaymentRisk({
        ...honest,
        checkoutIpCountry: "TH",
        relatedAccounts: 2,
      }).level,
    ).not.toBe(PaymentRiskLevel.CLEAR);
  });

  it("does not score a failed address check for a card issued outside the billing country (T-232)", () => {
    const facts: PaymentRiskFacts = {
      ...missingEvidence,
      processorScore: 22,
      threeDsVerified: false,
      cardCountry: "SG",
      billingCountry: "IN",
      accountIpCountry: "IN",
      checkoutIpCountry: "IN",
      avsAddressFailed: true,
      avsZipFailed: true,
    };
    const result = scorePaymentRisk(facts);
    expect(result.level).toBe(PaymentRiskLevel.LOW);
    expect(signalCodes(facts)).not.toContain(PaymentRiskSignalCode.ADDRESS);
    const sameCountry = scorePaymentRisk({ ...facts, cardCountry: "IN" });
    expect(sameCountry.signals.map(({ code }) => code)).toContain(
      PaymentRiskSignalCode.ADDRESS,
    );
  });

  it("flags missing payment evidence for review instead of low risk, while clean verified payments stay low", () => {
    expect(scorePaymentRisk(missingEvidence)).toEqual({
      score: MISSING_EVIDENCE_POINTS,
      level: PaymentRiskLevel.HIGH_UNCLEAR,
      action: PaymentRiskAction.IDENTITY_REVIEW,
      signals: [
        {
          code: PaymentRiskSignalCode.MISSING_EVIDENCE,
          points: MISSING_EVIDENCE_POINTS,
          evidence: { missingPaymentEvidence: true },
        },
      ],
    });
    expect(
      scorePaymentRisk({
        ...missingEvidence,
        threeDsVerified: true,
        billingCountry: "DE",
        accountIpCountry: "DE",
      }),
    ).toEqual({
      score: 0,
      level: PaymentRiskLevel.LOW,
      action: PaymentRiskAction.NONE,
      signals: [],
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

  it("requires review for a name mismatch without other risk signals", () => {
    const result = scorePaymentRisk({
      ...cleanEvidence,
      cardholderNameMismatch: true,
    });
    expect(result.level).toBe(PaymentRiskLevel.HIGH_UNCLEAR);
    expect(result.score).toBe(0);
  });

  it("clears correlated card abuse while treating a script signup as evidence only", () => {
    const facts = {
      ...missingEvidence,
      processorScore: 67,
      threeDsVerified: false,
      scriptSignup: { hostingNetwork: true },
      distinctCards24h: 3,
    };
    expect(scorePaymentRisk(facts).level).toBe(PaymentRiskLevel.CLEAR);
    expect(scorePaymentRisk({ ...facts, scriptSignup: undefined }).level).toBe(
      PaymentRiskLevel.LOW,
    );
    expect(scorePaymentRisk({ ...facts, processorScore: null }).level).toBe(
      PaymentRiskLevel.LOW,
    );
    expect(scorePaymentRisk({ ...facts, distinctCards24h: 2 }).level).toBe(
      PaymentRiskLevel.LOW,
    );
    expect(scorePaymentRisk({
      ...facts,
      distinctCards24h: 2,
      failedAttempts24h: 1,
      cardholderNames24h: 2,
    }).level).toBe(PaymentRiskLevel.CLEAR);
    expect(scorePaymentRisk({ ...cleanEvidence, scriptSignup: facts.scriptSignup }).level).toBe(
      PaymentRiskLevel.LOW,
    );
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
      ...cleanEvidence,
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
      scorePaymentRisk({ ...cleanEvidence, earlyPaidPurchases: 1 }).signals,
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

  it("stays out of CLEAR for one typed name or a single failure", () => {
    for (const facts of [
      { ...testing, cardholderNames24h: 1 },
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
  const facts = { ...cleanEvidence, earlyRisingAttempts: 2, sameCardRecovered: 3 };
  expect(scorePaymentRisk(facts)).toMatchObject({
    score: 10,
    signals: [
      expect.objectContaining({ code: PaymentRiskSignalCode.LADDER, points: 20 }),
      { code: PaymentRiskSignalCode.SAME_CARD_RECOVERED, points: -10, evidence: { count: 3, minutes: 15 } },
    ],
  });
  expect(scorePaymentRisk({ ...facts, earlyRisingAttempts: 1 }).score).toBe(0);
});

describe("Credit pack on a first-period plan", () => {
  const firstPeriodSubscription = {
    usedCredits: 12,
    grantedCredits: 800,
    packCredits: 500,
    subscriptionPaymentId: "6f1c2c51-6c0a-4a58-9e8e-3d1a5e0f9b11",
    grantedAt: "2026-12-10T10:00:00.000Z",
    paidAt: "2026-12-10T10:02:00.000Z",
  };

  it("records a candidate at pay time without points, CLEAR or review", () => {
    const base = scorePaymentRisk({ ...missingEvidence, usageCredits: 12 });
    const assessment = scorePaymentRisk({
      ...missingEvidence,
      usageCredits: 12,
      firstPeriodSubscription,
    });
    expect(assessment.score).toBe(base.score);
    expect(assessment.level).toBe(base.level);
    expect(assessment.action).toBe(base.action);
    expect(unusedPackCandidate(assessment.signals)).toEqual({
      subscriptionPaymentId: firstPeriodSubscription.subscriptionPaymentId,
      grantedCredits: 800,
      packCredits: 500,
      grantedAt: firstPeriodSubscription.grantedAt,
      paidAt: firstPeriodSubscription.paidAt,
      factors: [],
    });
  });

  const verifiedPlan = {
    threeDsVerified: true,
    avsCheck: "PASS" as const,
    cardCountry: "GB",
    billingCountry: "GB",
    ipCountry: "GB",
    processorScore: 20,
  };

  it("refunds at pay time on a strong fraud factor", () => {
    for (const facts of [
      { cardCountry: "IT", checkoutIpCountry: "BR" },
      { processorScore: 34 },
      { relatedAccounts: 2 },
      { recentWhopAccountCount: 2, recentCardCount: 2 },
    ]) {
      const assessment = scorePaymentRisk({
        ...missingEvidence,
        ...facts,
        firstPeriodSubscription,
      });
      expect(assessment.level).toBe(PaymentRiskLevel.CLEAR);
      expect(assessment.action).toBe(PaymentRiskAction.REFUND_REVIEW);
      expect(unusedPackCandidate(assessment.signals)?.refundNow).toBe(true);
    }
  });

  it("leaves a pack with only weak factors to the 24 h usage check", () => {
    const assessment = scorePaymentRisk({
      ...missingEvidence,
      threeDsVerified: false,
      avsCheck: "FAIL",
      cardCountry: "US",
      billingCountry: "US",
      checkoutIpCountry: "US",
      firstPeriodSubscription,
    });
    const candidate = unusedPackCandidate(assessment.signals);
    expect(assessment.level).not.toBe(PaymentRiskLevel.CLEAR);
    expect(candidate?.factors).toEqual(["noThreeDs", "addressCheck"]);
    expect(candidate?.refundNow).toBeUndefined();
    expect(candidate?.exempt).toBeUndefined();
  });

  it("never refunds when the plan passed 3D Secure and the address check", () => {
    const assessment = scorePaymentRisk({
      ...missingEvidence,
      threeDsVerified: false,
      cardCountry: "GB",
      billingCountry: "GB",
      checkoutIpCountry: "IT",
      firstPeriodSubscription: { ...firstPeriodSubscription, plan: verifiedPlan },
    });
    const candidate = unusedPackCandidate(assessment.signals);
    expect(assessment.level).not.toBe(PaymentRiskLevel.CLEAR);
    expect(candidate?.exempt).toBe(true);
    expect(candidate?.refundNow).toBeUndefined();
    expect(candidate?.factors).toEqual(["noThreeDs", "countryMismatch"]);
  });

  it("does not exempt a plan payment without a passed address check", () => {
    const assessment = scorePaymentRisk({
      ...missingEvidence,
      cardCountry: "GB",
      checkoutIpCountry: "IT",
      firstPeriodSubscription: {
        ...firstPeriodSubscription,
        plan: { ...verifiedPlan, avsCheck: "UNAVAILABLE" as const },
      },
    });
    expect(assessment.level).toBe(PaymentRiskLevel.CLEAR);
    expect(unusedPackCandidate(assessment.signals)?.exempt).toBeUndefined();
  });

  it("reads plan payment evidence as factors", () => {
    const assessment = scorePaymentRisk({
      ...missingEvidence,
      firstPeriodSubscription: {
        ...firstPeriodSubscription,
        plan: {
          ...verifiedPlan,
          threeDsVerified: false,
          cardCountry: "IT",
          billingCountry: "US",
          ipCountry: "BR",
        },
      },
    });
    expect(unusedPackCandidate(assessment.signals)?.factors).toEqual([
      "noThreeDs",
      "countryMismatch",
    ]);
  });

  it("records no candidate at 10% of plan + pack credits or more", () => {
    const assessment = scorePaymentRisk({
      ...missingEvidence,
      firstPeriodSubscription: { ...firstPeriodSubscription, usedCredits: 130 },
    });
    expect(unusedPackCandidate(assessment.signals)).toBeNull();
    expect(signalCodes(missingEvidence)).not.toContain(
      PaymentRiskSignalCode.PACK_UNUSED_SUBSCRIPTION,
    );
  });
});

describe("Stolen-card pattern", () => {
  const threeCountries = {
    ...missingEvidence,
    threeDsVerified: false,
    cardCountry: "IT",
    billingCountry: "US",
    checkoutIpCountry: "BR",
  };

  it("is CLEAR when card, billing and IP country all differ without 3D Secure", () => {
    expect(isStolenCardPayment(threeCountries)).toBe(true);
    const assessment = scorePaymentRisk(threeCountries);
    expect(assessment.level).toBe(PaymentRiskLevel.CLEAR);
    expect(signalCodes(threeCountries)).toContain(
      PaymentRiskSignalCode.STOLEN_CARD,
    );
  });

  it("needs all three countries known and different, and no 3D Secure", () => {
    expect(
      isStolenCardPayment({ ...threeCountries, threeDsVerified: true }),
    ).toBe(false);
    expect(
      isStolenCardPayment({ ...threeCountries, threeDsVerified: null }),
    ).toBe(false);
    expect(
      isStolenCardPayment({ ...threeCountries, checkoutIpCountry: "US" }),
    ).toBe(false);
    expect(
      isStolenCardPayment({ ...threeCountries, cardCountry: null }),
    ).toBe(false);
    expect(
      isStolenCardPayment({
        ...threeCountries,
        checkoutIpCountry: null,
        accountIpCountry: "BR",
      }),
    ).toBe(true);
  });
});


it("classifies a corroborated multi-name purchase cluster as clear without processor risk", () => {
  const purchaseCluster = { payments: 4, names: 3 };
  expect(scorePaymentRisk({ ...cleanEvidence, purchaseCluster })).toMatchObject({
    level: PaymentRiskLevel.CLEAR,
    action: PaymentRiskAction.REFUND_REVIEW,
    signals: [{
      code: PaymentRiskSignalCode.PURCHASE_CLUSTER,
      evidence: purchaseCluster,
    }],
  });
});

it("detects ASCII consonant-only gibberish billing addresses without touching non-ASCII scripts", () => {
  expect(isGibberishBillingAddress("hzbx")).toBe(true);
  expect(isGibberishBillingAddress("hhh")).toBe(true);
  expect(isGibberishBillingAddress("123 Main St")).toBe(false);
  expect(isGibberishBillingAddress("Park Ave")).toBe(false);
  expect(isGibberishBillingAddress("名古屋市")).toBe(false);
  expect(isGibberishBillingAddress("вулиця Калинова")).toBe(false);
  expect(isGibberishBillingAddress(null)).toBe(false);
});

it("refuses unused-plan credit packs at checkout only when unverified and backed by a strong factor", () => {
  const basePlan = {
    threeDsVerified: false,
    avsCheck: "UNAVAILABLE" as const,
    cardCountry: null,
    billingCountry: "SG",
    ipCountry: "SG",
    processorScore: 14,
  };
  const unusedPlan = {
    usedCredits: 0,
    grantedCredits: 2050,
    packCredits: 1,
    subscriptionPaymentId: "sub-1",
    grantedAt: "2026-11-28T02:44:06.000Z",
    paidAt: "2026-11-28T02:54:46.000Z",
    plan: basePlan,
  };
  expect(
    shouldRefuseUnusedPlanPackCheckout({
      firstPeriodSubscription: unusedPlan,
      relatedAccounts: 1,
      accountIpCountry: "SG",
      checkoutIpCountry: "SG",
    }),
  ).toBe(true);
  expect(
    shouldRefuseUnusedPlanPackCheckout({
      firstPeriodSubscription: unusedPlan,
      relatedAccounts: 0,
      accountIpCountry: "IN",
      checkoutIpCountry: "SG",
    }),
  ).toBe(true);
  expect(
    shouldRefuseUnusedPlanPackCheckout({
      firstPeriodSubscription: {
        ...unusedPlan,
        plan: { ...basePlan, processorScore: 30 },
      },
      relatedAccounts: 0,
      accountIpCountry: "SG",
      checkoutIpCountry: "SG",
    }),
  ).toBe(true);
  expect(
    shouldRefuseUnusedPlanPackCheckout({
      firstPeriodSubscription: unusedPlan,
      relatedAccounts: 0,
      accountIpCountry: "SG",
      checkoutIpCountry: "SG",
    }),
  ).toBe(false);
  // Several provider profiles and cards on one account (12-23 cluster).
  expect(
    shouldRefuseUnusedPlanPackCheckout({
      firstPeriodSubscription: unusedPlan,
      relatedAccounts: 0,
      recentWhopAccountCount: 2,
      recentCardCount: 2,
      accountIpCountry: "SG",
      checkoutIpCountry: "SG",
    }),
  ).toBe(true);
  // One profile with a second card is a genuine card change.
  expect(
    shouldRefuseUnusedPlanPackCheckout({
      firstPeriodSubscription: unusedPlan,
      relatedAccounts: 0,
      recentWhopAccountCount: 1,
      recentCardCount: 2,
      accountIpCountry: "SG",
      checkoutIpCountry: "SG",
    }),
  ).toBe(false);
  expect(
    shouldRefuseUnusedPlanPackCheckout({
      firstPeriodSubscription: {
        ...unusedPlan,
        plan: { ...basePlan, threeDsVerified: true, avsCheck: "PASS" },
      },
      relatedAccounts: 1,
      accountIpCountry: "IN",
      checkoutIpCountry: "SG",
    }),
  ).toBe(false);
  expect(
    shouldRefuseUnusedPlanPackCheckout({
      firstPeriodSubscription: { ...unusedPlan, usedCredits: 250 },
      relatedAccounts: 1,
      accountIpCountry: "IN",
      checkoutIpCountry: "SG",
    }),
  ).toBe(false);
});


it("weights same-amount recovery, lower amounts and rapid card changes independently", () => {
  const facts = { ...missingEvidence, processorScore: 60 };
  const same = scorePaymentRisk({ ...facts, sameAmountAfterInsufficientFunds: 1 });
  const lower = scorePaymentRisk({
    ...facts, lowerAfterInsufficientFunds: { higherAmounts: 1, cards: 1 },
  });
  const reinforced = scorePaymentRisk({
    ...facts, lowerAfterInsufficientFunds: { higherAmounts: 2, cards: 2 },
    rapidCardCount: 3,
  });
  expect(same.signals).toContainEqual(expect.objectContaining({
    code: PaymentRiskSignalCode.SAME_AMOUNT_AFTER_INSUFFICIENT_FUNDS, points: -18,
  }));
  expect(lower.signals).toContainEqual(expect.objectContaining({
    code: PaymentRiskSignalCode.LOWER_AFTER_INSUFFICIENT_FUNDS, points: 16,
  }));
  expect(reinforced.signals).toContainEqual(expect.objectContaining({
    code: PaymentRiskSignalCode.LOWER_AFTER_INSUFFICIENT_FUNDS, points: 28,
  }));
  expect(reinforced.signals).toContainEqual(expect.objectContaining({
    code: PaymentRiskSignalCode.RAPID_CARDS, points: 18,
  }));
  expect(reinforced.level).toBe(PaymentRiskLevel.HIGH_UNCLEAR);
});
