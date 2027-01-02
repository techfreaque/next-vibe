import "server-only";

import {
  and,
  eq,
  exists,
  gte,
  inArray,
  lte,
  ne,
  notExists,
  or,
  sql,
} from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import {
  type CountryLanguage,
  CurrenciesArr,
} from "next-vibe/core/i18n/core/config";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { geoCountryForIp } from "@/leads/geo/lookup";
import {
  getTierProductForPlan,
  ProductIds,
} from "@/products/repository-client";

import { scopedTranslation as checkoutTranslation } from "../checkout/i18n";
import { HIGH_RISK_PRE_PAYMENT_FAILURE_CODE } from "../checkout/risk-hold";
import { paymentDisputes, paymentTransactions, paymentWebhooks } from "../db";
import {
  CheckoutMode,
  PaymentProvider,
  type PaymentProviderValue,
  PaymentStatus,
} from "../enum";
import { paymentEnv } from "../env";
import { decimalToMinor, minorToDecimal } from "../money";
import type { CheckoutSessionParams } from "../providers/types";
import { loadPaymentAttemptActivity } from "./activity";
import {
  ATTEMPT_REVIEW_WINDOW_MINUTES,
  CARD_IDENTITY_WINDOW_DAYS,
  isCardTesting,
  type PaymentAttemptAmount,
} from "./attempt-activity";
import {
  PURCHASE_CLUSTER_MIN_EUR_MINOR,
  PURCHASE_CLUSTER_WINDOW_MS,
} from "./attempt-rules";
import {
  cardPaymentBlockDecisions,
  cardPaymentBlockReasons,
} from "./card-block/db";
import { checkCardCheckout } from "./card-block/state";
import { hasMultipleUnrelatedCardholderNames } from "./card-identity/names";
import { paymentRiskAssessments } from "./db";
import {
  PaymentRiskAction,
  PaymentRiskLevel,
  PaymentRiskSignalCode,
} from "./enum";
import { loadRelatedAccountIds } from "./facts";
import { evaluateHighRiskOffer } from "./high-risk-offer";
import {
  PRE_CAPTURE_SNAPSHOT_METADATA_KEY,
  type PreCaptureCheckoutSnapshot,
} from "./pre-capture-snapshot";
import { protectiveRefundCases } from "./protective-refund/db";
import {
  isCardPaymentMethod,
  loadStripeEvidence,
  loadWhopEvidence,
  paymentEvidenceDate,
} from "./provider-evidence";
import { stripeChargeIntent, webhookPayload } from "./provider-payload";
import {
  loadBillingCountries,
  loadFirstPeriodSubscription,
} from "./repository";
import {
  isScriptCardAbuse,
  knownCountry,
  PAYMENT_RISK_RULES_VERSION,
  shouldRefuseUnusedPlanPackCheckout,
} from "./rules";
import { loadScriptSignup } from "./signup-evidence";

type CheckoutProvider = typeof PaymentProviderValue;
type CheckoutAnchors = Awaited<ReturnType<typeof loadRelatedAccountIds>>;
type CheckoutOffer = {
  userId: string;
  checkoutIp?: string;
  interval: string;
  price?: PaymentAttemptAmount;
  productId: CheckoutSessionParams["productId"] | null;
  metadata?: Readonly<Record<string, string>>;
};
const cardProviders = [PaymentProvider.WHOP, PaymentProvider.STRIPE];
const paidStatuses = [PaymentStatus.SUCCEEDED, PaymentStatus.REFUNDED];
const riskLevels = [PaymentRiskLevel.HIGH_UNCLEAR, PaymentRiskLevel.CLEAR];
type CheckoutRiskReason = NonNullable<
  Awaited<ReturnType<typeof loadCheckoutRisk>>
>;
/** Refusals that end by themselves with the attempt window: the buyer must not
 * read them as "no card for you". */
const passingReasons = new Set<CheckoutRiskReason>([
  "lowerAfterInsufficientFunds",
  "rapidCards",
]);
export const checkoutRiskOfferMetadata = z.object({
  planId: z.string().nullable().optional(),
  productId: z.enum(ProductIds).nullish().catch(null),
  interval: z.string().optional(),
  cardSwitchAnchor: z.string().optional(),
});

function isHighValueOffer(offer: {
  productId: ProductIds | null;
  interval: string;
}): boolean {
  return (
    offer.interval === "year" || offer.productId === ProductIds.SUBSCRIPTION_PRO
  );
}

export async function loadCheckoutRisk(
  offer: CheckoutOffer,
  provider: CheckoutProvider,
  logger: EndpointLogger,
  observedAt = new Date(),
  matchedAccounts?: CheckoutAnchors,
  currentPaymentId?: string,
): Promise<
  | "priorRisk"
  | "priorUnclear"
  | "refundOrDispute"
  | "velocity"
  | "names"
  | "lowerAfterInsufficientFunds"
  | "rapidCards"
  | "cardTesting"
  | "scriptCardAbuse"
  | "unusedPlanPack"
  | null
> {
  const anchors =
    matchedAccounts ??
    (await loadRelatedAccountIds(
      offer.userId,
      observedAt,
      provider,
      undefined,
      logger,
    ));
  const userIds = [offer.userId, ...anchors.strongUserIds];
  const deletedRefs = anchors.deletedUserRefs;
  const payment = paymentTransactions;
  const owners = or(
    inArray(payment.userId, userIds),
    deletedRefs.length
      ? inArray(payment.deletedUserRef, deletedRefs)
      : undefined,
  );
  const cardPayments = and(
    owners,
    inArray(payment.provider, cardProviders),
    currentPaymentId ? ne(payment.id, currentPaymentId) : undefined,
  );
  const approval = cardPaymentBlockDecisions;
  const assessed = paymentRiskAssessments;
  const approvedReview = db
    .select({ id: approval.id })
    .from(approval)
    .where(
      and(
        eq(approval.userId, offer.userId),
        eq(payment.userId, approval.userId),
        eq(approval.blocked, false),
        eq(approval.reason, cardPaymentBlockReasons.identityApproval),
        lte(approval.decidedAt, observedAt),
        sql`${payment.createdAt} <= (${approval.decidedAt} AT TIME ZONE 'UTC')`,
        sql`${assessed.assessedAt} < (${approval.decidedAt} AT TIME ZONE 'UTC')`,
      ),
    );
  const alertedPayment = alias(payment, "alerted_payment");
  const whopPayload = webhookPayload(paymentWebhooks.data);
  const issuerAlert = db
    .select({ id: paymentWebhooks.id })
    .from(paymentWebhooks)
    .innerJoin(
      alertedPayment,
      or(
        and(
          eq(alertedPayment.provider, PaymentProvider.STRIPE),
          eq(paymentWebhooks.eventType, "radar.early_fraud_warning.created"),
          eq(
            alertedPayment.providerPaymentIntentId,
            stripeChargeIntent(paymentWebhooks.data),
          ),
        ),
        and(
          eq(alertedPayment.provider, PaymentProvider.WHOP),
          eq(paymentWebhooks.eventType, "whop.issuer.alert"),
          sql`${alertedPayment.providerPaymentIntentId} = coalesce(
          ${whopPayload}->'data'->>'payment_id', ${whopPayload}->'data'->'payment'->>'id'
        )`,
        ),
      ),
    )
    .where(
      and(
        lte(paymentWebhooks.createdAt, observedAt),
        or(
          inArray(alertedPayment.userId, userIds),
          deletedRefs.length
            ? inArray(alertedPayment.deletedUserRef, deletedRefs)
            : undefined,
        ),
      ),
    );
  // Keep the original assessment for audits. Only a strictly older identity
  // review on the approved account can stop contributing to checkout refusal.
  // Read issuer events only for a review that would otherwise be superseded.
  const supersededReview = sql`case when
    ${assessed.level} = ${PaymentRiskLevel.HIGH_UNCLEAR}
    and ${assessed.action} = ${PaymentRiskAction.IDENTITY_REVIEW}
    and ${exists(approvedReview)}
    then not coalesce(${payment.metadata} ?| array['issuerFlag', 'issuerFlagReviewedAt'], false)
      and not (${assessed.signals} @> ${JSON.stringify([{ code: PaymentRiskSignalCode.CONFIRMED_FRAUD }])}::jsonb)
      and not (${assessed.signals} @> ${JSON.stringify([{ code: PaymentRiskSignalCode.STOLEN_CARD }])}::jsonb)
      and ${notExists(issuerAlert)}
    else false
  end`;
  const historyStart = new Date(
    observedAt.getTime() - CARD_IDENTITY_WINDOW_DAYS * 86_400_000,
  );
  const recent = new Date(observedAt.getTime() - PURCHASE_CLUSTER_WINDOW_MS);
  const highValue = isHighValueOffer(offer);
  const replacement = z.uuid().safeParse(offer.metadata?.cardSwitchAnchor);
  const [scores, disputes, refunds, history] = await Promise.all([
    db
      .select({ level: paymentRiskAssessments.level })
      .from(payment)
      .innerJoin(
        paymentRiskAssessments,
        eq(paymentRiskAssessments.paymentTransactionId, payment.id),
      )
      .where(
        and(
          cardPayments,
          lte(paymentRiskAssessments.assessedAt, observedAt),
          inArray(paymentRiskAssessments.level, riskLevels),
          sql`not (${supersededReview})`,
          sql`not (${paymentRiskAssessments.signals} @> ${JSON.stringify([
            {
              code: PaymentRiskSignalCode.CARDHOLDER_NAME_MISMATCH,
              evidence: { reviewOnly: true },
            },
          ])}::jsonb)`,
        ),
      )
      .orderBy(
        sql`case when ${paymentRiskAssessments.level} = ${PaymentRiskLevel.CLEAR} then 0 else 1 end`,
      )
      .limit(1),
    db
      .select({ id: payment.id })
      .from(payment)
      .innerJoin(paymentDisputes, eq(paymentDisputes.transactionId, payment.id))
      .where(and(cardPayments, lte(paymentDisputes.createdAt, observedAt)))
      .limit(1),
    db
      .select({ id: protectiveRefundCases.id })
      .from(protectiveRefundCases)
      .where(
        and(
          lte(protectiveRefundCases.createdAt, observedAt),
          or(
            inArray(protectiveRefundCases.userId, userIds),
            deletedRefs.length
              ? inArray(protectiveRefundCases.deletedUserRef, deletedRefs)
              : undefined,
          ),
        ),
      )
      .limit(1),
    db
      .select({
        intent: payment.providerPaymentIntentId,
        session: payment.providerSessionId,
        provider: payment.provider,
        mode: payment.mode,
        status: payment.status,
        createdAt: payment.createdAt,
        updatedAt: payment.updatedAt,
        amount: payment.amount,
        currency: payment.currency,
        metadata: payment.metadata,
        accountName: users.privateName,
      })
      .from(payment)
      .leftJoin(users, eq(users.id, payment.userId))
      .where(
        and(
          cardPayments,
          lte(payment.createdAt, observedAt),
          or(
            and(
              inArray(payment.status, paidStatuses),
              or(
                gte(payment.createdAt, historyStart),
                gte(payment.updatedAt, historyStart),
              ),
            ),
            highValue
              ? and(
                  eq(payment.mode, CheckoutMode.SUBSCRIPTION),
                  gte(payment.createdAt, recent),
                  replacement.success
                    ? ne(payment.id, replacement.data)
                    : undefined,
                )
              : undefined,
          ),
        ),
      ),
  ]);
  if (
    scores.length &&
    (!currentPaymentId || scores[0]?.level === PaymentRiskLevel.CLEAR)
  ) {
    return "priorRisk";
  }
  if (disputes.length || refunds.length) {
    return "refundOrDispute";
  }
  if (
    highValue &&
    history.some((row) => {
      if (
        row.mode !== CheckoutMode.SUBSCRIPTION ||
        row.createdAt < recent ||
        (!row.intent && !row.session)
      ) {
        return false;
      }
      const metadata = checkoutRiskOfferMetadata.safeParse(row.metadata);
      const previousOffer = metadata.success
        ? isHighValueOffer({
            interval: metadata.data.interval ?? "",
            productId:
              metadata.data.productId ??
              getTierProductForPlan(metadata.data.planId ?? ""),
          })
        : false;
      return (
        previousOffer ||
        (row.currency.toUpperCase() === "EUR" &&
          (decimalToMinor(row.amount) ?? 0) >= PURCHASE_CLUSTER_MIN_EUR_MINOR)
      );
    })
  ) {
    return "velocity";
  }
  const paid = history.filter((row) =>
    paidStatuses.some((status) => status === row.status),
  );
  const whop = await loadWhopEvidence(
    paid.flatMap((row) =>
      row.intent && row.provider === PaymentProvider.WHOP ? [row.intent] : [],
    ),
    { through: observedAt },
  );
  const evidence = await Promise.all(
    paid.map(async (row) => {
      if (!row.intent) {
        return undefined;
      }
      const source =
        row.provider === PaymentProvider.WHOP
          ? whop.get(row.intent)
          : await loadStripeEvidence(row.intent, { through: observedAt });
      const paidAt = paymentEvidenceDate(source?.paidAt) ?? row.updatedAt;
      if (
        paidAt > observedAt ||
        paidAt < historyStart ||
        (source?.method && !isCardPaymentMethod(source.method))
      ) {
        return undefined;
      }
      return { row, source, paidAt };
    }),
  );
  // A second rapid tier purchase can also be funded by a fresh cheaper plan.
  if (
    highValue &&
    evidence.some(
      (item) =>
        item &&
        item.paidAt >= recent &&
        item.row.mode === CheckoutMode.SUBSCRIPTION,
    )
  ) {
    return "velocity";
  }
  if (
    !currentPaymentId &&
    (offer.productId === ProductIds.CREDIT_PACK ||
      offer.interval === "one_time")
  ) {
    const [firstPeriodSubscription, countries, checkoutIpCountry, activity] =
      await Promise.all([
        loadFirstPeriodSubscription(
          offer.userId,
          { id: "", metadata: { type: "credit_pack", totalCredits: 1 } },
          observedAt,
          logger,
        ),
        loadBillingCountries(offer.userId, logger),
        offer.checkoutIp
          ? geoCountryForIp(offer.checkoutIp, logger, { allowStale: true })
          : Promise.resolve(null),
        // Same attempt counts the pay-time scorer reads, so a buyer who already
        // tried several cards under several provider profiles is known here.
        provider === PaymentProvider.WHOP || provider === PaymentProvider.STRIPE
          ? loadPaymentAttemptActivity({
              userId: offer.userId,
              relatedUserIds: anchors.strongUserIds,
              deviceUserIds: anchors.deviceUserIds,
              provider,
              observedAt,
            })
          : Promise.resolve(null),
      ]);
    const accountIpCountry =
      countries.map(knownCountry).find((code) => code !== null) ?? null;
    if (
      shouldRefuseUnusedPlanPackCheckout({
        firstPeriodSubscription,
        relatedAccounts: anchors.strongCount,
        recentWhopAccountCount: activity?.recentWhopAccountCount,
        recentCardCount: activity?.recentCardCount,
        accountIpCountry,
        checkoutIpCountry: knownCountry(checkoutIpCountry),
      })
    ) {
      return "unusedPlanPack";
    }
  }
  if (provider === PaymentProvider.WHOP && !currentPaymentId) {
    const activity = await loadPaymentAttemptActivity({
      userId: offer.userId,
      deviceUserIds: anchors.deviceUserIds,
      provider,
      observedAt,
      checkoutPrice: offer.price,
    });
    if (isCardTesting(activity)) {
      return "cardTesting";
    }
    if (
      activity.whopRiskScore24h &&
      isScriptCardAbuse({
        ...activity,
        scriptSignup: await loadScriptSignup(
          offer.userId,
          logger,
          offer.checkoutIp,
        ),
        processorScore: activity.whopRiskScore24h,
        threeDsVerified: null,
      })
    ) {
      return "scriptCardAbuse";
    }
    if (activity.lowerAfterInsufficientFunds) {
      return "lowerAfterInsufficientFunds";
    }
    if (activity.rapidCardCount) {
      return "rapidCards";
    }
  }
  return hasMultipleUnrelatedCardholderNames(
    evidence.flatMap((item) =>
      item?.source
        ? [
            {
              rawName: item.source.cardholderName,
              tokens: item.source.cardholderTokens,
              key: item.source.cardholderKey,
              accountName: item.row.accountName,
            },
          ]
        : [],
    ),
  )
    ? "names"
    : scores.length
      ? "priorUnclear"
      : null;
}

function checkoutDeclined(
  locale: CountryLanguage,
  reason?: CheckoutRiskReason,
): ErrorResponseType {
  const { t } = checkoutTranslation.scopedT(locale);
  return fail({
    message:
      reason && passingReasons.has(reason)
        ? t("availability.purchaseDeclinedForNow", {
            minutes: ATTEMPT_REVIEW_WINDOW_MINUTES,
          })
        : t(
            paymentEnv.NOWPAYMENTS_FIAT_ENABLED === "true"
              ? "availability.purchaseDeclined"
              : "availability.purchaseDeclinedCrypto",
          ),
    errorType: ErrorResponseTypes.FORBIDDEN,
    expected: true,
  });
}

/** Evaluate checkout admission and return both any denial and the pre-capture snapshot. */
export async function evaluateHostedCardCheckout(
  offer: CheckoutOffer & { price: PaymentAttemptAmount },
  provider: CheckoutProvider,
  locale: CountryLanguage,
  logger: EndpointLogger,
): Promise<{
  denied: ErrorResponseType | null;
  snapshot: PreCaptureCheckoutSnapshot;
}> {
  const observedAt = new Date();
  const [highRiskEval, checkoutIpCountry] = await Promise.all([
    evaluateHighRiskOffer(
      { ...offer, prices: [offer.price] },
      observedAt,
      logger,
    ),
    offer.checkoutIp
      ? geoCountryForIp(offer.checkoutIp, logger, { allowStale: true })
      : Promise.resolve(null),
  ]);
  const baseSnapshot: PreCaptureCheckoutSnapshot = {
    capturedAt: observedAt.toISOString(),
    rulesVersion: PAYMENT_RISK_RULES_VERSION,
    provider,
    offerProductId: offer.productId,
    offerInterval: offer.interval,
    amountMinor: offer.price.amountMinor,
    currency: offer.price.currency.toUpperCase(),
    accountAgeMinutes: highRiskEval.accountAgeMinutes,
    usageCredits: highRiskEval.usageCredits,
    checkoutIpCountry: knownCountry(checkoutIpCountry),
    checkoutNetworkKind: highRiskEval.checkoutNetworkKind,
    signupNetworkKind: highRiskEval.signupNetworkKind,
    highRiskOfferDeclined: highRiskEval.declined,
    cardBlocked: false,
    checkoutRiskReason: null,
    relatedAccounts: 0,
    strongRelatedAccounts: 0,
  };
  if (highRiskEval.declined) {
    const currency = z.enum(CurrenciesArr).safeParse(offer.price.currency);
    if (currency.success) {
      await db
        .insert(paymentTransactions)
        .values({
          userId: offer.userId,
          provider,
          amount: minorToDecimal(offer.price.amountMinor),
          currency: currency.data,
          mode:
            offer.interval === "one_time"
              ? CheckoutMode.PAYMENT
              : CheckoutMode.SUBSCRIPTION,
          status: PaymentStatus.FAILED,
          failureCode: HIGH_RISK_PRE_PAYMENT_FAILURE_CODE,
          metadata: {
            productId: offer.productId,
            interval: offer.interval,
            [PRE_CAPTURE_SNAPSHOT_METADATA_KEY]: { checkout: baseSnapshot },
          },
          createdAt: observedAt,
          updatedAt: observedAt,
        })
        .catch((error: Error) => {
          logger.error("Could not record pre-payment risk decline", {
            userId: offer.userId,
            provider,
            errorName: parseError(error).name,
          });
        });
    }
    logger.info("Hosted card checkout declined before payment", {
      userId: offer.userId,
      provider,
      reason: "highRiskOffer",
    });
    return {
      denied: checkoutDeclined(locale),
      snapshot: baseSnapshot,
    };
  }
  const anchors = await loadRelatedAccountIds(
    offer.userId,
    observedAt,
    provider,
    undefined,
    logger,
  );
  const withAnchors: PreCaptureCheckoutSnapshot = {
    ...baseSnapshot,
    relatedAccounts: anchors.count,
    strongRelatedAccounts: anchors.strongCount,
  };
  const blocked = await checkCardCheckout(
    offer.userId,
    provider,
    locale,
    logger,
    () => Promise.resolve(anchors.blockAnchors),
  );
  if (blocked) {
    return {
      denied: blocked,
      snapshot: { ...withAnchors, cardBlocked: true },
    };
  }
  const reason = await loadCheckoutRisk(
    offer,
    provider,
    logger,
    observedAt,
    anchors,
  );
  if (!reason) {
    return { denied: null, snapshot: withAnchors };
  }
  logger.info("Hosted card checkout refused by payment risk policy", {
    userId: offer.userId,
    provider,
    reason,
    productId: offer.productId,
    interval: offer.interval,
    amountMinor: offer.price.amountMinor,
    currency: offer.price.currency,
  });
  return {
    denied: checkoutDeclined(locale, reason),
    snapshot: { ...withAnchors, checkoutRiskReason: reason },
  };
}

/** Card providers call this before requesting a hosted checkout. */
export async function checkHostedCardCheckout(
  offer: CheckoutOffer & { price: PaymentAttemptAmount },
  provider: CheckoutProvider,
  locale: CountryLanguage,
  logger: EndpointLogger,
): Promise<ErrorResponseType | null> {
  return (await evaluateHostedCardCheckout(offer, provider, locale, logger))
    .denied;
}
