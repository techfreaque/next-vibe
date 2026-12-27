/**
 * When a protective refund case is finished.
 *
 * Every payment went back to the customer (our refund confirmed, or the card
 * issuer took it back: a lost dispute, or one settled by refunding the charge;
 * the provider then refuses our refund) and every membership has ended.
 */

import "server-only";

import {
  and,
  eq,
  exists,
  inArray,
  isNull,
  ne,
  not,
  notExists,
  or,
  type SQL,
} from "drizzle-orm";
import { db } from "next-vibe/database";

import { paymentDisputes } from "../../db";
import { DisputeStatus } from "../../enum";
import {
  protectiveRefundCases,
  protectiveRefundMemberships,
  protectiveRefundPayments,
} from "./db";

/** The money of this case payment is back with the customer. */
function paymentReturned(): SQL | undefined {
  return or(
    eq(protectiveRefundPayments.status, "refunded"),
    and(
      // A refund still in flight keeps its own verdict.
      inArray(protectiveRefundPayments.status, ["failed", "unsupported"]),
      exists(
        db
          .select({ id: paymentDisputes.id })
          .from(paymentDisputes)
          .where(
            and(
              eq(
                paymentDisputes.transactionId,
                protectiveRefundPayments.paymentId,
              ),
              inArray(paymentDisputes.status, [
                DisputeStatus.LOST,
                DisputeStatus.CHARGE_REFUNDED,
              ]),
            ),
          ),
      ),
    ),
  );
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
