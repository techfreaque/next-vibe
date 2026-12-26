import "server-only";

import { and, eq, exists, ne, type SQL, sql } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";
import { db } from "next-vibe/database";

import { paymentRiskAssessments } from "@/payment/risk/db";
import { PaymentRiskAction } from "@/payment/risk/enum";
import { paymentHoldReviews } from "@/payment/risk/hold-review/db";
import { HoldOutcome, HoldReason } from "@/payment/risk/hold-review/enum";

/**
 * A card payment we cancelled before it was charged (held, then voided on
 * Whop). The buyer can prove the card is theirs with an ID check, the same
 * flow as for a refunded payment. A declined high-risk offer is not a card
 * problem, so it has no appeal.
 */
export function voidedHoldPayment(transactionId: AnyPgColumn): SQL {
  return exists(
    db
      .select({ id: paymentHoldReviews.id })
      .from(paymentHoldReviews)
      .where(
        and(
          eq(paymentHoldReviews.paymentTransactionId, transactionId),
          eq(paymentHoldReviews.outcome, HoldOutcome.VOIDED),
          ne(paymentHoldReviews.reason, HoldReason.HIGH_RISK_OFFER),
        ),
      ),
  );
}

/** A refunded payment (protective refund) the buyer can appeal. */
export function refundedPayment(transactionId: AnyPgColumn): SQL {
  return exists(
    db
      .select({ id: paymentRiskAssessments.paymentTransactionId })
      .from(paymentRiskAssessments)
      .where(
        and(
          eq(paymentRiskAssessments.paymentTransactionId, transactionId),
          eq(paymentRiskAssessments.action, PaymentRiskAction.REFUNDED),
        ),
      ),
  );
}

/** Payments an ID check appeal can be filed for: refunded or voided before capture. */
export function appealablePayment(transactionId: AnyPgColumn): SQL {
  return sql`(${refundedPayment(transactionId)} or ${voidedHoldPayment(transactionId)})`;
}
