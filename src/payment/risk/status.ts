import "server-only";

import { and, desc, eq, exists, gt, inArray, lte, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import { z } from "zod";

import { paymentTransactions, paymentWebhooks } from "../db";
import { PaymentProvider, PaymentStatus } from "../enum";
import { decimalToMinor } from "../money";
import { paymentRiskAssessments } from "./db";
import { PaymentRiskLevel } from "./enum";
import { paymentRiskIdCheckEvents } from "./id-check/db";
import {
  WHOP_PAID_EVIDENCE_EVENTS,
  WHOP_PAYMENT_PREFIX,
  whopChecks,
  whopPaymentData,
  whopPaymentMethod,
} from "./provider-evidence";
import { isExpensiveRiskOffer } from "./rules";

export interface PaymentRiskRequirement {
  elevated: boolean;
  manualRequiredAt: Date | null;
}

const recentPackPricesSchema = z.array(
  z.object({ receipt: z.string(), amount: z.string(), currency: z.string() }),
);

/** Read the signals in one snapshot before reusing a cached unlock. */
export async function loadPaymentRiskRequirement(
  userId: string,
  cardWindow: { after: Date; through: Date },
  reader: Pick<typeof db, "select"> = db,
): Promise<PaymentRiskRequirement> {
  const latestManual = reader
    .select({
      threshold: sql<
        number | null
      >`case when ${paymentRiskIdCheckEvents.required}
      then (extract(epoch from ${paymentRiskIdCheckEvents.createdAt}) * 1000)::float8 end`,
    })
    .from(paymentRiskIdCheckEvents)
    .where(eq(paymentRiskIdCheckEvents.userId, users.id))
    .orderBy(
      desc(paymentRiskIdCheckEvents.createdAt),
      desc(paymentRiskIdCheckEvents.id),
    )
    .limit(1);
  const elevatedPayment = reader
    .select({ id: paymentRiskAssessments.paymentTransactionId })
    .from(paymentTransactions)
    .innerJoin(
      paymentRiskAssessments,
      eq(paymentRiskAssessments.paymentTransactionId, paymentTransactions.id),
    )
    .where(
      and(
        eq(paymentTransactions.userId, users.id),
        inArray(paymentRiskAssessments.level, [
          PaymentRiskLevel.HIGH_UNCLEAR,
          PaymentRiskLevel.CLEAR,
        ]),
      ),
    );
  // A low score on each charge can miss repeat funding on an aged account.
  // A single weak card check is insufficient. Require two material purchases
  // in the existing card window with independent bank checks on each purchase.
  const recentUnverifiedPacks = reader
    .select({
      prices: sql`jsonb_agg(jsonb_build_object(
        'receipt', ${paymentWebhooks.providerEventId},
        'amount', ${paymentTransactions.amount}::text,
        'currency', ${paymentTransactions.currency}
      ))`,
    })
    .from(paymentTransactions)
    .innerJoin(
      paymentWebhooks,
      eq(
        paymentWebhooks.providerEventId,
        sql`${WHOP_PAYMENT_PREFIX} || ${paymentTransactions.providerPaymentIntentId}`,
      ),
    )
    .where(
      and(
        eq(paymentTransactions.userId, users.id),
        eq(paymentTransactions.provider, PaymentProvider.WHOP),
        // The signed paid event is stored before fulfillment. The Whop
        // checkout claim binds the receipt to the account before the grant.
        inArray(paymentTransactions.status, [
          PaymentStatus.PENDING,
          PaymentStatus.PROCESSING,
          PaymentStatus.SUCCEEDED,
        ]),
        inArray(paymentWebhooks.eventType, WHOP_PAID_EVIDENCE_EVENTS),
        gt(paymentWebhooks.createdAt, cardWindow.after),
        lte(paymentWebhooks.createdAt, cardWindow.through),
        sql`${paymentTransactions.metadata}->>'type' = 'credit_pack'`,
        eq(whopPaymentMethod, "card"),
        sql`${whopPaymentData}->'three_ds_verified' = 'false'::jsonb`,
        sql`upper(${whopChecks}->>'address_line1') = 'FAIL'`,
        sql`upper(${whopChecks}->>'zip_code') = 'FAIL'`,
      ),
    );
  const [row] = await reader
    .select({
      manualMs: sql<number | null>`(${latestManual})`,
      scored: exists(elevatedPayment),
      recentPackPrices: sql`(${recentUnverifiedPacks})`,
    })
    .from(users)
    .where(eq(users.id, userId));
  const manualRequiredAt =
    typeof row?.manualMs === "number" ? new Date(row.manualMs) : null;
  const prices = recentPackPricesSchema.safeParse(row?.recentPackPrices).data;
  const materialUnverifiedPacks = new Set(
    prices?.flatMap(({ receipt, amount, currency }) => {
      const amountMinor = decimalToMinor(amount);
      return amountMinor !== undefined &&
        isExpensiveRiskOffer(null, [{ amountMinor, currency }])
        ? [receipt]
        : [];
    }),
  );
  return {
    elevated:
      manualRequiredAt !== null ||
      row?.scored === true ||
      materialUnverifiedPacks.size >= 2,
    manualRequiredAt,
  };
}
