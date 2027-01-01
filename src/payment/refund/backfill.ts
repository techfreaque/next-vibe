/**
 * Replay provider refunds from the webhook log into payment_refunds.
 *
 * Refund webhooks ran the clawback and marked the payment refunded, but no
 * code wrote the refund itself until 2026-12-11, so the payments list,
 * revenue reports and the customer view showed no refunded money. This
 * replays every processed refund delivery (Whop `refund.*`, Stripe
 * `charge.refunded`) through the same recorder the live webhook uses.
 *
 * It also recovers a Whop payment that was overwritten before
 * checkout-payment.ts existed: when one checkout link was paid twice, the
 * second payment took over the checkout row and the first payment had no
 * row at all. If that first payment was refunded, its row is rebuilt from
 * the stored payment webhook (marked refunded) and its sale and refund are
 * handed to accounting capture like a fresh delivery.
 *
 * Whop webhooks do not say why Whop refunded: a dispute-protection refund
 * (reason "dispute_alert", issuer alert) is only visible in GET /refunds/{id}.
 * Each Whop refund row is looked up there once (until its providerReason is
 * stored), so older rows get the issuer-alert flag too.
 *
 * Idempotent: one refund row per (payment, provider refund id), recovered
 * rows are keyed by the payment id. Safe on every production start.
 */

import "server-only";

import { and, eq, like, or, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { paymentRefunds, paymentTransactions, paymentWebhooks } from "../db";
import { PaymentProvider, PaymentStatus } from "../enum";
import { minorToDecimal } from "../money";
import {
  getWhopRefund,
  whopMoneyToMinor,
  whopPaymentSchema,
  type WhopRefund,
  whopRefundSchema,
  type WhopResult,
} from "../providers/whop/api";
import {
  mapWhopWebhook,
  whopEnvelopeSchema,
  whopRefundDetails,
  whopRefundIsIssuerAlert,
} from "../providers/whop/events";
import { PaymentDisputeNoticeRepository } from "./dispute-notice/repository";
import {
  type ProviderRefundOutcome,
  readRefundMetadata,
  recordProviderRefund,
} from "./record";

/** Stored when Whop gave no reason for a refund (row checked). */
const WHOP_NO_REASON = "none";

/** GET /refunds/{id}; replaced in tests. */
export type WhopRefundFetcher = (
  refundId: string,
) => Promise<WhopResult<WhopRefund>>;

const REFUND_EVENT = "charge.refunded";
const WHOP_REFUND_PREFIX = "whop_refund_";
const WHOP_PAYMENT_PREFIX = "whop_payment_";

export interface RefundBackfillResult {
  seen: number;
  recorded: number;
  updated: number;
  recoveredPayments: number;
  unmatched: number;
}

const stripeChargeEventSchema = z.object({
  data: z.object({
    object: z.object({
      id: z.string(),
      payment_intent: z
        .union([z.string(), z.object({ id: z.string() })])
        .nullable()
        .optional(),
      amount: z.number().optional(),
      amount_refunded: z.number().optional(),
      currency: z.string().optional(),
      created: z.number().optional(),
    }),
  }),
});

/** The raw delivery body (stored as a JSON string in a jsonb column). */
const rawBody = sql<string>`${paymentWebhooks.data} #>> '{}'`;

type Json = z.infer<ReturnType<typeof z.json>>;

function parseJson(body: string): Json | null {
  try {
    const parsed = z.json().safeParse(JSON.parse(body));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/**
 * Rebuild the row of a Whop payment that was overwritten by a second payment
 * on the same checkout link (before checkout-payment.ts). Returns its id.
 */
async function recoverOverwrittenWhopPayment(
  paymentId: string,
  logger: EndpointLogger,
): Promise<{ transactionId: string; paymentBody: string } | null> {
  const [stored] = await db
    .select({ body: rawBody })
    .from(paymentWebhooks)
    .where(
      eq(paymentWebhooks.providerEventId, `${WHOP_PAYMENT_PREFIX}${paymentId}`),
    )
    .limit(1);
  if (!stored) {
    return null;
  }
  const envelope = whopEnvelopeSchema.safeParse(parseJson(stored.body));
  const payment = envelope.success
    ? whopPaymentSchema.safeParse(envelope.data.data)
    : null;
  const checkoutId = payment?.success
    ? payment.data.checkout_configuration_id
    : null;
  if (!payment?.success || !checkoutId) {
    return null;
  }
  const [checkoutRow] = await db
    .select()
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.provider, PaymentProvider.WHOP),
        eq(paymentTransactions.providerSessionId, checkoutId),
      ),
    )
    .limit(1);
  // Only a link another payment settled: anything else is not this case.
  if (
    !checkoutRow ||
    !checkoutRow.providerPaymentIntentId ||
    checkoutRow.providerPaymentIntentId === paymentId
  ) {
    return null;
  }
  const amountMinor = whopMoneyToMinor(payment.data.total);
  const currency = (payment.data.currency ?? "").toUpperCase();
  if (amountMinor === null || currency !== checkoutRow.currency) {
    return null;
  }
  const paidAt = payment.data.paid_at ?? payment.data.created_at;
  const createdAt = paidAt ? new Date(paidAt) : checkoutRow.createdAt;
  const checkoutMetadata = z
    .record(z.string(), z.json())
    .safeParse(checkoutRow.metadata);
  // What was bought (plan, pack, owner); not the membership the other
  // payment opened.
  const baseMetadata = checkoutMetadata.success
    ? Object.fromEntries(
        Object.entries(checkoutMetadata.data).filter(
          ([key, value]) =>
            typeof value === "string" &&
            key !== "subscriptionId" &&
            key !== "duplicateMembership",
        ),
      )
    : {};
  const [inserted] = await db
    .insert(paymentTransactions)
    .values({
      userId: checkoutRow.userId,
      provider: PaymentProvider.WHOP,
      providerSessionId: paymentId,
      providerPaymentIntentId: paymentId,
      amount: minorToDecimal(amountMinor),
      currency: checkoutRow.currency,
      mode: checkoutRow.mode,
      status: PaymentStatus.REFUNDED,
      metadata: {
        ...baseMetadata,
        checkoutSessionId: checkoutId,
        secondPaymentOfTransactionId: checkoutRow.id,
        recoveredFromWebhookLog: true,
        ...(payment.data.membership_id && {
          subscriptionId: payment.data.membership_id,
        }),
      },
      createdAt,
      updatedAt: new Date(),
    })
    .returning({ id: paymentTransactions.id });
  if (!inserted) {
    return null;
  }
  logger.info("Overwritten Whop payment recovered from the webhook log", {
    paymentId,
    checkoutId,
    transactionId: inserted.id,
    checkoutTransactionId: checkoutRow.id,
  });
  return { transactionId: inserted.id, paymentBody: stored.body };
}

/** Hand a stored Whop delivery to accounting capture (sale or refund). */
async function captureWhopDelivery(
  body: string,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<void> {
  try {
    const { PaymentAccountingCaptureRepository } =
      await import("../accounting/capture-retry/repository");
    if (!(await PaymentAccountingCaptureRepository.captureEnabled())) {
      return;
    }
    const envelope = whopEnvelopeSchema.safeParse(parseJson(body));
    if (!envelope.success) {
      return;
    }
    const refund = whopRefundSchema.safeParse(envelope.data.data);
    const embedded =
      refund.success && envelope.data.data.payment
        ? whopPaymentSchema.safeParse(envelope.data.data.payment)
        : null;
    const direct = whopPaymentSchema.safeParse(envelope.data.data);
    const payment = embedded?.success
      ? embedded.data
      : direct.success
        ? direct.data
        : null;
    const mapped = mapWhopWebhook(envelope.data, {
      membership: null,
      payment,
    });
    if (mapped.kind !== "event") {
      return;
    }
    await PaymentAccountingCaptureRepository.captureOnDelivery(
      PaymentProvider.WHOP,
      body,
      mapped.event,
      logger,
      locale,
    );
  } catch (error) {
    logger.error("Recovered Whop payment could not be captured", {
      error: parseError(error),
    });
  }
}

interface LoggedRefund {
  providerRefundId: string;
  paymentIntentId: string;
  amountMinor: number | null;
  currency: string | null;
  refundedAt: Date | null;
  reason: string | null;
  issuerAlert: boolean;
  /** Whop's own refund reason code, when the logged body has it */
  providerReason: string | null;
  reversedFraction: number;
  whop: boolean;
}

function readLoggedRefund(
  providerEventId: string,
  body: string,
): LoggedRefund | null {
  const json = parseJson(body);
  if (providerEventId.startsWith(WHOP_REFUND_PREFIX)) {
    const envelope = whopEnvelopeSchema.safeParse(json);
    const refund = envelope.success
      ? whopRefundSchema.safeParse(envelope.data.data)
      : null;
    if (!refund?.success) {
      return null;
    }
    const paymentId = refund.data.payment_id ?? refund.data.payment?.id;
    if (
      !paymentId ||
      (refund.data.status && refund.data.status !== "succeeded")
    ) {
      return null;
    }
    const details = whopRefundDetails(refund.data);
    return {
      providerRefundId: refund.data.id,
      paymentIntentId: paymentId,
      amountMinor: details.amountMinor ?? null,
      currency: details.currency ?? null,
      refundedAt: refund.data.created_at
        ? new Date(refund.data.created_at)
        : null,
      reason: details.reason ?? null,
      issuerAlert: whopRefundIsIssuerAlert(refund.data, null, null),
      providerReason: refund.data.reason ?? null,
      reversedFraction: 1,
      whop: true,
    };
  }
  const stripe = stripeChargeEventSchema.safeParse(json);
  if (!stripe.success) {
    return null;
  }
  const charge = stripe.data.data.object;
  const paymentIntentId =
    typeof charge.payment_intent === "string"
      ? charge.payment_intent
      : (charge.payment_intent?.id ?? null);
  if (!paymentIntentId) {
    return null;
  }
  return {
    providerRefundId: charge.id,
    paymentIntentId,
    amountMinor: charge.amount_refunded ?? null,
    currency: charge.currency ?? null,
    refundedAt: null,
    reason: null,
    issuerAlert: false,
    providerReason: null,
    reversedFraction:
      charge.amount && charge.amount > 0
        ? (charge.amount_refunded ?? charge.amount) / charge.amount
        : 1,
    whop: false,
  };
}

/**
 * Whop's reason for one refund, asked once: skipped when the logged body
 * already flags the issuer alert or the row already stores the reason.
 */
async function whopRefundReason(
  refund: LoggedRefund,
  transactionId: string,
  fetchWhopRefund: WhopRefundFetcher,
  logger: EndpointLogger,
): Promise<{ issuerAlert: boolean; providerReason: string | null }> {
  const known = {
    issuerAlert: refund.issuerAlert,
    providerReason: refund.providerReason,
  };
  if (!refund.whop || refund.issuerAlert || refund.providerReason) {
    return known;
  }
  const [stored] = await db
    .select({ metadata: paymentRefunds.metadata })
    .from(paymentRefunds)
    .where(
      and(
        eq(paymentRefunds.transactionId, transactionId),
        eq(paymentRefunds.providerRefundId, refund.providerRefundId),
      ),
    )
    .limit(1);
  const metadata = stored ? readRefundMetadata(stored.metadata) : null;
  if (metadata?.providerReason !== undefined) {
    return known;
  }
  const fetched = await fetchWhopRefund(refund.providerRefundId);
  if (!fetched.ok) {
    logger.warn("Whop refund lookup failed during backfill", {
      providerRefundId: refund.providerRefundId,
      error: fetched.message,
    });
    return known;
  }
  return {
    issuerAlert: whopRefundIsIssuerAlert(fetched.data, null, null),
    // "none" marks the row as checked, so the next start does not ask again.
    providerReason: fetched.data.reason ?? WHOP_NO_REASON,
  };
}

export async function backfillRefundsFromWebhooks(
  logger: EndpointLogger,
  locale: CountryLanguage,
  fetchWhopRefund: WhopRefundFetcher = getWhopRefund,
): Promise<RefundBackfillResult> {
  const result: RefundBackfillResult = {
    seen: 0,
    recorded: 0,
    updated: 0,
    recoveredPayments: 0,
    unmatched: 0,
  };
  const deliveries = await db
    .select({
      providerEventId: paymentWebhooks.providerEventId,
      body: rawBody,
      receivedAt: paymentWebhooks.createdAt,
    })
    .from(paymentWebhooks)
    .where(
      and(
        eq(paymentWebhooks.eventType, REFUND_EVENT),
        eq(paymentWebhooks.processed, true),
        // NOWPayments refunds key on the invoice id; none were ever received.
        or(
          like(paymentWebhooks.providerEventId, `${WHOP_REFUND_PREFIX}%`),
          like(paymentWebhooks.providerEventId, "evt_%"),
        ),
      ),
    )
    .orderBy(paymentWebhooks.createdAt);

  for (const delivery of deliveries) {
    const refund = readLoggedRefund(delivery.providerEventId, delivery.body);
    if (!refund) {
      continue;
    }
    result.seen += 1;
    let [payment] = await db
      .select({ id: paymentTransactions.id })
      .from(paymentTransactions)
      .where(
        eq(paymentTransactions.providerPaymentIntentId, refund.paymentIntentId),
      )
      .limit(1);
    let recoveredPaymentBody: string | null = null;
    if (!payment && refund.whop) {
      const recovered = await recoverOverwrittenWhopPayment(
        refund.paymentIntentId,
        logger,
      );
      if (recovered) {
        payment = { id: recovered.transactionId };
        recoveredPaymentBody = recovered.paymentBody;
        result.recoveredPayments += 1;
      }
    }
    if (!payment) {
      result.unmatched += 1;
      logger.warn("Logged refund has no payment row", {
        providerEventId: delivery.providerEventId,
        paymentIntentId: refund.paymentIntentId,
      });
      continue;
    }
    const whopReason = await whopRefundReason(
      refund,
      payment.id,
      fetchWhopRefund,
      logger,
    );
    const outcome: ProviderRefundOutcome = await recordProviderRefund(
      {
        payment: {
          transactionId: payment.id,
          paymentIntentId: null,
          providerSessionId: null,
        },
        providerRefundId: refund.providerRefundId,
        amountMinor: refund.amountMinor,
        reversedFraction: refund.reversedFraction,
        currency: refund.currency,
        refundedAt: refund.refundedAt ?? delivery.receivedAt,
        reason: refund.reason,
        issuerAlert: whopReason.issuerAlert,
        providerReason: whopReason.providerReason,
        source: "backfill",
      },
      logger,
    );
    if (outcome === "recorded") {
      result.recorded += 1;
      await PaymentDisputeNoticeRepository.endRefundedPlan(payment.id, logger);
    } else if (outcome === "updated") {
      result.updated += 1;
    }
    if (recoveredPaymentBody) {
      // Sale first, then its refund: the ledger sees both like a live delivery.
      await captureWhopDelivery(recoveredPaymentBody, logger, locale);
      await captureWhopDelivery(delivery.body, logger, locale);
    }
  }
  return result;
}
