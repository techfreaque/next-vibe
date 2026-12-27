import "server-only";

import { and, eq, gte, inArray, lte, or, sql } from "drizzle-orm";
import type { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import { z } from "zod";

import { paymentTransactions, paymentWebhooks } from "@/payment/db";
import { PaymentProvider, PaymentStatus } from "@/payment/enum";
import {
  paymentEvidenceDate,
  WHOP_PAID_EVIDENCE_EVENTS,
  WHOP_PAYMENT_PREFIX,
  whopChecks,
  whopPaymentData,
  whopPaymentMethod,
} from "@/payment/risk/provider-evidence";

import {
  cardVerificationWindow,
  earliestCardVerificationSignup,
} from "./card-verification-window";

export const CARD_PROVIDERS = [PaymentProvider.STRIPE, PaymentProvider.WHOP];

const signedVerification = z.boolean().nullable();

export async function loadCardVerificationWindow(
  userId: string,
  regularWaitDays: number,
  now: Date,
  reader: Pick<typeof db, "select">,
): Promise<Date | null> {
  const rows = await reader
    .select({
      joinedAt: users.createdAt,
      receiptId: paymentWebhooks.providerEventId,
      receiptAt: paymentWebhooks.createdAt,
      checkoutAt: paymentTransactions.createdAt,
      status: paymentTransactions.status,
      kind: sql<string | null>`${paymentTransactions.metadata}->>'type'`,
      paidAt: sql<string | null>`${whopPaymentData}->>'paid_at'`,
      method: sql<string | null>`${whopPaymentMethod}`,
      streetCheck: sql<string | null>`${whopChecks}->>'address_line1'`,
      postalCheck: sql<string | null>`${whopChecks}->>'zip_code'`,
      threeDsVerified: sql`${whopPaymentData}->'three_ds_verified'`,
    })
    .from(users)
    .innerJoin(paymentTransactions, eq(paymentTransactions.userId, users.id))
    .leftJoin(
      paymentWebhooks,
      and(
        eq(paymentTransactions.provider, PaymentProvider.WHOP),
        eq(
          paymentWebhooks.providerEventId,
          sql`${WHOP_PAYMENT_PREFIX} || ${paymentTransactions.providerPaymentIntentId}`,
        ),
        inArray(paymentWebhooks.eventType, WHOP_PAID_EVIDENCE_EVENTS),
        lte(paymentWebhooks.createdAt, now),
      ),
    )
    .where(
      and(
        eq(users.id, userId),
        gte(users.createdAt, earliestCardVerificationSignup(now)),
        inArray(paymentTransactions.provider, CARD_PROVIDERS),
        or(
          inArray(paymentTransactions.status, [
            PaymentStatus.SUCCEEDED,
            PaymentStatus.REFUNDED,
          ]),
          // Whop binds the signed payment ID during the checkout claim. Its
          // paid event already exists when credits become available to spend.
          and(
            inArray(paymentTransactions.status, [
              PaymentStatus.PENDING,
              PaymentStatus.PROCESSING,
            ]),
            sql`${paymentWebhooks.providerEventId} is not null`,
          ),
        ),
      ),
    )
    .orderBy(paymentTransactions.id);

  const first = rows[0];
  return first
    ? cardVerificationWindow(
        first.joinedAt,
        rows.map((row) => ({
          ...row,
          // A paid delivery proves the charge by the time we received it. A
          // checkout alone only proves when the customer opened the session.
          paidAt:
            paymentEvidenceDate(row.paidAt) ?? row.receiptAt ?? row.checkoutAt,
          threeDsVerified:
            signedVerification.safeParse(row.threeDsVerified).data ?? null,
          retained: row.status !== PaymentStatus.REFUNDED,
        })),
        regularWaitDays,
        now,
      )
    : null;
}
