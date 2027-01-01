import "server-only";

import { desc, eq, inArray, or } from "drizzle-orm";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";

import { paymentDisputes, paymentTransactions } from "../../db";
import { DisputeStatus, PaymentStatus } from "../../enum";
import { paymentRiskAssessments } from "../db";
import { paymentHoldReviews } from "../hold-review/db";
import { HoldOutcome } from "../hold-review/enum";
import { protectiveRefundPayments } from "../protective-refund/db";
import { PaymentAlertEvent } from "./enum";
import type { PaymentAlertFacts } from "./facts";

const closedDisputes = new Set<string>([
  DisputeStatus.WON,
  DisputeStatus.LOST,
  DisputeStatus.WARNING_CLOSED,
  DisputeStatus.CHARGE_REFUNDED,
]);

export interface AlertPayment {
  id: string;
  userId: string | null;
  amount: string;
  currency: string;
  createdAt: Date;
  /** We still have the money and nothing moves it. */
  kept: boolean;
  dispute: { open: boolean; dueBy: Date | null } | null;
  score: number | null;
  signals: (typeof paymentRiskAssessments.$inferSelect)["signals"];
}

/** Every paid payment of the account and of the case, newest first. */
export async function loadAlertPayments({
  userId,
  paymentIds,
}: Pick<PaymentAlertFacts, "userId" | "paymentIds">): Promise<AlertPayment[]> {
  const payment = paymentTransactions;
  if (!userId && paymentIds.length === 0) {
    return [];
  }
  const rows = await db
    .select({
      id: payment.id,
      userId: payment.userId,
      amount: payment.amount,
      currency: payment.currency,
      status: payment.status,
      createdAt: payment.createdAt,
      returning: protectiveRefundPayments.status,
      score: paymentRiskAssessments.score,
      signals: paymentRiskAssessments.signals,
    })
    .from(payment)
    .leftJoin(
      protectiveRefundPayments,
      eq(protectiveRefundPayments.paymentId, payment.id),
    )
    .leftJoin(
      paymentRiskAssessments,
      eq(paymentRiskAssessments.paymentTransactionId, payment.id),
    )
    .where(
      or(
        userId ? eq(payment.userId, userId) : undefined,
        paymentIds.length ? inArray(payment.id, paymentIds) : undefined,
      ),
    )
    .orderBy(desc(payment.createdAt));
  const paid = rows.filter(
    ({ status }) =>
      status === PaymentStatus.SUCCEEDED || status === PaymentStatus.REFUNDED,
  );
  const disputes = paid.length
    ? await db
        .select({
          paymentId: paymentDisputes.transactionId,
          status: paymentDisputes.status,
          dueBy: paymentDisputes.evidenceDueBy,
        })
        .from(paymentDisputes)
        .where(
          inArray(
            paymentDisputes.transactionId,
            paid.map(({ id }) => id),
          ),
        )
    : [];
  return paid.map(({ status, returning, signals, ...row }) => {
    const own = disputes.filter(({ paymentId }) => paymentId === row.id);
    const open = own.find((dispute) => !closedDisputes.has(dispute.status));
    const [dispute] = open ? [open] : own;
    return {
      ...row,
      signals: signals ?? [],
      dispute: dispute
        ? { open: open !== undefined, dueBy: dispute.dueBy }
        : null,
      kept:
        status === PaymentStatus.SUCCEEDED &&
        !open &&
        (returning === null ||
          returning === "failed" ||
          returning === "unsupported"),
    };
  });
}

export async function customerEmail(userId: string): Promise<string | null> {
  const [row] = await db
    .select({ email: users.email })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return row?.email ?? null;
}

/** Whether nothing is left to decide. */
export async function isPaymentAlertOver(
  facts: PaymentAlertFacts,
): Promise<boolean> {
  if (facts.event === PaymentAlertEvent.HELD) {
    const [review] = await db
      .select({ outcome: paymentHoldReviews.outcome })
      .from(paymentHoldReviews)
      .where(
        eq(
          paymentHoldReviews.providerPaymentId,
          facts.hold?.providerPaymentId ?? "",
        ),
      )
      .limit(1);
    return (
      review !== undefined &&
      review.outcome !== HoldOutcome.HELD &&
      review.outcome !== HoldOutcome.PENDING
    );
  }
  if (facts.event === PaymentAlertEvent.REFUNDED) {
    return facts.refund?.customerTold !== false;
  }
  if (facts.event === PaymentAlertEvent.MANY_METHODS) {
    return false;
  }
  const payments = await loadAlertPayments(facts);
  const own = payments.filter(({ id }) => facts.paymentIds.includes(id));
  return facts.event === PaymentAlertEvent.DISPUTED
    ? own.every(({ dispute }) => !dispute?.open)
    : own.every(({ kept }) => !kept);
}
