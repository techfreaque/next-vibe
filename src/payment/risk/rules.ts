import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { z } from "zod";

import {
  ATTEMPT_REVIEW_WINDOW_MINUTES,
  isCardTesting,
} from "./attempt-activity";
import {
  PaymentRiskAction,
  type PaymentRiskActionValue,
  PaymentRiskLevel,
  type PaymentRiskLevelValue,
  PaymentRiskSignalCode,
} from "./enum";
import { crossContinentBillingMismatch, knownCountry } from "./geography";
import { scopedTranslation } from "./i18n";

export { knownCountry } from "./geography";

export const EARLY_PURCHASE_WINDOW_MINUTES = 15;

export const paymentRiskFactsSchema = z.object({
  processorScore: z.number().nullable(),
  processorRiskLevel: z.string().nullable(),
  threeDsVerified: z.boolean().nullable(),
  cardCountry: z.string().nullable(),
  billingCountry: z.string().nullable(),
  accountIpCountry: z.string().nullable(),
  checkoutIpCountry: z.string().nullish(),
  accountLocaleCountry: z.string().nullable(),
  emailDisposable: z.boolean(),
  emailDomainFirstSeenDays: z.number().nullable(),
  emailCountry: z.string().nullable(),
  billingAddressMismatch: z.boolean(),
  avsAddressFailed: z.boolean().optional(),
  avsZipFailed: z.boolean().optional(),
  billingNameIssue: z.enum(["placeholder", "city", "business_word"]).optional(),
  addressStates: z
    .object({
      state: z.string().nullable(),
      zipState: z.string().nullable(),
      cityState: z.string().nullable(),
    })
    .optional(),
  sameCardRecovered: z.number().int().positive().optional(),
  earlyRisingAttempts: z.number(),
  earlyPaidPurchases: z.number().int().nonnegative().optional(),
  earlyAvsFailedPayments: z.number().int().nonnegative().optional(),
  usageCredits: z.number().nullable(),
  paymentDelayMinutes: z.number().nonnegative().optional(),
  recentCardCount: z.number().nonnegative().optional(),
  differentCardholderNames: z.boolean().optional(),
  differentWhopAccountNames: z.boolean().optional(),
  globalCardholderNames: z.number().int().nonnegative().optional(),
  failedAttempts24h: z.number().int().nonnegative().optional(),
  cardholderNames24h: z.number().int().nonnegative().optional(),
  recentWhopAccountCount: z.number().nonnegative().optional(),
  recentPaidCount: z.number().nonnegative().optional(),
  processorBlockedAttempts: z.number().nonnegative().optional(),
  observedUsageCredits: z.number().nonnegative().optional(),
  relatedAccounts: z.number(),
  priorRefunds: z.number(),
  priorDisputes: z.number(),
  priorLostFraudDisputes: z.number(),
  /**
   * Set only for a credit pack bought while the account's first paid
   * subscription period runs (no renewal, no plan switch yet): the usage
   * since that period's credit grant against the credits it granted.
   */
  firstPeriodSubscription: z
    .object({
      usedCredits: z.number().nonnegative(),
      grantedCredits: z.number().positive(),
      subscriptionPaymentId: z.string(),
    })
    .optional(),
});
export type PaymentRiskFacts = z.infer<typeof paymentRiskFactsSchema>;

export const paymentRiskSignalSchema = z.object({
  code: z.enum(PaymentRiskSignalCode),
  points: z.number(),
  evidence: z.record(
    z.string(),
    z.union([z.string(), z.number(), z.boolean(), z.null()]),
  ),
});
export type PaymentRiskSignal = z.infer<typeof paymentRiskSignalSchema>;

export interface PaymentRiskAssessment {
  score: number;
  level: typeof PaymentRiskLevelValue;
  action: typeof PaymentRiskActionValue;
  signals: PaymentRiskSignal[];
}

/**
 * Why a CLEAR assessment is CLEAR. `fraud`: the card evidence itself (a held
 * payment is voided). `unusedSubscriptionPack`: only the unused first-period
 * pack rule (Max 2026-12-18); the payment is captured and the case is
 * refunded automatically with an appeal path.
 */
export type PaymentRiskClearReason = "fraud" | "unusedSubscriptionPack";

export interface ScoredPaymentRisk extends PaymentRiskAssessment {
  clearReason: PaymentRiskClearReason | null;
}

export const LOW_USAGE_CREDITS = 25;
export const EARLY_UPSELL_WINDOW_MINUTES = 24 * 60;
/** A pack on a first-period plan whose credits are used below this share. */
export const UNUSED_SUBSCRIPTION_USAGE_RATIO = 0.1;
const UNUSED_SUBSCRIPTION_PACK_POINTS = 60;
export const PAYMENT_RISK_RULES_VERSION = 12;

/** The pack rule's case payments: the pack and the plan's first payment. */
export function unusedSubscriptionPackCase(
  assessment: Pick<PaymentRiskAssessment, "level" | "signals">,
): { subscriptionPaymentId: string } | null {
  if (assessment.level !== PaymentRiskLevel.CLEAR) {
    return null;
  }
  const signal = assessment.signals.find(
    ({ code }) => code === PaymentRiskSignalCode.PACK_UNUSED_SUBSCRIPTION,
  );
  const id = signal?.evidence.subscriptionPaymentId;
  return typeof id === "string" ? { subscriptionPaymentId: id } : null;
}

/** Provider-agnostic scoring. Missing evidence cannot fire a signal. */
export function scorePaymentRisk(facts: PaymentRiskFacts): ScoredPaymentRisk {
  const signals: PaymentRiskSignal[] = [];
  const {
    processorScore,
    processorRiskLevel,
    threeDsVerified,
    cardCountry,
    billingCountry,
    accountIpCountry,
    accountLocaleCountry,
    emailDisposable,
    emailDomainFirstSeenDays,
    emailCountry,
    billingAddressMismatch,
    earlyRisingAttempts,
    usageCredits,
    relatedAccounts,
    priorRefunds,
    priorDisputes,
    priorLostFraudDisputes,
  } = facts;
  const highProcessorRisk =
    (processorScore !== null && processorScore >= 80) ||
    processorRiskLevel === "highest";
  const elevatedProcessorRisk =
    highProcessorRisk ||
    processorRiskLevel === "elevated" ||
    (processorScore !== null && processorScore >= 50);
  if (processorScore !== null || processorRiskLevel !== null) {
    const points = highProcessorRisk
      ? 40
      : processorScore !== null && processorScore >= 60
        ? 28
        : processorRiskLevel === "elevated" ||
            (processorScore !== null && processorScore >= 50)
          ? 15
          : 0;
    signals.push({
      code: PaymentRiskSignalCode.PROCESSOR,
      points,
      evidence: { score: processorScore, level: processorRiskLevel },
    });
  }
  if (threeDsVerified === false) {
    signals.push({
      code: PaymentRiskSignalCode.THREE_DS,
      points: 8,
      evidence: { verified: false },
    });
  }
  const checkoutCountry = knownCountry(facts.checkoutIpCountry);
  const leadCountry = knownCountry(accountIpCountry);
  const ipCountry = checkoutCountry ?? leadCountry;
  const crossContinent = crossContinentBillingMismatch(
    billingCountry,
    checkoutCountry,
    leadCountry,
  );
  const accountCountry = ipCountry ?? knownCountry(accountLocaleCountry);
  const paymentCountryMismatch =
    accountCountry !== null &&
    ((billingCountry !== null && billingCountry !== accountCountry) ||
      (cardCountry !== null && cardCountry !== accountCountry));
  if (paymentCountryMismatch) {
    signals.push({
      code: PaymentRiskSignalCode.PAYMENT_COUNTRY,
      points: crossContinent ? 22 : ipCountry ? 12 : 4,
      evidence: {
        billingCountry,
        cardCountry,
        accountCountry,
        checkoutCountry,
        crossContinent,
        ipBased: ipCountry !== null,
      },
    });
  }
  if (emailDisposable) {
    signals.push({
      code: PaymentRiskSignalCode.DISPOSABLE_EMAIL,
      points: 12,
      evidence: {},
    });
  }
  // First seen on this service. This does not assert a domain registration date.
  const recentDomain =
    emailDomainFirstSeenDays !== null && emailDomainFirstSeenDays <= 7;
  if (recentDomain) {
    signals.push({
      code: PaymentRiskSignalCode.NEW_EMAIL_DOMAIN,
      points: 5,
      evidence: { days: emailDomainFirstSeenDays },
    });
  }
  if (emailCountry && cardCountry && emailCountry !== cardCountry) {
    signals.push({
      code: PaymentRiskSignalCode.EMAIL_COUNTRY,
      points: 4,
      evidence: { emailCountry, cardCountry },
    });
  }
  const { avsAddressFailed, avsZipFailed, billingNameIssue } = facts;
  // A postal code the bank rejects is a strong signal. A street-only failure
  // is mostly spelling (Str./Straße, apartment number, abbreviations, issuers
  // that compare digits only): 2026 backtest, 11 of 11 kept, so it stays weak.
  const avsFailed = avsZipFailed === true;
  const avsStreetOnlyFailed = avsAddressFailed === true && !avsFailed;
  const bothAvsChecksFailed = avsFailed && avsAddressFailed === true;
  const earlyAvsFailedPayments = facts.earlyAvsFailedPayments ?? 0;
  const addressMismatch = billingAddressMismatch || avsFailed;
  if (addressMismatch) {
    signals.push({
      code: PaymentRiskSignalCode.ADDRESS,
      points: avsFailed ? 30 : 20,
      evidence: {
        country: billingCountry,
        ...facts.addressStates,
        ...(avsAddressFailed && { avsAddressFailed }),
        ...(avsZipFailed && { avsZipFailed }),
        ...(earlyAvsFailedPayments >= 2 && { earlyAvsFailedPayments }),
      },
    });
  }
  if (avsStreetOnlyFailed) {
    signals.push({
      code: PaymentRiskSignalCode.ADDRESS_STREET,
      points: 6,
      evidence: { avsAddressFailed: true },
    });
  }
  if (billingNameIssue) {
    signals.push({
      code: PaymentRiskSignalCode.BILLING_NAME,
      points: billingNameIssue === "business_word" ? 6 : 12,
      evidence: { billingNameIssue },
    });
  }
  const earlyPaidPurchases = facts.earlyPaidPurchases ?? 0;
  const rapidPaidPurchases = earlyRisingAttempts < 2 && earlyPaidPurchases >= 2;
  if (earlyRisingAttempts >= 2 || rapidPaidPurchases) {
    signals.push({
      code: PaymentRiskSignalCode.LADDER,
      points: rapidPaidPurchases ? 16 : earlyRisingAttempts >= 3 ? 26 : 20,
      evidence: {
        count: rapidPaidPurchases ? earlyPaidPurchases : earlyRisingAttempts,
        minutes: EARLY_PURCHASE_WINDOW_MINUTES,
        ...(rapidPaidPurchases && { rapidPaidPurchases }),
      },
    });
  }
  if (facts.sameCardRecovered) {
    signals.push({
      code: PaymentRiskSignalCode.SAME_CARD_RECOVERED,
      points: -10,
      evidence: {
        count: facts.sameCardRecovered,
        minutes: ATTEMPT_REVIEW_WINDOW_MINUTES,
      },
    });
  }
  if (usageCredits !== null && usageCredits <= LOW_USAGE_CREDITS) {
    signals.push({
      code: PaymentRiskSignalCode.LOW_USAGE,
      points: 8,
      evidence: { credits: usageCredits },
    });
  }
  const {
    paymentDelayMinutes,
    recentCardCount = 0,
    recentWhopAccountCount = 0,
    recentPaidCount = 0,
    processorBlockedAttempts = 0,
    differentCardholderNames = false,
    observedUsageCredits,
  } = facts;
  const lowObservedUsage =
    observedUsageCredits !== undefined &&
    observedUsageCredits <= LOW_USAGE_CREDITS;
  const fastRiskyPayment =
    elevatedProcessorRisk &&
    paymentDelayMinutes !== undefined &&
    paymentDelayMinutes <= 5 &&
    (recentDomain ||
      emailDisposable ||
      relatedAccounts >= 3 ||
      (ipCountry !== null && paymentCountryMismatch && lowObservedUsage));
  if (fastRiskyPayment) {
    signals.push({
      code: PaymentRiskSignalCode.FAST_PAYMENT,
      points: 15,
      evidence: { minutes: paymentDelayMinutes },
    });
  }
  // A later purchase (usageCredits is set only after an earlier paid purchase)
  // within a day of signup, with a failed address/ZIP check and no 3DS.
  if (
    avsFailed &&
    threeDsVerified === false &&
    usageCredits !== null &&
    paymentDelayMinutes !== undefined &&
    paymentDelayMinutes <= EARLY_UPSELL_WINDOW_MINUTES
  ) {
    signals.push({
      code: PaymentRiskSignalCode.EARLY_UPSELL,
      points: 10,
      evidence: { minutes: Math.round(paymentDelayMinutes) },
    });
  }
  const identityChanges =
    recentCardCount >= 2 ||
    recentWhopAccountCount >= 2 ||
    differentCardholderNames;
  if (identityChanges) {
    signals.push({
      code: PaymentRiskSignalCode.PAYMENT_IDENTITIES,
      points: differentCardholderNames ? 25 : 15,
      evidence: {
        cardCount: recentCardCount,
        differentCardholderNames,
        providerAccountCount: recentWhopAccountCount,
      },
    });
  }
  const globalCardholderNames = facts.globalCardholderNames ?? 0;
  const cardNameChurn = globalCardholderNames >= 2;
  if (cardNameChurn) {
    signals.push({
      code: PaymentRiskSignalCode.CARD_NAME_CHURN,
      points: globalCardholderNames >= 3 ? 35 : 25,
      evidence: { count: globalCardholderNames },
    });
  }
  const cardTesting = isCardTesting(facts);
  if (cardTesting) {
    signals.push({
      code: PaymentRiskSignalCode.CARD_TESTING,
      points: 40,
      evidence: {
        names: facts.cardholderNames24h ?? 0,
        failedAttempts: facts.failedAttempts24h ?? 0,
        hours: 24,
      },
    });
  }
  if (facts.differentWhopAccountNames) {
    signals.push({
      code: PaymentRiskSignalCode.WHOP_PROFILE_NAMES,
      points: 25,
      evidence: { providerAccountCount: recentWhopAccountCount },
    });
  }
  if (recentPaidCount >= 3 && !rapidPaidPurchases) {
    signals.push({
      code: PaymentRiskSignalCode.REPEATED_PAYMENTS,
      points: lowObservedUsage ? 20 : 10,
      evidence: {
        count: recentPaidCount,
        minutes: 15,
        credits: observedUsageCredits ?? null,
      },
    });
  }
  if (processorBlockedAttempts >= 2) {
    signals.push({
      code: PaymentRiskSignalCode.PROCESSOR_BLOCKS,
      points: 15,
      evidence: { count: processorBlockedAttempts },
    });
  }
  if (relatedAccounts > 0) {
    signals.push({
      code: PaymentRiskSignalCode.RELATED_ACCOUNTS,
      points: Math.min(relatedAccounts * 2, 8),
      evidence: { count: relatedAccounts },
    });
  }
  if (priorRefunds > 0) {
    signals.push({
      code: PaymentRiskSignalCode.PRIOR_REFUNDS,
      points: Math.min(priorRefunds * 2, 6),
      evidence: { count: priorRefunds },
    });
  }
  if (priorDisputes > 0) {
    signals.push({
      code: PaymentRiskSignalCode.PRIOR_DISPUTES,
      points: Math.min(priorDisputes * 5, 15),
      evidence: { count: priorDisputes },
    });
  }
  if (priorLostFraudDisputes > 0) {
    signals.push({
      code: PaymentRiskSignalCode.CONFIRMED_FRAUD,
      points: 20,
      evidence: { count: priorLostFraudDisputes },
    });
  }
  const { firstPeriodSubscription } = facts;
  const unusedSubscriptionPack =
    firstPeriodSubscription !== undefined &&
    firstPeriodSubscription.usedCredits <
      firstPeriodSubscription.grantedCredits * UNUSED_SUBSCRIPTION_USAGE_RATIO;
  if (unusedSubscriptionPack) {
    signals.push({
      code: PaymentRiskSignalCode.PACK_UNUSED_SUBSCRIPTION,
      points: UNUSED_SUBSCRIPTION_PACK_POINTS,
      evidence: {
        usedCredits:
          Math.round(firstPeriodSubscription.usedCredits * 100) / 100,
        grantedCredits: firstPeriodSubscription.grantedCredits,
        usedPercent:
          Math.round(
            (firstPeriodSubscription.usedCredits /
              firstPeriodSubscription.grantedCredits) *
              1000,
          ) / 10,
        subscriptionPaymentId: firstPeriodSubscription.subscriptionPaymentId,
      },
    });
  }
  const score = Math.max(
    0,
    Math.min(
      100,
      signals.reduce((total, signal) => total + signal.points, 0),
    ),
  );
  // Address evidence still contributes to review. It can contribute to CLEAR
  // only when the processor explicitly failed both checks on this payment.
  // The unused-plan pack rule is CLEAR on its own and never feeds fraud CLEAR.
  const packPoints = unusedSubscriptionPack
    ? UNUSED_SUBSCRIPTION_PACK_POINTS
    : 0;
  const scoreForClear = bothAvsChecksFailed
    ? Math.max(
        0,
        Math.min(
          100,
          signals.reduce((total, { points }) => total + points, 0) - packPoints,
        ),
      )
    : signals.reduce(
        (total, { code, points }) =>
          code === PaymentRiskSignalCode.ADDRESS ||
          code === PaymentRiskSignalCode.ADDRESS_STREET ||
          code === PaymentRiskSignalCode.EARLY_UPSELL ||
          code === PaymentRiskSignalCode.PACK_UNUSED_SUBSCRIPTION
            ? total
            : total + points,
        0,
      );
  const immediateEscalation =
    (processorScore ?? 0) >= 65 &&
    threeDsVerified === false &&
    ipCountry !== null &&
    paymentCountryMismatch &&
    bothAvsChecksFailed &&
    earlyRisingAttempts >= 2 &&
    usageCredits !== null &&
    usageCredits <= LOW_USAGE_CREDITS;
  const repeatedVerificationFailure =
    bothAvsChecksFailed &&
    earlyAvsFailedPayments >= 2 &&
    earlyPaidPurchases >= 3 &&
    crossContinent &&
    (billingNameIssue === "placeholder" || billingNameIssue === "city") &&
    threeDsVerified === false;
  const fraudClear =
    cardTesting ||
    (scoreForClear >= 95 &&
      (immediateEscalation ||
        repeatedVerificationFailure ||
        (highProcessorRisk &&
          ((priorLostFraudDisputes > 0 &&
            (bothAvsChecksFailed || earlyRisingAttempts >= 2)) ||
            (threeDsVerified === false &&
              ipCountry !== null &&
              paymentCountryMismatch &&
              bothAvsChecksFailed &&
              earlyRisingAttempts >= 3)))));
  const clear = fraudClear || unusedSubscriptionPack;
  const needsIdentityReview =
    score >= 50 ||
    cardNameChurn ||
    differentCardholderNames ||
    facts.differentWhopAccountNames === true ||
    fastRiskyPayment ||
    (elevatedProcessorRisk &&
      (recentWhopAccountCount >= 2 ||
        (recentPaidCount >= 3 && identityChanges)));
  const level = clear
    ? PaymentRiskLevel.CLEAR
    : needsIdentityReview
      ? PaymentRiskLevel.HIGH_UNCLEAR
      : PaymentRiskLevel.LOW;
  const action = clear
    ? PaymentRiskAction.REFUND_REVIEW
    : level === PaymentRiskLevel.HIGH_UNCLEAR
      ? PaymentRiskAction.IDENTITY_REVIEW
      : PaymentRiskAction.NONE;
  return {
    score,
    level,
    action,
    signals,
    clearReason: fraudClear
      ? "fraud"
      : unusedSubscriptionPack
        ? "unusedSubscriptionPack"
        : null,
  };
}

export function assessmentSignalLabel(
  signal: PaymentRiskSignal,
  locale: CountryLanguage,
): string {
  return scopedTranslation.scopedT(locale).t(signal.code);
}

/** Country suffixes used broadly as generic domains carry little geographic evidence. */
const genericCountrySuffixes = new Set([
  "AI",
  "AM",
  "CC",
  "CO",
  "FM",
  "GG",
  "IO",
  "LY",
  "ME",
  "NU",
  "TO",
  "TV",
  "VC",
  "WS",
]);

export function emailDomainCountry(emailDomain: string): string | null {
  const suffix = emailDomain.includes(".")
    ? knownCountry(emailDomain.split(".").at(-1))
    : null;
  if (!suffix || genericCountrySuffixes.has(suffix)) {
    return null;
  }
  return suffix === "UK" ? "GB" : suffix === "EU" ? null : suffix;
}
