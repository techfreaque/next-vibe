import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { z } from "zod";

import type { IpNetwork } from "@/leads/geo/asn/network-type";
import { ProductIds, productsRepository } from "@/products/repository-client";

import { decimalToMinor } from "../money";
import {
  ATTEMPT_REVIEW_WINDOW_MINUTES,
  checkoutIdentitiesSchema,
  isCardTesting,
  lowerAfterInsufficientFundsSchema,
  type PaymentAttemptAmount,
  purchaseClusterSchema,
  RAPID_CARD_MIN_CARDS,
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

/** Whop's merged address check, also derived for Stripe. */
export const avsCheckSchema = z.enum([
  "PASS",
  "PARTIAL",
  "FAIL",
  "UNAVAILABLE",
  "UNCHECKED",
]);
export type AvsCheck = z.infer<typeof avsCheckSchema>;

/** Card evidence of the plan's first payment, read for a pack on that plan. */
const planPaymentEvidenceSchema = z.object({
  threeDsVerified: z.boolean().nullable(),
  avsCheck: avsCheckSchema.nullable(),
  cardCountry: z.string().nullable(),
  billingCountry: z.string().nullable(),
  ipCountry: z.string().nullable(),
  processorScore: z.number().nullable(),
});
export type PlanPaymentEvidence = z.infer<typeof planPaymentEvidenceSchema>;

export const paymentRiskFactsSchema = z.object({
  purchaseCluster: purchaseClusterSchema.optional(),
  scriptSignup: z.object({ hostingNetwork: z.boolean() }).optional(),
  cardholderNameMismatch: z.boolean().optional(),
  accountCardholderNameMatches: z.boolean().optional(),
  distinctCards24h: z.number().int().nonnegative().optional(),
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
  avsCheck: avsCheckSchema.optional(),
  billingNameIssue: z.enum(["placeholder", "city", "business_word"]).optional(),
  addressStates: z
    .object({
      state: z.string().nullable(),
      zipState: z.string().nullable(),
      cityState: z.string().nullable(),
    })
    .optional(),
  sameAmountAfterInsufficientFunds: z.number().int().positive().optional(),
  lowerAfterInsufficientFunds: lowerAfterInsufficientFundsSchema.optional(),
  rapidCardCount: z.number().int().min(RAPID_CARD_MIN_CARDS).optional(),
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
  cardBillingCountries: z.number().int().nonnegative().optional(),
  checkoutIdentities: checkoutIdentitiesSchema.optional(),
  failedAttempts24h: z.number().int().nonnegative().optional(),
  cardholderNames24h: z.number().int().nonnegative().optional(),
  recentWhopAccountCount: z.number().nonnegative().optional(),
  recentPaidCount: z.number().nonnegative().optional(),
  processorBlockedAttempts: z.number().nonnegative().optional(),
  hardFraudDeclines: z.number().int().nonnegative().optional(),
  observedUsageCredits: z.number().nonnegative().optional(),
  relatedAccounts: z.number(),
  /** Linked by the same card or device only, never by a shared network. */
  strongRelatedAccounts: z.number().int().nonnegative().optional(),
  priorRefunds: z.number(),
  priorDisputes: z.number(),
  priorLostFraudDisputes: z.number(),
  /**
   * Set only for a credit pack bought while the account's first paid
   * subscription period runs (no renewal, upgrade or plan switch yet).
   */
  firstPeriodSubscription: z
    .object({
      /** Usage between the plan's credit grant and the pack payment. */
      usedCredits: z.number().nonnegative(),
      grantedCredits: z.number().positive(),
      packCredits: z.number().positive(),
      subscriptionPaymentId: z.string(),
      grantedAt: z.string(),
      paidAt: z.string(),
      plan: planPaymentEvidenceSchema.optional(),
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

export const LOW_USAGE_CREDITS = 25;

const HIGH_RISK_MIN_EUR_MINOR = 9_000;
const proMonthlyPrices =
  productsRepository.getProductDefinitions()[ProductIds.SUBSCRIPTION_PRO]
    .priceByCountry;

/** Compare regional checkout prices on the same scale as the EUR catalogue. */
export function isExpensiveRiskOffer(
  productId: ProductIds | null,
  prices: readonly PaymentAttemptAmount[],
): boolean {
  if (
    productId === ProductIds.SUBSCRIPTION_PRO ||
    productId === ProductIds.SUBSCRIPTION_ULTRA
  ) {
    return true;
  }
  const eurPro = decimalToMinor(proMonthlyPrices.DE.price) ?? 0;
  return prices.some(({ amountMinor, currency }) => {
    const region = Object.values(proMonthlyPrices).find(
      (price) => price.currency === currency.toUpperCase(),
    );
    const regionalPro = region && decimalToMinor(region.price);
    return (
      !!regionalPro &&
      amountMinor * eurPro >= HIGH_RISK_MIN_EUR_MINOR * regionalPro
    );
  });
}

export function isHighRiskOfferNetwork(kind: IpNetwork["kind"]): boolean {
  return kind === "vpn" || kind === "proxy" || kind === "hosting";
}

/**
 * A plan bought by an account this young with no usage is refused before
 * capture on any network (2026-12-25: two Ultra plans from residential
 * networks, 30 s after signup, 0 credits used). 30-day backtest: 15 paid
 * Pro/Ultra purchases, 14 of them younger than this and all refunded.
 */
export const FRESH_ACCOUNT_PLAN_MINUTES = 120;

export function isFreshAccountPlanOffer(
  productId: ProductIds | null,
  accountAgeMinutes: number | null | undefined,
): boolean {
  return (
    (productId === ProductIds.SUBSCRIPTION_PRO ||
      productId === ProductIds.SUBSCRIPTION_ULTRA) &&
    accountAgeMinutes !== null &&
    accountAgeMinutes !== undefined &&
    accountAgeMinutes <= FRESH_ACCOUNT_PLAN_MINUTES
  );
}

/** Decline-only policy evaluated before capture. */
export function mustDeclineHighRiskOffer({
  productId,
  prices,
  networks,
  usageCredits,
  accountAgeMinutes,
}: {
  productId: ProductIds | null;
  prices: readonly PaymentAttemptAmount[];
  networks: readonly IpNetwork["kind"][];
  usageCredits: number | null;
  accountAgeMinutes?: number | null;
}): boolean {
  return (
    usageCredits !== null &&
    usageCredits <= LOW_USAGE_CREDITS &&
    (networks.some(isHighRiskOfferNetwork) ||
      isFreshAccountPlanOffer(productId, accountAgeMinutes)) &&
    isExpensiveRiskOffer(productId, prices)
  );
}

export const EARLY_UPSELL_WINDOW_MINUTES = 24 * 60;
/**
 * Unused-plan pack rule (Max 2026-12-18): a card pack bought while the
 * plan's credits are used below this share is a candidate.
 * - The plan's payment passed 3D Secure and the address check: never
 *   refunded automatically (logged only).
 * - A strong fraud factor (see unusedPlanPackFactors): refunded at pay time.
 * - Otherwise plan + pack credits used below the share 24 h after the pack
 *   payment open the refund case.
 */
export const UNUSED_SUBSCRIPTION_USAGE_RATIO = 0.1;
export const UNUSED_SUBSCRIPTION_CHECK_DELAY_MS = 24 * 3_600_000;
export const UNUSED_PLAN_PACK_PROCESSOR_RISK = 30;
export const MISSING_EVIDENCE_POINTS = 50;
export const PAYMENT_RISK_SCORE_MAX = 100;
export const PAYMENT_RISK_RULES_VERSION = 22;

/**
 * Pure ASCII consonant-only street line (e.g. "hzbx"): no vowels, no digits,
 * no spaces. Non-ASCII scripts (CJK, Cyrillic, etc.) are untouched.
 */
export function isGibberishBillingAddress(
  line1: string | null | undefined,
): boolean {
  const trimmed = line1?.trim() ?? "";
  return /^[a-zA-Z]{3,}$/u.test(trimmed) && !/[aeiouy]/iu.test(trimmed);
}

/** At least one processor or billing/verification input was observed. */
export function hasPaymentEvidence(
  facts: Pick<
    PaymentRiskFacts,
    | "processorScore"
    | "processorRiskLevel"
    | "threeDsVerified"
    | "avsCheck"
    | "cardCountry"
    | "billingCountry"
    | "avsAddressFailed"
    | "avsZipFailed"
  >,
): boolean {
  return (
    facts.processorScore !== null ||
    facts.processorRiskLevel !== null ||
    facts.threeDsVerified !== null ||
    facts.avsCheck !== undefined ||
    facts.cardCountry !== null ||
    facts.billingCountry !== null ||
    facts.avsAddressFailed !== undefined ||
    facts.avsZipFailed !== undefined
  );
}

export function missingEvidenceSignal(
  evidence: PaymentRiskSignal["evidence"] = { missingPaymentEvidence: true },
): PaymentRiskSignal {
  return {
    code: PaymentRiskSignalCode.MISSING_EVIDENCE,
    points: MISSING_EVIDENCE_POINTS,
    evidence,
  };
}

/**
 * Refuse a card credit-pack checkout before capture when the account is still
 * in its first paid plan period with < 10% of plan credits used, the plan was
 * not 3DS+AVS verified, and a strong risk factor is already known.
 */
export function shouldRefuseUnusedPlanPackCheckout({
  firstPeriodSubscription,
  relatedAccounts,
  recentWhopAccountCount = 0,
  recentCardCount = 0,
  accountIpCountry,
  checkoutIpCountry,
}: {
  firstPeriodSubscription: PaymentRiskFacts["firstPeriodSubscription"];
  relatedAccounts: number;
  recentWhopAccountCount?: number;
  recentCardCount?: number;
  accountIpCountry: string | null;
  checkoutIpCountry: string | null;
}): boolean {
  if (
    !firstPeriodSubscription ||
    firstPeriodSubscription.usedCredits >=
      firstPeriodSubscription.grantedCredits * UNUSED_SUBSCRIPTION_USAGE_RATIO
  ) {
    return false;
  }
  const plan = firstPeriodSubscription.plan;
  if (isVerifiedPlanPayment(plan)) {
    return false;
  }
  if (
    relatedAccounts > 0 ||
    hasOtherBuyerAccounts(recentWhopAccountCount, recentCardCount)
  ) {
    return true;
  }
  if ((plan?.processorScore ?? 0) >= UNUSED_PLAN_PACK_PROCESSOR_RISK) {
    return true;
  }
  const countries = new Set(
    [
      plan?.cardCountry,
      plan?.billingCountry,
      plan?.ipCountry,
      accountIpCountry,
      checkoutIpCountry,
    ].flatMap((value) => {
      const code = countryOf(value);
      return code ? [code] : [];
    }),
  );
  return countries.size > 1;
}

/** Several provider profiles and several cards behind one account. */
function hasOtherBuyerAccounts(
  recentWhopAccountCount: number,
  recentCardCount: number,
): boolean {
  return recentWhopAccountCount >= 2 && recentCardCount >= 2;
}

export const unusedPlanPackFactors = [
  "noThreeDs",
  "addressCheck",
  "countryMismatch",
  "processorRisk",
  "relatedAccounts",
  "otherBuyerAccounts",
] as const;
export type UnusedPlanPackFactor = (typeof unusedPlanPackFactors)[number];

/**
 * Factors that alone refund at pay time. A missing 3D Secure and a failed or
 * unavailable address check are common on genuine payments (2026-12-18
 * backtest: a heavy repeat buyer had both), so they only add evidence.
 */
const strongUnusedPlanPackFactors: ReadonlySet<UnusedPlanPackFactor> = new Set([
  "countryMismatch",
  "processorRisk",
  "relatedAccounts",
  "otherBuyerAccounts",
]);

const factorList = z
  .string()
  .transform((value) =>
    value
      .split(",")
      .filter((factor): factor is UnusedPlanPackFactor =>
        unusedPlanPackFactors.some((known) => known === factor),
      ),
  );

export const unusedPackCandidateSchema = z.object({
  subscriptionPaymentId: z.string(),
  grantedCredits: z.number().positive(),
  packCredits: z.number().positive(),
  grantedAt: z.string(),
  paidAt: z.string(),
  /** Comma-separated UnusedPlanPackFactor values. */
  factors: factorList.optional(),
  /** Plan paid with 3D Secure and a passed address check: log only. */
  exempt: z.boolean().optional(),
  /** A strong factor: refund at pay time, without the 24 h wait. */
  refundNow: z.boolean().optional(),
  decision: z.enum(["refund", "dropped"]).optional(),
});
export type UnusedPackCandidate = z.infer<typeof unusedPackCandidateSchema>;

/** The candidate an assessment recorded at pack pay time, if any. */
export function unusedPackCandidate(
  signals: readonly PaymentRiskSignal[],
): UnusedPackCandidate | null {
  const signal = signals.find(
    ({ code }) => code === PaymentRiskSignalCode.PACK_UNUSED_SUBSCRIPTION,
  );
  const parsed = unusedPackCandidateSchema.safeParse(signal?.evidence);
  return parsed.success ? parsed.data : null;
}

function weakAddress(check: AvsCheck | null | undefined): boolean {
  return check === "FAIL" || check === "PARTIAL" || check === "UNAVAILABLE";
}

function countryOf(value: string | null | undefined): string | null {
  return knownCountry(value);
}

/** Factors for a pack on an unused plan; missing evidence fires none. */
export function unusedPlanPackFactorsFor(
  facts: PaymentRiskFacts,
): UnusedPlanPackFactor[] {
  const plan = facts.firstPeriodSubscription?.plan;
  const factors: UnusedPlanPackFactor[] = [];
  if (facts.threeDsVerified === false || plan?.threeDsVerified === false) {
    factors.push("noThreeDs");
  }
  if (weakAddress(facts.avsCheck) || weakAddress(plan?.avsCheck)) {
    factors.push("addressCheck");
  }
  const countries = new Set(
    [
      facts.cardCountry,
      facts.billingCountry,
      facts.checkoutIpCountry ?? facts.accountIpCountry,
      plan?.cardCountry,
      plan?.billingCountry,
      plan?.ipCountry,
    ].flatMap((value) => {
      const code = countryOf(value);
      return code ? [code] : [];
    }),
  );
  if (countries.size > 1) {
    factors.push("countryMismatch");
  }
  if (
    Math.max(facts.processorScore ?? 0, plan?.processorScore ?? 0) >=
    UNUSED_PLAN_PACK_PROCESSOR_RISK
  ) {
    factors.push("processorRisk");
  }
  if (facts.relatedAccounts > 0) {
    factors.push("relatedAccounts");
  }
  if (
    hasOtherBuyerAccounts(
      facts.recentWhopAccountCount ?? 0,
      facts.recentCardCount ?? 0,
    )
  ) {
    factors.push("otherBuyerAccounts");
  }
  return factors;
}

/** Max's exception: the plan's payment passed 3D Secure and the address check. */
export function isVerifiedPlanPayment(
  plan: PlanPaymentEvidence | undefined,
): boolean {
  return plan?.threeDsVerified === true && plan.avsCheck === "PASS";
}

/**
 * Stolen-card pattern on one payment: card, billing and IP country all known
 * and all different, without 3D Secure.
 */
export function isStolenCardPayment(
  facts: Pick<
    PaymentRiskFacts,
    | "threeDsVerified"
    | "cardCountry"
    | "billingCountry"
    | "checkoutIpCountry"
    | "accountIpCountry"
  >,
): boolean {
  const countries = [
    countryOf(facts.cardCountry),
    countryOf(facts.billingCountry),
    countryOf(facts.checkoutIpCountry ?? facts.accountIpCountry),
  ];
  return (
    facts.threeDsVerified === false &&
    countries.every((code) => code !== null) &&
    new Set(countries).size === 3
  );
}

/**
 * A barely used account pays without 3D Secure from another country than its
 * card or billing address. Alone this is common among honest buyers: it only
 * qualifies the two stolen-card patterns below.
 */
function isUnverifiedForeignPurchase(
  facts: Pick<PaymentRiskFacts, "threeDsVerified" | "observedUsageCredits">,
  foreignToIp: boolean,
): boolean {
  return (
    foreignToIp &&
    facts.threeDsVerified === false &&
    facts.observedUsageCredits !== undefined &&
    facts.observedUsageCredits <= LOW_USAGE_CREDITS
  );
}

/**
 * A new account pays without 3D Secure with a card issued in another country
 * than its billing address. Honest buyers with such a card had used the
 * account for days before they paid.
 */
function isForeignCardOnNewAccount(
  facts: Pick<
    PaymentRiskFacts,
    "threeDsVerified" | "cardCountry" | "billingCountry" | "paymentDelayMinutes"
  >,
): boolean {
  const card = countryOf(facts.cardCountry);
  const billing = countryOf(facts.billingCountry);
  return (
    facts.threeDsVerified === false &&
    card !== null &&
    billing !== null &&
    card !== billing &&
    facts.paymentDelayMinutes !== undefined &&
    facts.paymentDelayMinutes <= FRESH_ACCOUNT_PLAN_MINUTES
  );
}

/** Typing errors change one address: three with a second identity do not. */
const CHECKOUT_IDENTITY_MIN_ADDRESSES = 3;

function hasChangingBuyer(
  entered: PaymentRiskFacts["checkoutIdentities"],
): entered is NonNullable<PaymentRiskFacts["checkoutIdentities"]> {
  return (
    entered !== undefined &&
    entered.addresses >= CHECKOUT_IDENTITY_MIN_ADDRESSES &&
    (entered.names >= 2 || entered.countries >= 2)
  );
}

/** Provider-agnostic scoring. Missing evidence cannot fire a signal. */
// The score floor is for this corroborated pattern only. The first card's
// score may be unknown until Whop supplies an authorization.
export const SCRIPT_CARD_RISK_FLOOR = 65;

export function isScriptCardAbuse({
  scriptSignup,
  processorScore,
  threeDsVerified,
  distinctCards24h,
  failedAttempts24h,
  cardholderNames24h,
}: Pick<
  PaymentRiskFacts,
  | "scriptSignup"
  | "processorScore"
  | "threeDsVerified"
  | "distinctCards24h"
  | "failedAttempts24h"
  | "cardholderNames24h"
>): boolean {
  const cards = distinctCards24h ?? 0;
  return (
    scriptSignup?.hostingNetwork === true &&
    (processorScore ?? 0) >= SCRIPT_CARD_RISK_FLOOR &&
    (cards >= RAPID_CARD_MIN_CARDS ||
      (cards >= 2 &&
        (cardholderNames24h ?? 0) >= 2 &&
        (failedAttempts24h ?? 0) > 0 &&
        threeDsVerified !== true))
  );
}

export function scorePaymentRisk(
  facts: PaymentRiskFacts,
): PaymentRiskAssessment {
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
  if (!hasPaymentEvidence(facts)) {
    signals.push(missingEvidenceSignal());
  }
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
  // The bank compares the billing address with the address it holds for the
  // card. A card issued in another country than the billing address cannot
  // match (a Singapore card billed in India, T-232 2026-12-25: 8 + 12 + 30 =
  // 50 voided a first $8 plan); that difference is already scored as the
  // payment-country signal, so a failed check adds nothing there.
  const avsComparable =
    cardCountry === null ||
    billingCountry === null ||
    cardCountry === billingCountry;
  const avsScored = avsFailed && avsComparable;
  const addressMismatch = billingAddressMismatch || avsScored;
  if (addressMismatch) {
    signals.push({
      code: PaymentRiskSignalCode.ADDRESS,
      points: avsScored ? 30 : 20,
      evidence: {
        country: billingCountry,
        ...facts.addressStates,
        ...(avsAddressFailed && { avsAddressFailed }),
        ...(avsZipFailed && { avsZipFailed }),
        ...(earlyAvsFailedPayments >= 2 && { earlyAvsFailedPayments }),
      },
    });
  }
  if (avsStreetOnlyFailed && avsComparable) {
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
  if (facts.sameAmountAfterInsufficientFunds) {
    signals.push({
      code: PaymentRiskSignalCode.SAME_AMOUNT_AFTER_INSUFFICIENT_FUNDS,
      points: -18,
      evidence: {
        count: facts.sameAmountAfterInsufficientFunds,
        minutes: ATTEMPT_REVIEW_WINDOW_MINUTES,
      },
    });
  } else if (facts.sameCardRecovered) {
    signals.push({
      code: PaymentRiskSignalCode.SAME_CARD_RECOVERED,
      points: -10,
      evidence: {
        count: facts.sameCardRecovered,
        minutes: ATTEMPT_REVIEW_WINDOW_MINUTES,
      },
    });
  }
  const lower = facts.lowerAfterInsufficientFunds;
  if (lower) {
    signals.push({
      code: PaymentRiskSignalCode.LOWER_AFTER_INSUFFICIENT_FUNDS,
      points:
        16 +
        Math.min(18, 6 * (Math.max(1, lower.cards) + lower.higherAmounts - 2)),
      evidence: lower,
    });
  }
  if (facts.rapidCardCount) {
    signals.push({
      code: PaymentRiskSignalCode.RAPID_CARDS,
      points: 18,
      evidence: {
        count: facts.rapidCardCount,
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
  const unverifiedForeignPurchase = isUnverifiedForeignPurchase(
    facts,
    ipCountry !== null && paymentCountryMismatch,
  );
  const strongRelatedAccounts = facts.strongRelatedAccounts ?? 0;
  const cardBillingCountries = facts.cardBillingCountries ?? 0;
  const sharedCardRing =
    unverifiedForeignPurchase &&
    (cardNameChurn || cardBillingCountries >= 2) &&
    strongRelatedAccounts > 0;
  if (sharedCardRing) {
    signals.push({
      code: PaymentRiskSignalCode.SHARED_CARD_RING,
      points: 40,
      evidence: {
        count: globalCardholderNames,
        countries: cardBillingCountries,
        accounts: strongRelatedAccounts,
      },
    });
  }
  const { checkoutIdentities } = facts;
  const changingBuyer =
    unverifiedForeignPurchase && hasChangingBuyer(checkoutIdentities);
  if (changingBuyer) {
    signals.push({
      code: PaymentRiskSignalCode.CHANGING_BUYER,
      points: 40,
      evidence: {
        ...checkoutIdentities,
        minutes: ATTEMPT_REVIEW_WINDOW_MINUTES,
      },
    });
  }
  const stolenCardRun =
    unverifiedForeignPurchase &&
    facts.rapidCardCount !== undefined &&
    (facts.hardFraudDeclines ?? 0) > 0;
  if (stolenCardRun) {
    signals.push({
      code: PaymentRiskSignalCode.STOLEN_CARD_RUN,
      points: 40,
      evidence: {
        count: facts.rapidCardCount ?? 0,
        minutes: ATTEMPT_REVIEW_WINDOW_MINUTES,
        fraudDeclines: facts.hardFraudDeclines ?? 0,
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
  // Unused-plan pack: a pack while the plan's own credits are used below 10%.
  // Verified plan payment: log only. A strong factor: CLEAR and refunded at
  // pay time. Otherwise a 0-point candidate that is only recorded: weak evidence alone
  // (no 3D Secure, address check) never refunds, a genuine buyer shows it too.
  const { firstPeriodSubscription } = facts;
  let unusedPlanPackClear = false;
  if (
    firstPeriodSubscription &&
    firstPeriodSubscription.usedCredits <
      firstPeriodSubscription.grantedCredits * UNUSED_SUBSCRIPTION_USAGE_RATIO
  ) {
    const factors = unusedPlanPackFactorsFor(facts);
    const exempt = isVerifiedPlanPayment(firstPeriodSubscription.plan);
    unusedPlanPackClear =
      !exempt &&
      factors.some((factor) => strongUnusedPlanPackFactors.has(factor));
    signals.push({
      code: PaymentRiskSignalCode.PACK_UNUSED_SUBSCRIPTION,
      points: unusedPlanPackClear ? 40 : 0,
      evidence: {
        subscriptionPaymentId: firstPeriodSubscription.subscriptionPaymentId,
        grantedCredits: firstPeriodSubscription.grantedCredits,
        packCredits: firstPeriodSubscription.packCredits,
        grantedAt: firstPeriodSubscription.grantedAt,
        paidAt: firstPeriodSubscription.paidAt,
        usedCredits:
          Math.round(firstPeriodSubscription.usedCredits * 100) / 100,
        factors: factors.join(","),
        ...(exempt && { exempt }),
        ...(unusedPlanPackClear && { refundNow: true }),
      },
    });
  }
  const stolenCard = isStolenCardPayment(facts);
  if (stolenCard) {
    signals.push({
      code: PaymentRiskSignalCode.STOLEN_CARD,
      points: 40,
      evidence: {
        cardCountry,
        billingCountry,
        ipCountry,
      },
    });
  }
  const foreignCardOnNewAccount = isForeignCardOnNewAccount(facts);
  if (foreignCardOnNewAccount) {
    signals.push({
      code: PaymentRiskSignalCode.FOREIGN_CARD_NEW_ACCOUNT,
      points: 40,
      evidence: {
        cardCountry,
        billingCountry,
        minutes: Math.round(paymentDelayMinutes ?? 0),
      },
    });
  }
  if (facts.purchaseCluster) {
    signals.push({
      code: PaymentRiskSignalCode.PURCHASE_CLUSTER,
      points: 100,
      evidence: facts.purchaseCluster,
    });
  }
  const scriptCardAbuse = isScriptCardAbuse(facts);
  if (facts.scriptSignup) {
    signals.push({
      code: PaymentRiskSignalCode.SCRIPT_SIGNUP,
      points: 0,
      evidence: facts.scriptSignup,
    });
  }
  if (scriptCardAbuse) {
    signals.push({
      code: PaymentRiskSignalCode.SCRIPT_CARD_ABUSE,
      points: 100,
      evidence: {
        cards: facts.distinctCards24h ?? 0,
        names: facts.cardholderNames24h ?? 0,
        failedAttempts: facts.failedAttempts24h ?? 0,
      },
    });
  }
  const score = Math.max(
    0,
    Math.min(
      PAYMENT_RISK_SCORE_MAX,
      signals.reduce((total, signal) => total + signal.points, 0),
    ),
  );
  // The new retry signals guide review. CLEAR still requires the existing
  // corroboration without the review-only increases or stronger retry discount.
  const scoreForClear = signals.reduce((total, { code, points }) => {
    if (code === PaymentRiskSignalCode.SAME_AMOUNT_AFTER_INSUFFICIENT_FUNDS) {
      return total - 10;
    }
    if (
      code === PaymentRiskSignalCode.LOWER_AFTER_INSUFFICIENT_FUNDS ||
      code === PaymentRiskSignalCode.RAPID_CARDS ||
      (!bothAvsChecksFailed &&
        (code === PaymentRiskSignalCode.ADDRESS ||
          code === PaymentRiskSignalCode.ADDRESS_STREET ||
          code === PaymentRiskSignalCode.EARLY_UPSELL))
    ) {
      return total;
    }
    return total + points;
  }, 0);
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
  const clear =
    foreignCardOnNewAccount ||
    scriptCardAbuse ||
    facts.purchaseCluster !== undefined ||
    cardTesting ||
    sharedCardRing ||
    changingBuyer ||
    stolenCardRun ||
    stolenCard ||
    unusedPlanPackClear ||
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
  const independentlyNeedsIdentityReview =
    score >= 50 ||
    cardNameChurn ||
    differentCardholderNames ||
    facts.differentWhopAccountNames === true ||
    fastRiskyPayment ||
    (elevatedProcessorRisk &&
      (recentWhopAccountCount >= 2 ||
        (recentPaidCount >= 3 && identityChanges)));
  if (facts.cardholderNameMismatch) {
    signals.push({
      code: PaymentRiskSignalCode.CARDHOLDER_NAME_MISMATCH,
      points: 0,
      evidence: {
        reviewOnly: !independentlyNeedsIdentityReview && !clear,
        ...(facts.accountCardholderNameMatches !== undefined && {
          accountNameMatches: facts.accountCardholderNameMatches,
        }),
      },
    });
  }
  const level = clear
    ? PaymentRiskLevel.CLEAR
    : independentlyNeedsIdentityReview || facts.cardholderNameMismatch
      ? PaymentRiskLevel.HIGH_UNCLEAR
      : PaymentRiskLevel.LOW;
  const action = clear
    ? PaymentRiskAction.REFUND_REVIEW
    : level === PaymentRiskLevel.HIGH_UNCLEAR
      ? PaymentRiskAction.IDENTITY_REVIEW
      : PaymentRiskAction.NONE;
  return { score, level, action, signals };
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
