/**
 * When a protective refund case is finished.
 *
 * Every payment went back to the customer (our refund confirmed, or the card
 * issuer took it back: a lost dispute, or one settled by refunding the charge;
 * the provider then refuses our refund, or a refund made outside the case) and
 * every membership has ended.
 */

import "server-only";

import {
  and,
  eq,
  exists,
  inArray,
  isNull,
  lt,
  ne,
  not,
  notExists,
  notInArray,
  or,
  type SQL,
} from "drizzle-orm";
import { db } from "next-vibe/database";

import { paymentDisputes, paymentTransactions } from "../../db";
import { DisputeStatus, PaymentStatus } from "../../enum";
import {
  protectiveRefundCases,
  protectiveRefundMemberships,
  protectiveRefundPayments,
} from "./db";

/** A dispute of this case payment, by its verdict. */
function disputed(verdict: SQL): SQL {
  return exists(
    db
      .select({ id: paymentDisputes.id })
      .from(paymentDisputes)
      .where(
        and(
          eq(paymentDisputes.transactionId, protectiveRefundPayments.paymentId),
          verdict,
        ),
      ),
  );
}

/** The money of this case payment is back with the customer. */
function paymentReturned(): SQL | undefined {
  return or(
    eq(protectiveRefundPayments.status, "refunded"),
    and(
      // A refund still in flight keeps its own verdict.
      inArray(protectiveRefundPayments.status, ["failed", "unsupported"]),
      or(
        disputed(
          inArray(paymentDisputes.status, [
            DisputeStatus.LOST,
            DisputeStatus.CHARGE_REFUNDED,
          ]),
        ),
        exists(
          db
            .select({ id: paymentTransactions.id })
            .from(paymentTransactions)
            .where(
              and(
                eq(paymentTransactions.id, protectiveRefundPayments.paymentId),
                eq(paymentTransactions.status, PaymentStatus.REFUNDED),
              ),
            ),
        ),
      ),
    ),
  );
}

/**
 * What cases opened before `before` still owe: refunds that did not reach the
 * customer and plans that still run. A payment the card issuer is deciding on
 * is left out until the dispute is closed.
 */
export async function listOverdueCaseWork(
  before: Date,
): Promise<{ caseId: string; item: string; status: string }[]> {
  const returned = paymentReturned();
  if (!returned) {
    return [];
  }
  const overdue = and(
    isNull(protectiveRefundCases.completedAt),
    lt(protectiveRefundCases.createdAt, before),
  );
  const payments = await db
    .select({
      caseId: protectiveRefundPayments.caseId,
      item: protectiveRefundPayments.paymentId,
      status: protectiveRefundPayments.status,
    })
    .from(protectiveRefundPayments)
    .innerJoin(
      protectiveRefundCases,
      eq(protectiveRefundCases.id, protectiveRefundPayments.caseId),
    )
    .where(
      and(
        overdue,
        not(returned),
        not(
          disputed(
            notInArray(paymentDisputes.status, [
              DisputeStatus.WON,
              DisputeStatus.WARNING_CLOSED,
            ]),
          ),
        ),
      ),
    );
  const memberships = await db
    .select({
      caseId: protectiveRefundMemberships.caseId,
      item: protectiveRefundMemberships.membershipKey,
      status: protectiveRefundMemberships.status,
    })
    .from(protectiveRefundMemberships)
    .innerJoin(
      protectiveRefundCases,
      eq(protectiveRefundCases.id, protectiveRefundMemberships.caseId),
    )
    .where(and(overdue, ne(protectiveRefundMemberships.status, "canceled")));
  return [...payments, ...memberships];
}

/**
 * Marks finished cases as completed; one case, or every open one. A dispute
 * closes long after the refund run, so the resume task calls this as well.
 */
export async function completeFinishedCases(caseId?: string): Promise<number> {
  const returned = paymentReturned();
  if (!returned) {
    return 0;
  }
  const completed = await db
    .update(protectiveRefundCases)
    .set({ completedAt: new Date() })
    .where(
      and(
        caseId ? eq(protectiveRefundCases.id, caseId) : undefined,
        isNull(protectiveRefundCases.completedAt),
        exists(
          db
            .select({ id: protectiveRefundPayments.paymentId })
            .from(protectiveRefundPayments)
            .where(
              eq(protectiveRefundPayments.caseId, protectiveRefundCases.id),
            ),
        ),
        notExists(
          db
            .select({ id: protectiveRefundPayments.paymentId })
            .from(protectiveRefundPayments)
            .where(
              and(
                eq(protectiveRefundPayments.caseId, protectiveRefundCases.id),
                not(returned),
              ),
            ),
        ),
        notExists(
          db
            .select({ id: protectiveRefundMemberships.id })
            .from(protectiveRefundMemberships)
            .where(
              and(
                eq(
                  protectiveRefundMemberships.caseId,
                  protectiveRefundCases.id,
                ),
                ne(protectiveRefundMemberships.status, "canceled"),
              ),
            ),
        ),
      ),
    )
    .returning({ id: protectiveRefundCases.id });
  return completed.length;
}
