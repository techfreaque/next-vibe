/**
 * Provider disputes and issuer alerts -> payment_disputes rows.
 *
 * Every dispute the provider reports (Stripe / Whop `dispute.*`) and every
 * refund the provider made on the card issuer's alert (Whop dispute
 * protection, `dispute_alert`) is one row next to the payment, so the dispute
 * rate, the risk scoring (prior disputes of the account) and the oversight
 * view see them. Idempotent: one row per (payment, provider dispute id); a
 * later delivery updates the status.
 */

import "server-only";

import { and, eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { paymentDisputes, paymentTransactions } from "../db";
import {
  DisputeStatus,
  type DisputeStatusValue,
  type PaymentProviderValue,
} from "../enum";
import { minorToDecimal } from "../money";

type Currency = typeof paymentTransactions.$inferSelect.currency;

/** Dispute id prefix of an issuer alert the provider refunded at once. */
export const ISSUER_ALERT_DISPUTE_PREFIX = "issuer_alert:";
/** Reason stored on an issuer-alert row (Whop's refund reason). */
export const ISSUER_ALERT_REASON = "dispute_alert";

const statusByProvider: Record<string, typeof DisputeStatusValue> = {
  warning_needs_response: DisputeStatus.WARNING_NEEDS_RESPONSE,
  warning_under_review: DisputeStatus.WARNING_UNDER_REVIEW,
  warning_closed: DisputeStatus.WARNING_CLOSED,
  needs_response: DisputeStatus.NEEDS_RESPONSE,
  under_review: DisputeStatus.UNDER_REVIEW,
  charge_refunded: DisputeStatus.CHARGE_REFUNDED,
  // Whop: the customer was refunded before any ruling.
  prevented: DisputeStatus.CHARGE_REFUNDED,
  won: DisputeStatus.WON,
  lost: DisputeStatus.LOST,
};

/** Provider status (Stripe / Whop wording) -> our status; open by default. */
export function disputeStatusFromProvider(
  status: string | null | undefined,
): typeof DisputeStatusValue {
  return (
    statusByProvider[(status ?? "").toLowerCase()] ??
    DisputeStatus.NEEDS_RESPONSE
  );
}

export interface ProviderDisputeInput {
  provider: typeof PaymentProviderValue;
  /** Our payment row, else the provider's payment / intent id. */
  transactionId: string | null;
  paymentIntentId: string | null;
  providerDisputeId: string;
  status: typeof DisputeStatusValue;
  reason: string | null;
  /** Disputed amount in minor units; null = the whole payment. */
  amountMinor: number | null;
  currency: string | null;
}

export type ProviderDisputeOutcome =
  | "recorded"
  | "updated"
  | "unchanged"
  | "missingPayment";

export async function recordProviderDispute(
  input: ProviderDisputeInput,
  logger: EndpointLogger,
): Promise<ProviderDisputeOutcome> {
  const match = input.transactionId
    ? eq(paymentTransactions.id, input.transactionId)
    : input.paymentIntentId
      ? and(
          eq(paymentTransactions.provider, input.provider),
          eq(
            paymentTransactions.providerPaymentIntentId,
            input.paymentIntentId,
          ),
        )
      : undefined;
  const [payment] = match
    ? await db
        .select({
          id: paymentTransactions.id,
          userId: paymentTransactions.userId,
          deletedUserRef: paymentTransactions.deletedUserRef,
          amount: paymentTransactions.amount,
          currency: paymentTransactions.currency,
        })
        .from(paymentTransactions)
        .where(match)
        .limit(1)
    : [];
  if (!payment) {
    logger.warn("Dispute could not be matched to a payment", {
      providerDisputeId: input.providerDisputeId,
      paymentIntentId: input.paymentIntentId,
    });
    return "missingPayment";
  }
  const sameCurrency: Currency | null =
    input.currency?.toUpperCase() === payment.currency
      ? payment.currency
      : null;
  const amount =
    sameCurrency && input.amountMinor !== null && input.amountMinor > 0
      ? minorToDecimal(input.amountMinor)
      : payment.amount;

  const [existing] = await db
    .select({ id: paymentDisputes.id, status: paymentDisputes.status })
    .from(paymentDisputes)
    .where(
      and(
        eq(paymentDisputes.transactionId, payment.id),
        eq(paymentDisputes.providerDisputeId, input.providerDisputeId),
      ),
    )
    .limit(1);
  if (existing) {
    if (existing.status === input.status) {
      return "unchanged";
    }
    await db
      .update(paymentDisputes)
      .set({ status: input.status, updatedAt: new Date() })
      .where(eq(paymentDisputes.id, existing.id));
    return "updated";
  }
  const [inserted] = await db
    .insert(paymentDisputes)
    .values({
      userId: payment.userId,
      deletedUserRef: payment.deletedUserRef,
      transactionId: payment.id,
      providerDisputeId: input.providerDisputeId,
      amount,
      currency: payment.currency,
      status: input.status,
      reason: input.reason,
      metadata: { provider: input.provider },
    })
    .onConflictDoNothing({
      target: [
        paymentDisputes.transactionId,
        paymentDisputes.providerDisputeId,
      ],
    })
    .returning({ id: paymentDisputes.id });
  if (!inserted) {
    return "unchanged";
  }
  // One flagged payment puts the buyer's other payments in question.
  const { reviewIssuerFlag } = await import("../risk/issuer-flag");
  await reviewIssuerFlag(
    {
      transactionId: payment.id,
      reason: input.reason,
      event: { kind: "dispute", status: input.status },
    },
    logger,
  );
  return "recorded";
}
