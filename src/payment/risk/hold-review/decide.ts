import "server-only";

import { setTimeout as sleep } from "node:timers/promises";

import { and, eq, inArray, isNull, or, sql } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { publicLink } from "next-vibe/core/i18n/core/public-link";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { accountCorrespondenceLocale } from "@/contact/tickets/requester-locale";
import { createTrackingContext } from "@/messenger/providers/email/smtp-client/components/tracking_context.email";
import {
  PLATFORM_SENDER,
  sendViaPlatformMailer,
} from "@/messenger/system-mailbox/platform-send";
import { getTierProductForPlan } from "@/products/repository-client";

import {
  RISK_HOLD_METADATA_KEY,
  RISK_HOLD_PAYMENT_ID_KEY,
  RISK_HOLD_VOID_FAILURE_CODE,
  RiskHoldState,
  type RiskHoldStateValue,
} from "../../checkout/risk-hold";
import { paymentTransactions } from "../../db";
import { PaymentProvider, PaymentStatus } from "../../enum";
import { decimalToMinor } from "../../money";
import {
  captureWhopPayment,
  getWhopPayment,
  isWhopPaymentHeld,
  voidWhopPayment,
  WHOP_HELD_SUBSTATUS,
  type WhopMoney,
  whopMoneyToMinor,
  type WhopPayment,
  whopPaymentSchema,
} from "../../providers/whop/api";
import {
  paymentSubtotalMinor,
  type WhopEnvelope,
  whopEnvelopeSchema,
} from "../../providers/whop/events";
import { buildCardPaymentAppealLink } from "../appeal/constants";
import { paymentAttemptAmountSchema } from "../attempt-activity";
import { cardPaymentBlockReasons } from "../card-block/db";
import { checkCardCheckout, setCardPaymentsBlock } from "../card-block/state";
import { admitVerifiedCardPurchase } from "../card-identity/admission";
import { whopCardLinkKeys } from "../card-identity/keys";
import { recordCardPaymentIdentity } from "../card-identity/resolver";
import {
  whopCardDisplayKey,
  whopCardFingerprint,
  whopCardNumberKey,
} from "../card-identity/whop";
import {
  checkoutRiskOfferMetadata,
  loadCheckoutRisk,
} from "../checkout-prevention";
import { PaymentRiskLevel, PaymentRiskSignalCode } from "../enum";
import { assessHeldCardPayment, loadRelatedAccountIds } from "../facts";
import { shouldDeclineHighRiskOffer } from "../high-risk-offer";
import { PRE_CAPTURE_SNAPSHOT_METADATA_KEY } from "../pre-capture-snapshot";
import type { RefundMailAmount } from "../protective-refund/email";
import {
  type CardPaymentEvidence,
  isCardPaymentMethod,
  paymentEvidenceDate,
  whopEvidenceFromPayment,
} from "../provider-evidence";
import type { PaymentRiskAssessment } from "../rules";
import { PAYMENT_RISK_RULES_VERSION } from "../rules";
import { paymentHoldReviews } from "./db";
import { HoldVoidedEmail } from "./email";
import {
  HoldDecision,
  type HoldDecisionValue,
  HoldOutcome,
  type HoldOutcomeValue,
  HoldReason,
  type HoldReasonValue,
} from "./enum";
import { scopedTranslation } from "./i18n";
import { withWhopHoldLock } from "./lock";
import { holdDecisionForLevel } from "./policy";

type Review = typeof paymentHoldReviews.$inferSelect;
type Payment = typeof paymentTransactions.$inferSelect;

/** Holds come from a verified webhook body or an authenticated Whop read. */
export type HeldPaymentEvent = {
  paymentId: string;
  checkoutSessionId?: string;
  authorizedAt?: Date;
  currentPayment?: WhopPayment;
} & ({ body: string } | { payment: WhopPayment });

const paymentEvidenceSchema = z.record(z.string(), z.json());
type HeldPayment = z.infer<typeof paymentEvidenceSchema>;

function readHeldPayment(event: HeldPaymentEvent): HeldPayment | null {
  if ("payment" in event) {
    return paymentEvidenceSchema.safeParse(event.payment).data ?? null;
  }
  return readHeldWebhook(event.body)?.data ?? null;
}

function readHeldWebhook(body: string): WhopEnvelope | undefined {
  try {
    return whopEnvelopeSchema.safeParse(JSON.parse(body)).data;
  } catch {
    return undefined;
  }
}

async function loadHeldEvidence(
  event: HeldPaymentEvent,
  signed: HeldPayment,
  logger: EndpointLogger,
): Promise<CardPaymentEvidence | null> {
  const evidence = whopEvidenceFromPayment(signed);
  if (
    !evidence ||
    evidence.cardIdentity ||
    (evidence.method && !isCardPaymentMethod(evidence.method))
  ) {
    return evidence;
  }
  const authenticated =
    event.currentPayment ?? ("payment" in event ? event.payment : undefined);
  const payment = authenticated
    ? undefined
    : await getWhopPayment(event.paymentId);
  if (payment && !payment.ok) {
    logger.error("Could not load card identity for held Whop payment", {
      paymentId: event.paymentId,
      status: payment.status,
    });
    return evidence;
  }
  const card = (authenticated ?? payment?.data)?.payment_instrument?.card;
  const cardIdentity = whopCardFingerprint(card);
  if (!cardIdentity) {
    return evidence;
  }
  return {
    ...evidence,
    whopCard: card,
    cardIdentity,
    attemptCardIdentity: whopCardNumberKey(card),
    cardDisplayKey: whopCardDisplayKey(card),
    last4: card?.last4 ?? evidence.last4,
    cardCountry: card?.issuing_country ?? evidence.cardCountry,
  };
}

function isPaid(
  payment: Pick<WhopPayment, "status" | "substatus" | "paid_at">,
): boolean {
  return (
    payment.status === "paid" ||
    payment.substatus === "succeeded" ||
    Boolean(payment.paid_at)
  );
}

function isReleased(
  payment: Pick<WhopPayment, "status" | "substatus">,
): boolean {
  return (
    payment.status === "void" ||
    payment.status === "canceled" ||
    payment.substatus === "canceled" ||
    payment.substatus === "voided"
  );
}

export function whopHeldBuyerAmount(
  payment: WhopPayment | null,
): RefundMailAmount | null {
  if (!payment) {
    return null;
  }
  const pick = (
    value: WhopMoney | null | undefined,
  ): RefundMailAmount | null => {
    const amountMinor = whopMoneyToMinor(value);
    const currency =
      (typeof value === "object" && value?.currency) || payment.currency;
    return amountMinor && amountMinor > 0 && currency
      ? { amountMinor, currency: currency.toUpperCase() }
      : null;
  };
  return (
    pick(payment.payment_totals?.presentment_total) ??
    pick(payment.presentment_total) ??
    pick(payment.total)
  );
}

async function findCheckoutRow(
  event: Pick<HeldPaymentEvent, "paymentId" | "checkoutSessionId">,
): Promise<Payment | undefined> {
  const [row] = await db
    .select()
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.provider, PaymentProvider.WHOP),
        or(
          eq(paymentTransactions.providerPaymentIntentId, event.paymentId),
          event.checkoutSessionId
            ? eq(paymentTransactions.providerSessionId, event.checkoutSessionId)
            : undefined,
        ),
      ),
    )
    .orderBy(
      sql`case when ${paymentTransactions.providerPaymentIntentId} = ${event.paymentId} then 0 else 1 end`,
    )
    .limit(1);
  return row;
}

const riskHoldSchema = z.object({
  [RISK_HOLD_METADATA_KEY]: z.string(),
  [RISK_HOLD_PAYMENT_ID_KEY]: z.string(),
});

/**
 * A Whop checkout link can be paid more than once. The further payment gets
 * its own row only when it settles, so until then it shares the row of the
 * first payment for the buyer and the offer, but must not write to it.
 */
function isFurtherPayment(row: Payment, paymentId: string): boolean {
  if (row.providerPaymentIntentId === paymentId) {
    return false;
  }
  const hold = riskHoldSchema.safeParse(row.metadata).data;
  return (
    (row.providerPaymentIntentId !== null &&
      (row.status === PaymentStatus.SUCCEEDED ||
        row.status === PaymentStatus.REFUNDED)) ||
    (hold?.[RISK_HOLD_METADATA_KEY] === RiskHoldState.CAPTURED &&
      hold[RISK_HOLD_PAYMENT_ID_KEY] !== paymentId)
  );
}

async function markCheckout(
  transactionId: string,
  paymentId: string,
  state: RiskHoldStateValue,
): Promise<void> {
  const voided = state === RiskHoldState.VOIDED;
  await db
    .update(paymentTransactions)
    .set({
      metadata: sql`coalesce(${paymentTransactions.metadata}, '{}'::jsonb) || ${JSON.stringify(
        {
          [RISK_HOLD_METADATA_KEY]: state,
          [RISK_HOLD_PAYMENT_ID_KEY]: paymentId,
        },
      )}::jsonb`,
      ...(voided && {
        status: PaymentStatus.FAILED,
        failureCode: RISK_HOLD_VOID_FAILURE_CODE,
        failureMessage: null,
      }),
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(paymentTransactions.id, transactionId),
        // A payment that settled meanwhile keeps its paid state.
        voided
          ? inArray(paymentTransactions.status, [
              PaymentStatus.PENDING,
              PaymentStatus.PROCESSING,
              PaymentStatus.FAILED,
              PaymentStatus.EXPIRED,
            ])
          : undefined,
      ),
    );
}

async function checkHeldCheckout(
  row: Payment,
  evidence: CardPaymentEvidence,
  observedAt: Date,
  logger: EndpointLogger,
  scheduled = false,
): Promise<"void" | "review" | null> {
  const { userId, provider } = row;
  if (!userId) {
    return "review";
  }
  const anchors = await loadRelatedAccountIds(
    userId,
    observedAt,
    provider,
    evidence,
    logger,
  );
  if (
    await checkCardCheckout(userId, provider, defaultLocale, logger, () =>
      Promise.resolve(anchors.blockAnchors),
    )
  ) {
    return "void";
  }
  if (scheduled) {
    return null;
  }
  const metadata = checkoutRiskOfferMetadata.safeParse(row.metadata).data;
  const risk = await loadCheckoutRisk(
    {
      userId,
      interval: metadata?.interval ?? "",
      productId:
        metadata?.productId ?? getTierProductForPlan(metadata?.planId ?? ""),
      metadata: metadata?.cardSwitchAnchor
        ? { cardSwitchAnchor: metadata.cardSwitchAnchor }
        : undefined,
    },
    provider,
    logger,
    observedAt,
    anchors,
    row.id,
  );
  if (risk && risk !== "priorUnclear") {
    return "void";
  }
  return risk || !evidence.cardIdentity ? "review" : null;
}

type HoldRisk = {
  assessment: PaymentRiskAssessment | null;
  decision: typeof HoldDecisionValue;
  reason: typeof HoldReasonValue;
};

async function recordHoldSnapshot(
  transactionId: string,
  update: {
    capturedAt: string;
    providerPaymentId: string;
    decision: typeof HoldDecisionValue;
    reason: typeof HoldReasonValue;
    score: number | null;
    level: PaymentRiskAssessment["level"] | null;
    highRiskOfferDeclined: boolean;
    admissionOutcome: "void" | "review" | null;
    signals: PaymentRiskAssessment["signals"];
  },
): Promise<void> {
  const patch = JSON.stringify({
    capturedAt: update.capturedAt,
    rulesVersion: PAYMENT_RISK_RULES_VERSION,
    providerPaymentId: update.providerPaymentId,
    decision: update.decision,
    reason: update.reason,
    score: update.score,
    level: update.level,
    highRiskOfferDeclined: update.highRiskOfferDeclined,
    admissionOutcome: update.admissionOutcome,
    signals: update.signals,
  });
  await db
    .update(paymentTransactions)
    .set({
      metadata: sql`jsonb_set(
        coalesce(${paymentTransactions.metadata}, '{}'::jsonb),
        ${sql.raw(`'{${PRE_CAPTURE_SNAPSHOT_METADATA_KEY}}'`)},
        coalesce(${paymentTransactions.metadata}->${PRE_CAPTURE_SNAPSHOT_METADATA_KEY}, '{}'::jsonb) ||
          jsonb_build_object(
            'authorization',
            coalesce(${paymentTransactions.metadata}->${PRE_CAPTURE_SNAPSHOT_METADATA_KEY}->'authorization', '{"facts":null}'::jsonb) || ${patch}::jsonb
          ),
        true
      )`,
      updatedAt: new Date(),
    })
    .where(eq(paymentTransactions.id, transactionId));
}

async function scoreHold(
  row: Payment | undefined,
  event: HeldPaymentEvent,
  observedAt: Date,
  logger: EndpointLogger,
  scheduled: boolean,
): Promise<HoldRisk> {
  let reason: typeof HoldReasonValue = HoldReason.NO_CHECKOUT;
  if (row) {
    const furtherPayment = isFurtherPayment(row, event.paymentId);
    const recordSnapshot: typeof recordHoldSnapshot = async (id, update) => {
      if (furtherPayment) {
        logger.info("Further payment on a paid Whop checkout scored", {
          paymentId: event.paymentId,
          checkoutTransactionId: id,
          decision: update.decision,
          score: update.score,
          signals: update.signals.map(({ code }) => code).join(","),
        });
        return;
      }
      await recordHoldSnapshot(id, update);
    };
    reason = HoldReason.SCORING_FAILED;
    const signed = readHeldPayment(event);
    const evidence = signed && (await loadHeldEvidence(event, signed, logger));
    if (
      evidence &&
      (!evidence.method || isCardPaymentMethod(evidence.method))
    ) {
      const payment = whopPaymentSchema.safeParse(signed).data;
      const authorizationPrice = paymentAttemptAmountSchema.safeParse({
        amountMinor: payment ? paymentSubtotalMinor(payment) : undefined,
        currency: payment?.currency?.toUpperCase(),
      }).data;
      const attemptedAt = paymentEvidenceDate(payment?.last_payment_attempt_at);
      // Check admission before the scorer writes an assessment for this payment.
      let admission: "void" | "review" | null = scheduled ? null : "review";
      try {
        if (!scheduled) {
          const offer = checkoutRiskOfferMetadata.safeParse(row.metadata).data;
          const checkoutPrice = paymentAttemptAmountSchema.safeParse({
            amountMinor: decimalToMinor(row.amount),
            currency: row.currency.toUpperCase(),
          }).data;
          if (
            row.userId &&
            (await shouldDeclineHighRiskOffer(
              {
                userId: row.userId,
                productId:
                  offer?.productId ??
                  getTierProductForPlan(offer?.planId ?? ""),
                prices: [checkoutPrice, authorizationPrice].filter(
                  (price) => price !== undefined,
                ),
                checkoutIp: evidence.checkoutIp,
              },
              attemptedAt && attemptedAt <= observedAt
                ? attemptedAt
                : observedAt,
              logger,
            ))
          ) {
            await recordSnapshot(row.id, {
              capturedAt: observedAt.toISOString(),
              providerPaymentId: event.paymentId,
              decision: HoldDecision.VOID,
              reason: HoldReason.HIGH_RISK_OFFER,
              score: null,
              level: null,
              highRiskOfferDeclined: true,
              admissionOutcome: "void",
              signals: [],
            });
            return {
              assessment: null,
              decision: HoldDecision.VOID,
              reason: HoldReason.HIGH_RISK_OFFER,
            };
          }
        }
        admission = await checkHeldCheckout(
          row,
          evidence,
          observedAt,
          logger,
          scheduled,
        );
      } catch (error) {
        logger.error("Held Whop payment admission check failed", {
          transactionId: row.id,
          error: parseError(error),
        });
      }
      let assessment: PaymentRiskAssessment | null = null;
      try {
        assessment = await assessHeldCardPayment(
          row,
          evidence,
          observedAt,
          logger,
          event.paymentId,
          authorizationPrice,
          furtherPayment,
        );
      } catch (error) {
        logger.error("Held Whop payment scoring failed", {
          transactionId: row.id,
          error: parseError(error),
        });
      }
      const scored = holdDecisionForLevel(assessment?.level ?? null, scheduled);
      if (
        admission === "void" ||
        (admission === "review" && scored === HoldDecision.CAPTURE)
      ) {
        const decision =
          admission === "void" ? HoldDecision.VOID : HoldDecision.REVIEW;
        await recordSnapshot(row.id, {
          capturedAt: observedAt.toISOString(),
          providerPaymentId: event.paymentId,
          decision,
          reason: HoldReason.CHECKOUT_POLICY,
          score: assessment?.score ?? null,
          level: assessment?.level ?? null,
          highRiskOfferDeclined: false,
          admissionOutcome: admission,
          signals: assessment?.signals ?? [],
        });
        return {
          assessment,
          decision,
          reason: HoldReason.CHECKOUT_POLICY,
        };
      }
      if (assessment) {
        const needsReview = assessment.signals.some(
          ({ code }) =>
            code === PaymentRiskSignalCode.LOWER_AFTER_INSUFFICIENT_FUNDS ||
            code === PaymentRiskSignalCode.RAPID_CARDS,
        );
        const decision =
          !scheduled && needsReview && scored === HoldDecision.CAPTURE
            ? HoldDecision.REVIEW
            : scored;
        await recordSnapshot(row.id, {
          capturedAt: observedAt.toISOString(),
          providerPaymentId: event.paymentId,
          decision,
          reason: HoldReason.SCORE,
          score: assessment.score,
          level: assessment.level,
          highRiskOfferDeclined: false,
          admissionOutcome: admission,
          signals: assessment.signals,
        });
        return {
          assessment,
          decision,
          reason: HoldReason.SCORE,
        };
      }
    }
  }
  logger.error("Risk could not be assessed for held Whop payment", {
    paymentId: event.paymentId,
    reason,
  });
  return {
    assessment: null,
    decision: holdDecisionForLevel(null, scheduled),
    reason,
  };
}

async function loadReview(paymentId: string): Promise<Review | undefined> {
  const [review] = await db
    .select()
    .from(paymentHoldReviews)
    .where(eq(paymentHoldReviews.providerPaymentId, paymentId))
    .limit(1);
  return review;
}

/** Record the decision once; a racing delivery reads the first one. */
async function claimReview(
  event: HeldPaymentEvent,
  logger: EndpointLogger,
  observedAt: Date,
  scheduled: boolean,
): Promise<{ review: Review; row: Payment | undefined }> {
  const existing = await loadReview(event.paymentId);
  const row = await findCheckoutRow(event);
  if (existing) {
    if (scheduled) {
      return { review: existing, row };
    }
    // Older deployments persisted CAPTURE even when scoring failed or demanded review.
    let requiredDecision = holdDecisionForLevel(existing.level, scheduled);
    let reason = existing.reason;
    if (
      existing.outcome === HoldOutcome.PENDING &&
      existing.decision === HoldDecision.CAPTURE
    ) {
      if (requiredDecision === HoldDecision.CAPTURE) {
        // A failed capture can be retried after the card or account was blocked.
        const signed = readHeldPayment(event);
        const evidence =
          signed && (await loadHeldEvidence(event, signed, logger));
        const admission =
          row && evidence
            ? await checkHeldCheckout(row, evidence, observedAt, logger)
            : "review";
        if (admission) {
          requiredDecision =
            admission === "void" ? HoldDecision.VOID : HoldDecision.REVIEW;
          reason = HoldReason.CHECKOUT_POLICY;
        }
      }
      if (requiredDecision === HoldDecision.CAPTURE) {
        return { review: existing, row };
      }
      const [corrected] = await db
        .update(paymentHoldReviews)
        .set({ decision: requiredDecision, reason })
        .where(
          and(
            eq(paymentHoldReviews.id, existing.id),
            eq(paymentHoldReviews.outcome, HoldOutcome.PENDING),
            eq(paymentHoldReviews.decision, HoldDecision.CAPTURE),
          ),
        )
        .returning();
      if (corrected) {
        return { review: corrected, row };
      }
      return claimReview(event, logger, observedAt, scheduled);
    }
    return { review: existing, row };
  }
  const furtherPayment = row ? isFurtherPayment(row, event.paymentId) : false;
  if (row && !furtherPayment) {
    await markCheckout(row.id, event.paymentId, RiskHoldState.HELD);
  }
  const { assessment, decision, reason } = await scoreHold(
    row,
    event,
    observedAt,
    logger,
    scheduled,
  );
  const [inserted] = await db
    .insert(paymentHoldReviews)
    .values({
      providerPaymentId: event.paymentId,
      authorizedAt: event.authorizedAt,
      // Linked to its own row once a captured further payment settles.
      paymentTransactionId: furtherPayment ? null : (row?.id ?? null),
      userId: row?.userId ?? null,
      decision,
      reason,
      score: assessment?.score ?? null,
      level: assessment?.level ?? null,
      outcome: HoldOutcome.PENDING,
    })
    .onConflictDoNothing({ target: paymentHoldReviews.providerPaymentId })
    .returning();
  if (inserted) {
    return { review: inserted, row };
  }
  return claimReview(event, logger, observedAt, scheduled);
}

type Execution =
  | { ok: true; outcome: typeof HoldOutcomeValue; payment: WhopPayment | null }
  | { ok: false; message: string };

function settledExecution(
  payment: WhopPayment,
  voiding: boolean,
): Execution | undefined {
  if (isPaid(payment)) {
    return {
      ok: true,
      outcome: voiding
        ? HoldOutcome.CAPTURED_BEFORE_VOID
        : HoldOutcome.CAPTURED,
      payment,
    };
  }
  if (isReleased(payment)) {
    return {
      ok: true,
      outcome: voiding
        ? HoldOutcome.VOIDED
        : HoldOutcome.RELEASED_BEFORE_CAPTURE,
      payment,
    };
  }
  return undefined;
}

/** Call Whop; on an error, read the payment to settle races with Whop itself. */
async function execute(
  review: Review,
  scheduled: boolean,
  settledPayment?: WhopPayment,
): Promise<Execution> {
  const paymentId = review.providerPaymentId;
  // The persisted score is authoritative even if an older delivery wrote
  // an inconsistent decision.
  const decision =
    review.level === PaymentRiskLevel.CLEAR ||
    (scheduled && review.decision === HoldDecision.REVIEW)
      ? holdDecisionForLevel(review.level, scheduled)
      : review.decision;
  if (settledPayment) {
    return (
      settledExecution(settledPayment, decision === HoldDecision.VOID) ?? {
        ok: false,
        message: "Whop payment is not settled",
      }
    );
  }
  if (decision === HoldDecision.REVIEW) {
    return { ok: true, outcome: HoldOutcome.HELD, payment: null };
  }
  const voiding = decision !== HoldDecision.CAPTURE;
  const result = voiding
    ? await voidWhopPayment(paymentId, `hold-void-${paymentId}`)
    : await captureWhopPayment(paymentId, `hold-capture-${paymentId}`);
  if (result.ok) {
    return {
      ok: true,
      // A processor can confirm the release later (payment.canceled follows).
      outcome: voiding ? HoldOutcome.VOIDED : HoldOutcome.CAPTURED,
      payment: result.data,
    };
  }
  const current = await getWhopPayment(paymentId);
  if (!current.ok) {
    return {
      ok: false,
      message: `${result.status}: ${result.message.slice(0, 200)} / lookup ${current.status}`,
    };
  }
  return (
    settledExecution(current.data, voiding) ?? {
      ok: false,
      message: `${result.status}: ${result.message.slice(0, 200)} (payment ${current.data.status ?? "?"}/${current.data.substatus ?? "?"})`,
    }
  );
}

async function sendVoidNotice(
  review: Review,
  amount: RefundMailAmount | null,
  logger: EndpointLogger,
): Promise<void> {
  if (!review.userId || !amount) {
    logger.error("Voided hold notice not sent: buyer or amount unknown", {
      reviewId: review.id,
    });
    return;
  }
  const [buyer] = await db
    .select({ email: users.email, locale: users.locale })
    .from(users)
    .where(eq(users.id, review.userId))
    .limit(1);
  if (!buyer?.email) {
    logger.error("Voided hold notice not sent: buyer has no email", {
      reviewId: review.id,
    });
    return;
  }
  const locale = await accountCorrespondenceLocale(
    review.userId,
    buyer.locale,
    logger,
  );
  const [claimed] = await db
    .update(paymentHoldReviews)
    .set({ noticeClaimedAt: new Date() })
    .where(
      and(
        eq(paymentHoldReviews.id, review.id),
        isNull(paymentHoldReviews.noticeClaimedAt),
      ),
    )
    .returning({ id: paymentHoldReviews.id });
  if (!claimed) {
    return;
  }
  const { t } = scopedTranslation.scopedT(locale);
  const highRiskOffer = review.reason === HoldReason.HIGH_RISK_OFFER;
  const sent = await sendViaPlatformMailer(
    {
      templateId: "hold-voided",
      to: buyer.email,
      subject: highRiskOffer ? t("reason.highRiskOffer") : t("email.subject"),
      replyToEmail: PLATFORM_SENDER,
      jsx: HoldVoidedEmail({
        locale: locale,
        recipientEmail: buyer.email,
        tracking: createTrackingContext(locale),
        optionsUrl: publicLink("/subscription/buy", { reader: locale }),
        appealUrl: publicLink(buildCardPaymentAppealLink(locale), {
          reader: locale,
        }),
        amount,
        highRiskOffer,
      }),
    },
    logger,
    locale,
  );
  if (!sent.ok) {
    logger.error("Voided hold notice could not be confirmed", {
      reviewId: review.id,
    });
    return;
  }
  await db
    .update(paymentHoldReviews)
    .set({ noticeSentAt: new Date() })
    .where(eq(paymentHoldReviews.id, review.id));
}

/**
 * Decide a Whop review hold on `payment.authorized` or from the sweeper.
 * Scheduled holds capture unless scoring finds CLEAR fraud. An explicit
 * manual authorization can stay open for review. Credits follow only from
 * the `payment.succeeded` Whop sends after the capture. Idempotent: the
 * first delivery records the decision, retries only finish executing it.
 * A failed Whop call returns an error so Whop redelivers the event.
 */
export async function decideWhopHold(
  event: HeldPaymentEvent,
  logger: EndpointLogger,
  observedAt = new Date(),
): Promise<ResponseType<{ outcome: typeof HoldOutcomeValue }>> {
  try {
    const result = await withWhopHoldLock(`whop-hold:${event.paymentId}`, () =>
      completeWhopHold(event, logger, observedAt),
    );
    if (result) {
      return result;
    }
    return fail({
      message: scopedTranslation.scopedT(defaultLocale).t("errors.decision", {
        error: "Another delivery is processing this authorization",
      }),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
  } catch (error) {
    logger.error("Could not lock Whop hold decision", {
      paymentId: event.paymentId,
      error: parseError(error),
    });
    return fail({
      message: scopedTranslation.scopedT(defaultLocale).t("errors.decision", {
        error: parseError(error).message,
      }),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
}

/** Finalize a review whose provider action completed before the runner stopped. */
export function reconcileSettledWhopHold(
  payment: WhopPayment,
  logger: EndpointLogger,
  observedAt: Date,
): Promise<ResponseType<{ outcome: typeof HoldOutcomeValue }>> {
  if (!isPaid(payment) && !isReleased(payment)) {
    return Promise.resolve(success({ outcome: HoldOutcome.HELD }));
  }
  return decideWhopHold(
    {
      paymentId: payment.id,
      checkoutSessionId: payment.checkout_configuration_id ?? undefined,
      payment,
    },
    logger,
    observedAt,
  );
}

const isReadyForDecision = (payment: WhopPayment): boolean =>
  isWhopPaymentHeld(payment) && payment.substatus === WHOP_HELD_SUBSTATUS;

/** Waits before each further read of an authorization Whop still completes. */
const AUTHORIZATION_READ_DELAYS_MS = [500, 1_000, 2_000];

/**
 * Whop sends `payment.authorized` before its own API has finished the
 * authorization (prod 2026-12-30 W6JO-nWC: `authorized` / `incomplete`, ready
 * on the redelivery 36 s later). Read again for a moment. A payment that stays
 * incomplete still fails, and Whop redelivers the event.
 */
async function readAuthorizedPayment(
  paymentId: string,
): ReturnType<typeof getWhopPayment> {
  let read = await getWhopPayment(paymentId);
  for (const delay of AUTHORIZATION_READ_DELAYS_MS) {
    if (
      !read.ok ||
      !isWhopPaymentHeld(read.data) ||
      isReadyForDecision(read.data)
    ) {
      break;
    }
    await sleep(delay);
    read = await getWhopPayment(paymentId);
  }
  return read;
}

async function completeWhopHold(
  event: HeldPaymentEvent,
  logger: EndpointLogger,
  observedAt: Date,
): Promise<ResponseType<{ outcome: typeof HoldOutcomeValue }>> {
  try {
    const existing = await loadReview(event.paymentId);
    if (existing && existing.outcome !== HoldOutcome.PENDING) {
      return success({ outcome: existing.outcome });
    }

    const delivery = "body" in event ? readHeldWebhook(event.body) : undefined;
    const signed = whopPaymentSchema.safeParse(
      delivery?.data ?? ("payment" in event ? event.payment : undefined),
    ).data;
    // A redelivery can lag a capture or void. Verify current state before
    // issuing a new action. Recovery already supplies an authenticated read.
    const refreshed =
      "body" in event ? await readAuthorizedPayment(event.paymentId) : null;
    const payment = refreshed?.ok
      ? refreshed.data
      : "payment" in event
        ? event.payment
        : undefined;
    if (
      !payment ||
      payment.id !== event.paymentId ||
      (signed?.account_id &&
        payment.account_id &&
        signed.account_id !== payment.account_id)
    ) {
      logger.error("Could not confirm current Whop authorization", {
        paymentId: event.paymentId,
        status: refreshed && !refreshed.ok ? refreshed.status : undefined,
      });
      return fail({
        message: scopedTranslation.scopedT(defaultLocale).t("errors.decision", {
          error:
            "Whop authorization lookup failed or returned a different payment",
        }),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }
    const settled = isPaid(payment) || isReleased(payment);
    if (!settled && !isReadyForDecision(payment)) {
      logger.error("Whop authorization is not ready for a decision", {
        paymentId: event.paymentId,
        status: payment.status,
        substatus: payment.substatus,
      });
      return fail({
        message: scopedTranslation.scopedT(defaultLocale).t("errors.decision", {
          error: "Whop authorization is not ready for capture or void",
        }),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }
    if (
      settled &&
      !existing &&
      (!isPaid(payment) || !signed || !isWhopPaymentHeld(signed))
    ) {
      return success({
        outcome: isPaid(payment)
          ? HoldOutcome.CAPTURED
          : HoldOutcome.RELEASED_BEFORE_CAPTURE,
      });
    }
    // A review rule can authorize a hold before Whop assigns a capture
    // deadline. The scoring policy still distinguishes a scheduled capture
    // from an authorization that can stay open for manual review.
    const schedule =
      settled && signed?.auto_capture_at !== undefined
        ? signed.auto_capture_at
        : (payment.auto_capture_at ?? signed?.auto_capture_at);
    const scheduled = Boolean(schedule);
    const attemptedAt = paymentEvidenceDate(
      signed?.last_payment_attempt_at ?? payment.last_payment_attempt_at,
    );
    const authorizedAt =
      attemptedAt ??
      paymentEvidenceDate(delivery?.timestamp) ??
      event.authorizedAt;
    const cutoff =
      attemptedAt && attemptedAt < observedAt ? attemptedAt : observedAt;
    const { review, row } =
      settled && existing
        ? { review: existing, row: await findCheckoutRow(event) }
        : await claimReview(
            { ...event, authorizedAt, currentPayment: payment },
            logger,
            cutoff,
            scheduled,
          );
    const executed = await execute(
      review,
      scheduled,
      settled ? payment : undefined,
    );
    if (!executed.ok) {
      await db
        .update(paymentHoldReviews)
        .set({ providerError: executed.message })
        .where(eq(paymentHoldReviews.id, review.id));
      logger.error("Held Whop payment decision could not be executed", {
        paymentId: review.providerPaymentId,
        decision: review.decision,
        error: executed.message,
      });
      return fail({
        message: scopedTranslation
          .scopedT(defaultLocale)
          .t("errors.decision", { error: executed.message }),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }
    const { outcome } = executed;
    if (
      outcome === HoldOutcome.CAPTURED_BEFORE_VOID &&
      review.reason !== HoldReason.HIGH_RISK_OFFER &&
      (review.decision === HoldDecision.VOID ||
        review.level === PaymentRiskLevel.CLEAR)
    ) {
      // The success webhook checks the same decision before granting access.
      // If it already claimed the exact payment, run that admission again so
      // a late authorization still reverses the captured payment.
      const captured = await findCheckoutRow({ paymentId: event.paymentId });
      if (captured?.userId && captured.status !== PaymentStatus.FAILED) {
        const admission = await admitVerifiedCardPurchase({
          payment: captured,
          userId: captured.userId,
          providerPaymentId: event.paymentId,
          providerMembershipId: executed.payment?.membership_id,
          locale: defaultLocale,
          logger,
        });
        if (!admission.success) {
          return admission;
        }
      }
    }
    const voided = outcome === HoldOutcome.VOIDED;
    if (
      row &&
      outcome !== HoldOutcome.HELD &&
      !isFurtherPayment(row, review.providerPaymentId)
    ) {
      await markCheckout(
        row.id,
        review.providerPaymentId,
        voided || outcome === HoldOutcome.RELEASED_BEFORE_CAPTURE
          ? RiskHoldState.VOIDED
          : RiskHoldState.CAPTURED,
      );
    }
    if (outcome === HoldOutcome.CAPTURED_BEFORE_VOID) {
      logger.error("Held Whop payment was captured before our void", {
        paymentId: review.providerPaymentId,
        transactionId: row?.id ?? null,
      });
    }
    if (voided && review.userId && review.level === PaymentRiskLevel.CLEAR) {
      // A voided payment never settles, so nothing else stores its card. The
      // block below reaches the next account on this card only through it.
      if (row) {
        await recordCardPaymentIdentity(
          row.id,
          whopCardLinkKeys(paymentEvidenceSchema.safeParse(payment).data ?? {}),
        );
      }
      await setCardPaymentsBlock({
        userId: review.userId,
        blocked: true,
        reason: cardPaymentBlockReasons.riskHoldVoid,
        actorUserId: null,
        sourceId: review.id,
      });
    }
    // Leave the review recoverable until checkout state and the card block
    // are durable. Both writes use the same payment/review identity on retry.
    const [completed] = await db
      .update(paymentHoldReviews)
      .set({ outcome, completedAt: new Date(), providerError: null })
      .where(
        and(
          eq(paymentHoldReviews.id, review.id),
          eq(paymentHoldReviews.outcome, HoldOutcome.PENDING),
        ),
      )
      .returning({ id: paymentHoldReviews.id });
    if (!completed) {
      const current = await loadReview(review.providerPaymentId);
      return success({ outcome: current?.outcome ?? outcome });
    }
    if (voided) {
      await sendVoidNotice(
        review,
        whopHeldBuyerAmount(signed ?? executed.payment),
        logger,
      );
    }
    logger.info("Held Whop payment decided", {
      paymentId: review.providerPaymentId,
      decision: review.decision,
      reason: review.reason,
      level: review.level,
      score: review.score,
      outcome,
    });
    return success({ outcome });
  } catch (error) {
    logger.error("Held Whop payment decision failed", {
      paymentId: event.paymentId,
      error: parseError(error),
    });
    return fail({
      message: scopedTranslation
        .scopedT(defaultLocale)
        .t("errors.decision", { error: parseError(error).message }),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
}
