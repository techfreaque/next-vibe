import "server-only";

import { and, desc, eq, gt, inArray, isNull, or, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { paymentTransactions, paymentWebhooks } from "../../db";
import { PaymentProvider, PaymentStatus } from "../../enum";
import { whopCheckoutIdSql } from "./api";
import { whopAttemptEvidenceSchema } from "./attempt-evidence";
import {
  WHOP_PAYMENT_CANCELED_EVENT,
  WHOP_PAYMENT_PENDING_EVENT,
} from "./events";

const attempt = alias(paymentTransactions, "delayed_whop_attempt");
const envelope = sql`(CASE WHEN jsonb_typeof(${paymentWebhooks.data}) = 'string'
  THEN (${paymentWebhooks.data} #>> '{}')::jsonb ELSE ${paymentWebhooks.data} END)`;
const payload = sql`${envelope}->'data'`;
const paymentId = sql<string>`${payload}->>'id'`;
const paymentMethod = sql<string | null>`${payload}->>'payment_method_type'`;

// A checkout reservation is pending as soon as the link opens. Only a signed
// payment.pending delivery proves the buyer submitted a delayed payment.
// This also reads deliveries stored before the processing UI existed.
export async function findDelayedWhopCheckout(filters: {
  userId?: string;
  paymentId?: string;
  failedSince?: Date;
}): Promise<DelayedWhopCheckout | null> {
  if (!filters.userId && !filters.paymentId) {
    return null;
  }
  const [row] = await db
    .select({
      checkout: paymentTransactions,
      paymentId,
      paymentMethod,
      pendingSince: paymentWebhooks.createdAt,
      failureCode: attempt.failureCode,
      failedAt:
        sql<Date | null>`CASE WHEN ${attempt.status} = ${PaymentStatus.FAILED} THEN ${attempt.updatedAt} END`.mapWith(
          attempt.updatedAt,
        ),
    })
    .from(paymentTransactions)
    .innerJoin(
      paymentWebhooks,
      and(
        inArray(paymentWebhooks.eventType, [
          "whop.ignored",
          WHOP_PAYMENT_PENDING_EVENT,
        ]),
        sql`${paymentWebhooks.createdAt} >= ${paymentTransactions.createdAt}`,
        sql`${envelope}->>'type' = 'payment.pending'`,
        sql`${payload}->>'status' = 'pending'`,
        sql`${whopCheckoutIdSql(payload)} = ${paymentTransactions.providerSessionId}`,
        sql`${paymentId} ~ '^pay_[A-Za-z0-9_-]+$'`,
        filters.paymentId ? eq(paymentId, filters.paymentId) : undefined,
      ),
    )
    .leftJoin(
      attempt,
      and(
        eq(attempt.provider, PaymentProvider.WHOP),
        eq(attempt.providerPaymentIntentId, paymentId),
      ),
    )
    .where(
      and(
        eq(paymentTransactions.provider, PaymentProvider.WHOP),
        filters.userId
          ? eq(paymentTransactions.userId, filters.userId)
          : undefined,
        isNull(paymentTransactions.deletedUserRef),
        or(
          isNull(paymentTransactions.providerPaymentIntentId),
          eq(paymentTransactions.providerPaymentIntentId, paymentId),
        ),
        inArray(sql`${paymentTransactions.metadata}->>'type'`, [
          "subscription",
          "credit_pack",
        ]),
        filters.userId
          ? sql`COALESCE(${paymentTransactions.metadata}->>'cardSwitchWinner', ${paymentId}) = ${paymentId}`
          : undefined,
        inArray(paymentTransactions.status, [
          PaymentStatus.PENDING,
          PaymentStatus.PROCESSING,
          PaymentStatus.FAILED,
          PaymentStatus.EXPIRED,
        ]),
        or(
          isNull(attempt.id),
          eq(attempt.status, PaymentStatus.PROCESSING),
          filters.failedSince
            ? and(
                eq(attempt.status, PaymentStatus.FAILED),
                gt(attempt.updatedAt, filters.failedSince),
              )
            : undefined,
        ),
      ),
    )
    .orderBy(
      sql`${attempt.status} = ${PaymentStatus.FAILED} NULLS FIRST`,
      desc(paymentWebhooks.createdAt),
    )
    .limit(1);
  return row ?? null;
}

export interface DelayedWhopCheckout {
  checkout: typeof paymentTransactions.$inferSelect;
  paymentId: string;
  paymentMethod: string | null;
  pendingSince: Date;
  failureCode: string | null;
  failedAt: Date | null;
}

/** Reuse a cancellation delivered before payment.pending. */
export async function recordEarlyWhopCancellation(
  delayed: DelayedWhopCheckout,
): Promise<boolean> {
  const [delivery] = await db
    .select({ evidence: sql`${payload}->'whopAttempt'` })
    .from(paymentWebhooks)
    .where(
      and(
        eq(paymentWebhooks.eventType, WHOP_PAYMENT_CANCELED_EVENT),
        eq(paymentId, delayed.paymentId),
      ),
    )
    .orderBy(desc(paymentWebhooks.createdAt))
    .limit(1);
  const parsed = whopAttemptEvidenceSchema.safeParse(delivery?.evidence);
  if (!parsed.success) {
    return false;
  }
  const { recordWhopFailure } = await import("./attempt-repository");
  return (
    (await recordWhopFailure(
      {
        id: delayed.paymentId,
        checkoutSessionId: delayed.checkout.providerSessionId ?? undefined,
        whopAttempt: parsed.data,
      },
      { signed: true },
    )) !== "settled"
  );
}

/** Close the checkout and send the same notice on failure or cancellation. */
export async function finishDelayedWhopFailure(
  delayed: DelayedWhopCheckout,
  canceled: boolean,
  logger: EndpointLogger,
): Promise<boolean> {
  const userId = delayed.checkout.userId;
  if (!userId) {
    return true;
  }
  await db
    .update(paymentTransactions)
    .set({
      status: canceled ? PaymentStatus.EXPIRED : PaymentStatus.FAILED,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(paymentTransactions.id, delayed.checkout.id),
        eq(paymentTransactions.status, PaymentStatus.PENDING),
        isNull(paymentTransactions.providerPaymentIntentId),
      ),
    );
  const { CustomerNoticeRepository } =
    await import("../../customer-notice/repository");
  return CustomerNoticeRepository.sendDelayedPaymentFailed(
    delayed.paymentId,
    userId,
    logger,
  );
}
