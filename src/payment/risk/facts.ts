import "server-only";

import {
  and,
  countDistinct,
  desc,
  eq,
  gte,
  inArray,
  lt,
  lte,
  ne,
  or,
  sql,
} from "drizzle-orm";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { QueryResultRow } from "pg";
import { z } from "zod";

import { getInternalMailLocale } from "@/messenger/internal-mail-locale";
import {
  getTierCredits,
  getTierProductForPlan,
} from "@/products/repository-client";
import {
  emailDomain,
  isDisposableEmailDomain,
} from "@/user/public/signup/email-identity";

import { paymentDisputes, paymentRefunds, paymentTransactions } from "../db";
import {
  CheckoutMode,
  DisputeStatus,
  PaymentProvider,
  PaymentStatus,
  RefundStatus,
} from "../enum";
import { scopedTranslation as mailTranslation } from "../i18n";
import { decimalToMinor } from "../money";
import type { WebhookEvent } from "../providers/types";
import { attemptActivityDate, loadPaymentAttemptActivity } from "./activity";
import type { PaymentAttemptAmount } from "./attempt-activity";
import { paymentAttemptActivitySchema } from "./attempt-activity";
import {
  ATTEMPT_REVIEW_WINDOW_MINUTES,
  type PaymentAttemptActivity,
  summarizeCheckoutIdentities,
} from "./attempt-rules";
import { areSamePersonNames, isAccountOwnName } from "./card-identity/names";
import { resolveRelatedCardPaymentAnchors } from "./card-identity/resolver";
import { cardIdentityKey } from "./card-identity/whop";
import { paymentRiskAssessments } from "./db";
import {
  PaymentRiskAction,
  PaymentRiskLevel,
  PaymentRiskSignalCode,
} from "./enum";
import { scopedTranslation as riskTranslation } from "./i18n";
import {
  PRE_CAPTURE_SNAPSHOT_METADATA_KEY,
  type PreCaptureSnapshot,
} from "./pre-capture-snapshot";
import {
  type CardPaymentEvidence,
  isCardPaymentMethod,
  loadWhopEvidence,
  paymentEvidenceDate,
} from "./provider-evidence";
import {
  loadBillingCountries,
  loadCreditUsageBefore,
  loadEarlyPurchaseActivity,
  loadFirstPeriodSubscription,
  resolveCheckoutCountry,
} from "./repository";
import {
  emailDomainCountry,
  knownCountry,
  PAYMENT_RISK_RULES_VERSION,
  PAYMENT_RISK_SCORE_MAX,
  type PaymentRiskAssessment,
  type PaymentRiskFacts,
  scorePaymentRisk,
  unusedPackCandidate,
} from "./rules";
import { loadScriptSignup } from "./signup-evidence";
import { usAddressMismatch, usAddressStates } from "./us-address";
import { loadAccountWhopMethodAttempts } from "./whop-attempts";

type Payment = typeof paymentTransactions.$inferSelect;
type CardProvider = typeof PaymentProvider.WHOP | typeof PaymentProvider.STRIPE;

const PAID_STATUSES = [PaymentStatus.SUCCEEDED, PaymentStatus.REFUNDED];
const DAY_MS = 86400_000;
const REVIEW_WINDOW_MS = ATTEMPT_REVIEW_WINDOW_MINUTES * 60_000;

const paymentOfferSchema = z.object({
  type: z.string().nullish(),
  planId: z.string().nullish(),
});

function planCredits(planId: string | null): number | null {
  const tier = planId === null ? null : getTierProductForPlan(planId);
  return tier ? getTierCredits(tier) : null;
}

/** A move to a higher tier or a pack purchase after an earlier paid purchase. */
async function hasExistingCreditsPurchase(
  payment: Payment,
  userId: string,
  paidAt: Date,
): Promise<boolean> {
  const parsed = paymentOfferSchema.safeParse(payment.metadata);
  const offer = parsed.success ? parsed.data : null;
  const pack =
    offer?.type === "credit_pack" ||
    ((offer?.type ?? null) === null && payment.mode === CheckoutMode.PAYMENT);
  const offerCredits = planCredits(offer?.planId ?? null);
  if (!pack && offerCredits === null) {
    return false;
  }
  const [prior] = await db
    .select({
      plan: sql<string | null>`${paymentTransactions.metadata}->>'planId'`,
    })
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.userId, userId),
        ne(paymentTransactions.id, payment.id),
        lt(
          paymentTransactions.createdAt,
          payment.createdAt <= paidAt ? payment.createdAt : paidAt,
        ),
        inArray(paymentTransactions.status, PAID_STATUSES),
        pack
          ? ne(paymentTransactions.mode, CheckoutMode.SETUP)
          : sql`${paymentTransactions.metadata}->>'type' = 'subscription' and ${paymentTransactions.metadata}->>'duplicateMembership' is distinct from 'true'`,
      ),
    )
    .orderBy(desc(paymentTransactions.createdAt))
    .limit(1);
  const previousCredits = planCredits(prior?.plan ?? null);
  return (
    prior !== undefined &&
    (pack ||
      (offerCredits !== null &&
        previousCredits !== null &&
        offerCredits > previousCredits))
  );
}

export async function loadRelatedAccountIds(
  userId: string,
  observedAt: Date,
  provider: (typeof paymentTransactions.$inferSelect)["provider"],
  evidence: CardPaymentEvidence | undefined,
  logger: EndpointLogger,
): Promise<{
  /** Every linked account (scoring signal), weak network links included. */
  count: number;
  userIds: string[];
  /** Same card or same device only: the only links a refusal may act on. */
  strongCount: number;
  strongUserIds: string[];
  deletedUserRefs: string[];
  deviceUserIds?: string[];
}> {
  const at = observedAt.toISOString();
  const cardKeys = evidence
    ? provider === PaymentProvider.WHOP
      ? [
          evidence.cardIdentity,
          evidence.providerAccount
            ? cardIdentityKey("whop-profile", evidence.providerAccount)
            : undefined,
        ]
      : [
          evidence.cardIdentity
            ? cardIdentityKey("stripe-card", evidence.cardIdentity)
            : undefined,
        ]
    : [];
  const [existing, related] = await Promise.all([
    db.execute<QueryResultRow & { account_id: string }>(sql`
    select substring(account_key from 6) as account_id
    from (
      select peer.pool_key as account_key
      from free_pool_claims own
      join free_pool_claims peer on peer.kind = own.kind and peer.period = own.period
        and peer.subnet = own.subnet and peer.created_at <= ${at}::timestamptz
      where own.kind = 'related' and own.pool_key = ${`user:${userId}`}
        and own.created_at <= ${at}::timestamptz and own.subnet not like 'asn:%'
        and own.subnet not like 'wave:%'
        and peer.pool_key like 'user:%' and peer.pool_key <> own.pool_key
      union
      select 'user:' || other.user_id::text as account_key
      from user_lead_links own
      join lead_lead_links ll on (ll.lead_id_1 = own.lead_id or ll.lead_id_2 = own.lead_id)
        and ll.link_reason = 'ip_match' and ll.linked_at <= ${at}::timestamptz
      join user_lead_links other on other.lead_id = case when ll.lead_id_1 = own.lead_id
        then ll.lead_id_2 else ll.lead_id_1 end and other.linked_at <= ${at}::timestamptz
      where own.user_id = ${userId}::uuid and own.linked_at <= ${at}::timestamptz
        and own.user_id <> other.user_id
    ) peers
    `),
    resolveRelatedCardPaymentAnchors(
      userId,
      logger,
      cardKeys.filter((key) => typeof key === "string"),
      observedAt,
    ),
  ]);
  const userIds = [
    ...new Set([
      ...existing.rows.map(({ account_id }) => account_id),
      ...related.userIds,
      ...related.networkUserIds,
    ]),
  ];
  return {
    count: userIds.length + related.deletedUserRefs.length,
    strongCount: related.userIds.length + related.deletedUserRefs.length,
    strongUserIds: related.userIds,
    deletedUserRefs: related.deletedUserRefs,
    deviceUserIds: related.deviceUserIds,
    userIds,
  };
}

async function loadHistory(
  userId: string,
  paidAt: Date,
): Promise<{
  priorRefunds: number;
  priorDisputes: number;
  priorLostFraudDisputes: number;
}> {
  const [[refunds], [disputes]] = await Promise.all([
    db
      .select({ count: countDistinct(paymentRefunds.transactionId) })
      .from(paymentRefunds)
      .where(
        and(
          eq(paymentRefunds.userId, userId),
          eq(paymentRefunds.status, RefundStatus.SUCCEEDED),
          lt(paymentRefunds.createdAt, paidAt),
        ),
      ),
    db
      .select({
        count: countDistinct(paymentDisputes.transactionId),
        lost: sql<number>`count(distinct ${paymentDisputes.transactionId}) filter (where
        ${paymentDisputes.status} = ${DisputeStatus.LOST}
        and ${paymentDisputes.reason} in ('fraud', 'fraudulent')
        and ${paymentDisputes.updatedAt} < ${paidAt.toISOString()}::timestamptz)::int`,
      })
      .from(paymentDisputes)
      .where(
        and(
          eq(paymentDisputes.userId, userId),
          lt(paymentDisputes.createdAt, paidAt),
        ),
      ),
  ]);
  return {
    priorRefunds: refunds?.count ?? 0,
    priorDisputes: disputes?.count ?? 0,
    priorLostFraudDisputes: disputes?.lost ?? 0,
  };
}

async function firstSeenEmailDomainDays(
  domain: string | null,
  paidAt: Date,
): Promise<number | null> {
  if (domain === null) {
    return null;
  }
  const [row] = await db
    .select({ firstSeen: users.createdAt })
    .from(users)
    .where(
      and(
        sql`lower(split_part(${users.email}, '@', 2)) = ${domain}`,
        lte(users.createdAt, paidAt),
      ),
    )
    .orderBy(users.createdAt)
    .limit(1);
  return row
    ? Math.floor((paidAt.getTime() - row.firstSeen.getTime()) / DAY_MS)
    : null;
}

interface ScoringOptions {
  observedAt?: Date;
  historical?: boolean;
  authorizedPaymentId?: string;
  authorizationPrice?: PaymentAttemptAmount;
  /** `payment` is the paid checkout; the evidence is a further payment on it. */
  furtherPayment?: boolean;
}

interface CollectedPaymentRiskFacts {
  facts: PaymentRiskFacts;
  attemptActivity?: PaymentAttemptActivity;
  paidAt: Date;
  observedAt: Date;
  accountKnown: boolean;
}

function providerFacts(
  evidence: CardPaymentEvidence,
  checkoutIpCountry: string | null,
): Pick<
  PaymentRiskFacts,
  | "processorScore"
  | "processorRiskLevel"
  | "threeDsVerified"
  | "cardCountry"
  | "billingCountry"
  | "checkoutIpCountry"
  | "addressStates"
  | "billingAddressMismatch"
  | "avsAddressFailed"
  | "avsZipFailed"
  | "avsCheck"
  | "billingNameIssue"
> {
  const billingCountry = knownCountry(evidence.country);
  return {
    processorScore: evidence.riskScore ?? null,
    processorRiskLevel: evidence.riskLevel ?? null,
    threeDsVerified: evidence.threeDsVerified ?? null,
    cardCountry: knownCountry(evidence.cardCountry),
    billingCountry,
    checkoutIpCountry,
    addressStates:
      billingCountry === "US" ? usAddressStates(evidence) : undefined,
    billingAddressMismatch:
      (billingCountry === "US" && usAddressMismatch(evidence)) ||
      evidence.gibberishBillingAddress === true,
    avsAddressFailed: evidence.avsAddressFailed,
    avsZipFailed: evidence.avsZipFailed,
    avsCheck: evidence.avsCheck,
    billingNameIssue: evidence.billingNameIssue,
  };
}

/** Read the scoring inputs without writing an assessment or running policy. */
export async function collectPaymentRiskFacts(
  payment: Payment,
  evidence: CardPaymentEvidence,
  logger: EndpointLogger,
  options: ScoringOptions = {},
): Promise<CollectedPaymentRiskFacts | null> {
  if (
    payment.provider !== PaymentProvider.WHOP ||
    (evidence.method && !isCardPaymentMethod(evidence.method))
  ) {
    return null;
  }
  const checkoutCountry = resolveCheckoutCountry(evidence, logger);
  const userId = payment.userId;
  const [user] = userId
    ? await db
        .select({
          email: users.email,
          locale: users.locale,
          createdAt: users.createdAt,
          privateName: users.privateName,
        })
        .from(users)
        .where(eq(users.id, userId))
        .limit(1)
    : [];
  const paidAt =
    paymentEvidenceDate(evidence.paidAt) ??
    (options.historical && payment.status === PaymentStatus.REFUNDED
      ? payment.createdAt
      : payment.updatedAt);
  const observedAt = options.observedAt ?? paidAt;
  const provider = providerFacts(evidence, await checkoutCountry);
  if (!user || !userId) {
    const facts: PaymentRiskFacts = {
      ...provider,
      accountIpCountry: null,
      accountLocaleCountry: null,
      emailDisposable: false,
      emailDomainFirstSeenDays: null,
      emailCountry: null,
      earlyRisingAttempts: 0,
      usageCredits: null,
      relatedAccounts: 0,
      priorRefunds: 0,
      priorDisputes: 0,
      priorLostFraudDisputes: 0,
    };
    return {
      facts,
      attemptActivity: undefined,
      paidAt,
      observedAt,
      accountKnown: false,
    };
  }
  const domain = emailDomain(user.email);
  const amountMinor = decimalToMinor(payment.amount);
  const [
    countries,
    emailDomainFirstSeenDays,
    hadCredits,
    observedUsageCredits,
    related,
    history,
    firstPeriodSubscription,
    scriptSignup,
    entered,
  ] = await Promise.all([
    loadBillingCountries(userId, logger),
    firstSeenEmailDomainDays(domain, paidAt),
    hasExistingCreditsPurchase(payment, userId, paidAt),
    loadCreditUsageBefore(userId, paidAt),
    loadRelatedAccountIds(
      userId,
      observedAt,
      payment.provider,
      evidence,
      logger,
    ),
    loadHistory(userId, paidAt),
    loadFirstPeriodSubscription(userId, payment, paidAt, logger),
    loadScriptSignup(userId, logger, evidence.checkoutIp),
    // Includes checkouts that were opened and never declined or paid.
    loadAccountWhopMethodAttempts(
      userId,
      new Date(observedAt.getTime() - REVIEW_WINDOW_MS),
      observedAt,
    ),
  ]);
  const relatedAccounts = related.count;
  const activity = await loadPaymentAttemptActivity({
    userId,
    relatedUserIds: related.userIds,
    deviceUserIds: related.deviceUserIds,
    provider: payment.provider,
    observedAt,
    currentEvidence: evidence,
    currentPaymentId: options.furtherPayment ? undefined : payment.id,
    currentPaidPrice: options.authorizationPrice,
    authorizedPaymentId: options.authorizedPaymentId,
    authorizationPrice: options.authorizationPrice,
    earlyWindow: { signedUpAt: user.createdAt, currentPaidAt: paidAt },
  });
  const parsedActivity = paymentAttemptActivitySchema.safeParse(activity);
  const attemptActivity = parsedActivity.success
    ? parsedActivity.data
    : undefined;
  const earlyPurchases = await loadEarlyPurchaseActivity(
    userId,
    user.createdAt,
    observedAt,
    payment.providerSessionId && amountMinor
      ? {
          sessionId: payment.providerSessionId,
          amountMinor,
          currency: payment.currency,
          paidAt,
        }
      : undefined,
    activity.recoveredAttemptIds,
  );
  // The checkout fills in the account's own name: neither its wording nor the
  // bank's rejection of it says anything about the buyer.
  const nameTyped = !isAccountOwnName(
    { rawName: evidence.cardholderName },
    user.privateName,
  );
  const nameRejected = evidence.cardholderNameCheckFailed && nameTyped;
  const facts: PaymentRiskFacts = {
    ...provider,
    billingNameIssue: nameTyped ? provider.billingNameIssue : undefined,
    accountIpCountry:
      countries.map(knownCountry).find((code) => code !== null) ?? null,
    accountLocaleCountry: knownCountry(user.locale.split("-")[1]),
    emailDisposable: domain !== null && isDisposableEmailDomain(domain),
    emailDomainFirstSeenDays,
    emailCountry: domain ? emailDomainCountry(domain) : null,
    ...earlyPurchases,
    earlyAvsFailedPayments: activity.earlyAvsFailedPayments,
    usageCredits: hadCredits ? observedUsageCredits : null,
    observedUsageCredits,
    paymentDelayMinutes: Math.max(
      0,
      (paidAt.getTime() - user.createdAt.getTime()) / 60_000,
    ),
    relatedAccounts,
    strongRelatedAccounts: related.strongCount,
    ...history,
    ...attemptActivity,
    checkoutIdentities: summarizeCheckoutIdentities(
      entered.flatMap(({ billing }) => (billing ? [billing] : [])),
      user.privateName,
    ),
    scriptSignup,
    cardholderNameMismatch: nameRejected,
    accountCardholderNameMatches: nameRejected
      ? (areSamePersonNames(
          { rawName: evidence.cardholderName },
          { rawName: user.privateName },
        ) ?? undefined)
      : undefined,
    recentPaidCount: activity.recentPaidCount,
    firstPeriodSubscription,
  };
  return { facts, attemptActivity, paidAt, observedAt, accountKnown: true };
}

async function assessPayment(
  payment: Payment,
  evidence: CardPaymentEvidence,
  logger: EndpointLogger,
  reassessedAt?: Date,
  authorizedPaymentId?: string,
  authorizationPrice?: PaymentAttemptAmount,
): Promise<PaymentRiskAssessment | null> {
  const userId = payment.userId;
  if (!userId) {
    return null;
  }
  const [prior] = await db
    .select({ activity: paymentRiskAssessments.attemptActivity })
    .from(paymentRiskAssessments)
    .where(eq(paymentRiskAssessments.paymentTransactionId, payment.id))
    .limit(1);
  // A redelivery or a delayed failure cannot erase previously observed attempts.
  const paidAt = paymentEvidenceDate(evidence.paidAt) ?? payment.updatedAt;
  const observedAt = new Date(
    Math.max(
      (reassessedAt ?? paidAt).getTime(),
      prior?.activity?.observedAt ?? 0,
    ),
  );
  const collected = await collectPaymentRiskFacts(payment, evidence, logger, {
    observedAt,
    authorizedPaymentId,
    authorizationPrice,
  });
  if (!collected?.accountKnown) {
    return null;
  }
  const { facts, attemptActivity } = collected;
  const assessment = scorePaymentRisk(facts);
  const values = {
    ...assessment,
    attemptActivity,
    rulesVersion: PAYMENT_RISK_RULES_VERSION,
    assessedAt: new Date(),
  };
  const placeholderRow = sql`(${paymentRiskAssessments.signals} @> ${JSON.stringify([{ code: PaymentRiskSignalCode.MISSING_EVIDENCE }])}::jsonb or (${paymentRiskAssessments.signals} = '[]'::jsonb and ${paymentRiskAssessments.action} in (${PaymentRiskAction.REFUNDED}, ${PaymentRiskAction.REFUND_FAILED})))`;
  await db
    .insert(paymentRiskAssessments)
    .values({ paymentTransactionId: payment.id, ...values })
    .onConflictDoUpdate({
      target: paymentRiskAssessments.paymentTransactionId,
      set: {
        ...values,
        action: sql`case when ${paymentRiskAssessments.action} in (${PaymentRiskAction.REFUNDED}, ${PaymentRiskAction.REFUND_FAILED}) then ${paymentRiskAssessments.action} else ${values.action} end`,
      },
      setWhere: or(
        placeholderRow,
        and(
          sql`coalesce((${paymentRiskAssessments.attemptActivity}->>'observedAt')::float8, 0) <= ${observedAt.getTime()}`,
          sql`${paymentRiskAssessments.action} not in (${PaymentRiskAction.REFUNDED}, ${PaymentRiskAction.REFUND_FAILED})`,
          assessment.level === PaymentRiskLevel.CLEAR
            ? undefined
            : ne(paymentRiskAssessments.level, PaymentRiskLevel.CLEAR),
          assessment.level === PaymentRiskLevel.LOW
            ? eq(paymentRiskAssessments.level, PaymentRiskLevel.LOW)
            : undefined,
        ),
      ),
    });
  if (authorizedPaymentId) {
    await persistPreCaptureSnapshot(payment.id, {
      authorization: {
        capturedAt: observedAt.toISOString(),
        rulesVersion: PAYMENT_RISK_RULES_VERSION,
        providerPaymentId: authorizedPaymentId,
        decision: null,
        reason: null,
        score: assessment.score,
        level: assessment.level,
        facts,
        signals: assessment.signals,
      },
    });
  }
  if (!authorizedPaymentId && payment.status === PaymentStatus.SUCCEEDED) {
    await refundAtPayTime(payment.id, userId, assessment, logger);
  }
  return assessment;
}

/**
 * Merge a pre-capture stage snapshot into `payment_transactions.metadata`
 * without clobbering earlier stages (checkout, attempt, authorization).
 */
export async function persistPreCaptureSnapshot(
  transactionId: string,
  partial: PreCaptureSnapshot,
): Promise<void> {
  const payload = JSON.stringify(partial);
  await db
    .update(paymentTransactions)
    .set({
      metadata: sql`jsonb_set(
        coalesce(${paymentTransactions.metadata}, '{}'::jsonb),
        ${sql.raw(`'{${PRE_CAPTURE_SNAPSHOT_METADATA_KEY}}'`)},
        coalesce(${paymentTransactions.metadata}->${PRE_CAPTURE_SNAPSHOT_METADATA_KEY}, '{}'::jsonb) || ${payload}::jsonb,
        true
      )`,
      updatedAt: new Date(),
    })
    .where(eq(paymentTransactions.id, transactionId));
}

export interface ClearRefundDispatcherDeps {
  refundStolenCard: (input: {
    userId: string;
    reason: "threeCountries";
    paymentId: string;
  }) => Promise<void>;
  decideUnusedPack: (paymentId: string) => Promise<void>;
  alertReview: (paymentId: string) => Promise<void>;
}

/**
 * Shared pay-time dispatcher. Only two approved classes refund on their own
 * (protective refund + plan cancel + card block + credit revoke + customer
 * mail): stolen card (all un-cased card payments) and unused-plan pack (pack
 * + plan). Every other CLEAR payment (card testing, purchase cluster,
 * scripted card abuse, composite score >= 95, and any future CLEAR rule)
 * alerts ops: a person decides on the refund.
 */
export async function dispatchClearProtectiveRefund(
  paymentId: string,
  userId: string,
  assessment: PaymentRiskAssessment,
  logger: EndpointLogger,
  deps?: ClearRefundDispatcherDeps,
): Promise<"stolenCard" | "unusedPlanPack" | "review" | "none"> {
  const codes = new Set(assessment.signals.map(({ code }) => code));
  const packCandidate = codes.has(
    PaymentRiskSignalCode.PACK_UNUSED_SUBSCRIPTION,
  )
    ? unusedPackCandidate(assessment.signals)
    : null;
  if (codes.has(PaymentRiskSignalCode.STOLEN_CARD)) {
    if (deps) {
      await deps.refundStolenCard({
        userId,
        reason: "threeCountries",
        paymentId,
      });
    } else {
      const { refundStolenCardPayments } =
        await import("./protective-refund/stolen-card");
      await refundStolenCardPayments(
        { userId, reason: "threeCountries", paymentId },
        logger,
      );
    }
    return "stolenCard";
  }
  if (packCandidate?.refundNow) {
    if (deps) {
      await deps.decideUnusedPack(paymentId);
    } else {
      const { decideUnusedPackAtPayTime } =
        await import("./protective-refund/unused-pack-check");
      await decideUnusedPackAtPayTime(paymentId, logger);
    }
    return "unusedPlanPack";
  }
  if (assessment.level === PaymentRiskLevel.CLEAR) {
    if (deps) {
      await deps.alertReview(paymentId);
    } else {
      const { sendRiskReviewAlert } = await import("./review-alert");
      const locale = getInternalMailLocale();
      const { t } = mailTranslation.scopedT(locale);
      const number = new Intl.NumberFormat(toIntlLocale(locale));
      const { t: riskT } = riskTranslation.scopedT(locale);
      const signals = assessment.signals
        .filter(({ points }) => points > 0)
        .toSorted((left, right) => right.points - left.points)
        .slice(0, 3);
      await sendRiskReviewAlert(
        {
          paymentId,
          userId,
          reason: "clearScore",
          subject: t("reviewMail.clearSubject", { id: paymentId.slice(0, 8) }),
          content: {
            headline: t("reviewMail.clearIntro"),
            figures: [
              {
                label: t("reviewMail.risk"),
                value: `${number.format(assessment.score)} / ${number.format(PAYMENT_RISK_SCORE_MAX)}`,
              },
            ],
            sections: [
              {
                title: t("reviewMail.signals"),
                paragraphs: signals.map(({ code }) => riskT(code)),
              },
            ],
          },
          action: t("reviewMail.decide"),
        },
        logger,
      );
    }
    return "review";
  }
  if (packCandidate) {
    if (deps) {
      await deps.decideUnusedPack(paymentId);
    } else {
      const { decideUnusedPackAtPayTime } =
        await import("./protective-refund/unused-pack-check");
      await decideUnusedPackAtPayTime(paymentId, logger);
    }
  }
  return "none";
}

/**
 * Refund or alert for a CLEAR assessment at pay time. A held payment is not
 * SUCCEEDED yet: the hold review voids a CLEAR one before capture.
 */
async function refundAtPayTime(
  paymentId: string,
  userId: string,
  assessment: PaymentRiskAssessment,
  logger: EndpointLogger,
): Promise<void> {
  try {
    await dispatchClearProtectiveRefund(paymentId, userId, assessment, logger);
  } catch (error) {
    logger.error("Automatic protective refund at pay time failed", {
      paymentId,
      userId,
      error: parseError(error),
    });
  }
}

/**
 * Score a card payment Whop authorized but has not captured yet (review
 * hold). Same facts and storage as a paid payment; the evidence comes from
 * the signed authorization, `heldAt` stands in for the paid time. A further
 * payment on a paid checkout has no row yet: it is scored next to the first
 * payment and never replaces that payment's stored assessment.
 */
export async function assessHeldCardPayment(
  payment: Payment,
  evidence: CardPaymentEvidence,
  heldAt: Date,
  logger: EndpointLogger,
  authorizedPaymentId: string,
  authorizationPrice?: PaymentAttemptAmount,
  furtherPayment = false,
): Promise<PaymentRiskAssessment | null> {
  const heldEvidence = {
    ...evidence,
    paidAt: evidence.paidAt ?? heldAt.toISOString(),
  };
  if (furtherPayment) {
    const collected = await collectPaymentRiskFacts(
      payment,
      heldEvidence,
      logger,
      {
        observedAt: heldAt,
        authorizedPaymentId,
        authorizationPrice,
        furtherPayment,
      },
    );
    return collected?.accountKnown ? scorePaymentRisk(collected.facts) : null;
  }
  return assessPayment(
    payment,
    heldEvidence,
    logger,
    heldAt,
    authorizedPaymentId,
    authorizationPrice,
  );
}

/** Score a Whop card payment after fulfillment or a related late decline. */
export async function assessCardPaymentEvent(
  provider: CardProvider,
  event: WebhookEvent,
  logger: EndpointLogger,
): Promise<void> {
  if (provider !== PaymentProvider.WHOP) {
    return;
  }
  try {
    const data = event.data;
    if (
      event.type === "payment_intent.payment_failed" ||
      event.type === "invoice.payment_failed"
    ) {
      await reassessAfterWhopAttempt(data.id, logger);
      return;
    }
    const intentId =
      event.type === "payment_intent.succeeded" ? data.id : data.payment_intent;
    const invoiceId =
      event.type === "invoice.payment_succeeded" ||
      event.type === "invoice.paid"
        ? data.id
        : data.invoice;
    if (!intentId && !invoiceId) {
      return;
    }
    const rows = await db
      .select()
      .from(paymentTransactions)
      .where(
        and(
          eq(paymentTransactions.provider, provider),
          inArray(paymentTransactions.status, PAID_STATUSES),
          ne(paymentTransactions.mode, CheckoutMode.SETUP),
          or(
            intentId
              ? eq(paymentTransactions.providerPaymentIntentId, intentId)
              : undefined,
            invoiceId
              ? eq(paymentTransactions.providerInvoiceId, invoiceId)
              : undefined,
          ),
        ),
      );
    for (const payment of rows) {
      const id = payment.providerPaymentIntentId ?? intentId;
      if (!id || !payment.userId) {
        continue;
      }
      const evidence = (await loadWhopEvidence([id])).get(id);
      if (
        evidence &&
        (isCardPaymentMethod(evidence.method) ||
          (evidence.method ?? null) === null)
      ) {
        await assessPayment(payment, evidence, logger);
      }
    }
  } catch (error) {
    logger.error("Card payment risk assessment failed", {
      eventId: event.id,
      provider,
      error: parseError(error),
    });
  }
}

async function reassessAfterWhopAttempt(
  attemptId: string,
  logger: EndpointLogger,
): Promise<void> {
  const [attempt] = await db
    .select({
      userId: paymentTransactions.userId,
      createdAt: paymentTransactions.createdAt,
      metadata: paymentTransactions.metadata,
    })
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.provider, PaymentProvider.WHOP),
        eq(paymentTransactions.providerPaymentIntentId, attemptId),
      ),
    )
    .limit(1);
  if (!attempt?.userId) {
    return;
  }
  const observedAt = attemptActivityDate(attempt.metadata) ?? attempt.createdAt;
  const since = new Date(observedAt.getTime() - REVIEW_WINDOW_MS);
  const candidates = await db
    .select()
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.userId, attempt.userId),
        eq(paymentTransactions.provider, PaymentProvider.WHOP),
        inArray(paymentTransactions.status, PAID_STATUSES),
        lte(paymentTransactions.createdAt, observedAt),
        gte(paymentTransactions.updatedAt, since),
      ),
    );
  const evidence = await loadWhopEvidence(
    candidates.flatMap(({ providerPaymentIntentId }) =>
      providerPaymentIntentId ? [providerPaymentIntentId] : [],
    ),
  );
  const [recent] = candidates
    .flatMap((payment) => {
      const source = payment.providerPaymentIntentId
        ? evidence.get(payment.providerPaymentIntentId)
        : undefined;
      if (!source || (source.method && !isCardPaymentMethod(source.method))) {
        return [];
      }
      const paidAt = paymentEvidenceDate(source.paidAt) ?? payment.updatedAt;
      return paidAt >= since && paidAt <= observedAt
        ? [{ payment, source, paidAt }]
        : [];
    })
    .toSorted((left, right) => right.paidAt.getTime() - left.paidAt.getTime());
  if (recent) {
    await assessPayment(recent.payment, recent.source, logger, observedAt);
  }
}
