import "server-only";

import { and, eq, inArray, isNull, or, sql } from "drizzle-orm";
import { coreClientEnv as envClient } from "next-vibe/core/env-client";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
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
import type { z } from "zod";

import { createTrackingContext } from "@/messenger/providers/email/smtp-client/components/tracking_context.email";
import {
  PLATFORM_SENDER,
  sendViaPlatformMailer,
} from "@/messenger/system-mailbox/platform-send";

import {
  RISK_HOLD_METADATA_KEY,
  RISK_HOLD_PAYMENT_ID_KEY,
  RISK_HOLD_VOID_FAILURE_CODE,
  RiskHoldState,
  type RiskHoldStateValue,
} from "../../checkout/risk-hold";
import { paymentTransactions } from "../../db";
import { PaymentProvider, PaymentStatus } from "../../enum";
import {
  captureWhopPayment,
  getWhopPayment,
  voidWhopPayment,
  type WhopMoney,
  whopMoneyToMinor,
  type WhopPayment,
  whopPaymentSchema,
} from "../../providers/whop/api";
import { whopEnvelopeSchema } from "../../providers/whop/events";
import { cardPaymentBlockReasons } from "../card-block/db";
import { setCardPaymentsBlock } from "../card-block/state";
import { assessHeldCardPayment } from "../facts";
import type { RefundMailAmount } from "../protective-refund/email";
import { whopEvidenceFromPayment } from "../provider-evidence";
import type { ScoredPaymentRisk } from "../rules";
import { paymentHoldReviews } from "./db";
import { HoldVoidedEmail } from "./email";
import {
  HoldDecision,
  HoldOutcome,
  type HoldOutcomeValue,
  HoldReason,
} from "./enum";
import { scopedTranslation } from "./i18n";
import { holdDecisionForLevel } from "./policy";

type Review = typeof paymentHoldReviews.$inferSelect;
type Payment = typeof paymentTransactions.$inferSelect;

/** What the held-payment event carries (normalized by the Whop mapper). */
export interface HeldPaymentEvent {
  paymentId: string;
  checkoutSessionId?: string;
  /** Signed webhook body: its `data` is the Whop payment object. */
  body: string;
}

type SignedPayment = z.infer<typeof whopEnvelopeSchema>["data"];

function readSignedPayment(body: string): SignedPayment | null {
  try {
    const envelope = whopEnvelopeSchema.safeParse(JSON.parse(body));
    return envelope.success ? envelope.data.data : null;
  } catch {
    return null;
  }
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

function buyerAmount(payment: WhopPayment | null): RefundMailAmount | null {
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
  event: HeldPaymentEvent,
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
    .limit(1);
  return row;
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

/** Score the hold. Any failure means capture: never keep a buyer waiting. */
async function scoreHold(
  row: Payment,
  signedPayment: SignedPayment | null,
  logger: EndpointLogger,
): Promise<ScoredPaymentRisk | null> {
  try {
    const evidence = signedPayment
      ? whopEvidenceFromPayment(signedPayment)
      : null;
    if (!evidence) {
      logger.error("Held Whop payment has no readable evidence; capturing", {
        transactionId: row.id,
      });
      return null;
    }
    const assessment = await assessHeldCardPayment(
      row,
      evidence,
      new Date(),
      logger,
    );
    if (!assessment) {
      logger.error("Held Whop payment could not be scored; capturing", {
        transactionId: row.id,
      });
    }
    return assessment;
  } catch (error) {
    logger.error("Held Whop payment scoring failed; capturing", {
      transactionId: row.id,
      error: parseError(error),
    });
    return null;
  }
}

/** Record the decision once; a racing delivery reads the first one. */
async function claimReview(
  event: HeldPaymentEvent,
  logger: EndpointLogger,
): Promise<{ review: Review; row: Payment | undefined }> {
  const [existing] = await db
    .select()
    .from(paymentHoldReviews)
    .where(eq(paymentHoldReviews.providerPaymentId, event.paymentId))
    .limit(1);
  const row = await findCheckoutRow(event);
  if (existing) {
    return { review: existing, row };
  }
  if (row) {
    await markCheckout(row.id, event.paymentId, RiskHoldState.HELD);
  } else {
    logger.error("Held Whop payment has no checkout row; capturing", {
      paymentId: event.paymentId,
      checkoutSessionId: event.checkoutSessionId ?? null,
    });
  }
  const assessment = row
    ? await scoreHold(row, readSignedPayment(event.body), logger)
    : null;
  const [inserted] = await db
    .insert(paymentHoldReviews)
    .values({
      providerPaymentId: event.paymentId,
      paymentTransactionId: row?.id ?? null,
      userId: row?.userId ?? null,
      decision: holdDecisionForLevel(
        assessment?.level ?? null,
        assessment?.clearReason,
      ),
      reason: !row
        ? HoldReason.NO_CHECKOUT
        : assessment
          ? HoldReason.SCORE
          : HoldReason.SCORING_FAILED,
      score: assessment?.score ?? null,
      level: assessment?.level ?? null,
      outcome: HoldOutcome.PENDING,
    })
    .onConflictDoNothing({ target: paymentHoldReviews.providerPaymentId })
    .returning();
  if (inserted) {
    return { review: inserted, row };
  }
  const [winner] = await db
    .select()
    .from(paymentHoldReviews)
    .where(eq(paymentHoldReviews.providerPaymentId, event.paymentId))
    .limit(1);
  return { review: winner, row };
}

type Execution =
  | { ok: true; outcome: typeof HoldOutcomeValue; payment: WhopPayment | null }
  | { ok: false; message: string };

/** Call Whop; on an error, read the payment to settle races with Whop itself. */
async function execute(review: Review): Promise<Execution> {
  const paymentId = review.providerPaymentId;
  const voiding = review.decision === HoldDecision.VOID;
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
  if (isPaid(current.data)) {
    return {
      ok: true,
      outcome: voiding
        ? HoldOutcome.CAPTURED_BEFORE_VOID
        : HoldOutcome.CAPTURED,
      payment: current.data,
    };
  }
  if (isReleased(current.data)) {
    return {
      ok: true,
      outcome: voiding
        ? HoldOutcome.VOIDED
        : HoldOutcome.RELEASED_BEFORE_CAPTURE,
      payment: current.data,
    };
  }
  return {
    ok: false,
    message: `${result.status}: ${result.message.slice(0, 200)} (payment ${current.data.status ?? "?"}/${current.data.substatus ?? "?"})`,
  };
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
  const { t } = scopedTranslation.scopedT(buyer.locale);
  const sent = await sendViaPlatformMailer(
    {
      to: buyer.email,
      subject: t("email.subject"),
      replyToEmail: PLATFORM_SENDER,
      jsx: HoldVoidedEmail({
        locale: buyer.locale,
        recipientEmail: buyer.email,
        tracking: createTrackingContext(buyer.locale),
        optionsUrl: new URL(
          `/${buyer.locale}/subscription/buy`,
          envClient.NEXT_PUBLIC_APP_URL,
        ).href,
        amount,
      }),
    },
    logger,
    buyer.locale,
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
 * Decide a Whop review hold within seconds of `payment.authorized`: void a
 * CLEAR fraud case (nothing is charged, card payments blocked, the buyer
 * gets a calm notice), capture everything else. Credits follow only from
 * the `payment.succeeded` Whop sends after the capture. Idempotent: the
 * first delivery records the decision, retries only finish executing it.
 * A failed Whop call returns an error so Whop redelivers the event.
 */
export async function decideWhopHold(
  event: HeldPaymentEvent,
  logger: EndpointLogger,
): Promise<ResponseType<{ outcome: typeof HoldOutcomeValue }>> {
  try {
    const { review, row } = await claimReview(event, logger);
    if (review.outcome !== HoldOutcome.PENDING) {
      return success({ outcome: review.outcome });
    }
    const executed = await execute(review);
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
    await db
      .update(paymentHoldReviews)
      .set({ outcome, completedAt: new Date(), providerError: null })
      .where(eq(paymentHoldReviews.id, review.id));
    const voided = outcome === HoldOutcome.VOIDED;
    if (row) {
      await markCheckout(
        row.id,
        review.providerPaymentId,
        voided ? RiskHoldState.VOIDED : RiskHoldState.CAPTURED,
      );
    }
    if (outcome === HoldOutcome.CAPTURED_BEFORE_VOID) {
      logger.error(
        "Held Whop payment was captured before our void; refund it with the protective refund tool",
        { paymentId: review.providerPaymentId, transactionId: row?.id ?? null },
      );
    }
    if (voided && review.decision === HoldDecision.VOID) {
      if (review.userId) {
        await setCardPaymentsBlock({
          userId: review.userId,
          blocked: true,
          reason: cardPaymentBlockReasons.riskHoldVoid,
          actorUserId: null,
          sourceId: review.id,
        });
      }
      const signed = whopPaymentSchema.safeParse(readSignedPayment(event.body));
      await sendVoidNotice(
        review,
        buyerAmount(signed.success ? signed.data : executed.payment),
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
