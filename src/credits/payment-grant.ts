import "server-only";

import { and, desc, eq, gte, inArray, or, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { DbTransaction } from "next-vibe/database/utils/repository-helpers";

import { paymentTransactions } from "@/payment/db";
import {
  CheckoutMode,
  type PaymentProviderValue,
  PaymentStatus,
} from "@/payment/enum";

import { creditPaymentGrants, creditWallets } from "./db";
import type { CreditGrantReasonValue } from "./enum";

export type PaymentRow = typeof paymentTransactions.$inferSelect;
type Reader = Pick<typeof db, "select">;

export interface PaymentGrant {
  packId: string | null;
  credits: number;
  /** Set when a person booked the credits. */
  grantReason: CreditGrantReasonValue | null;
}

/** What `paymentReference` takes for a grant that settles no payment. */
export const NO_PAYMENT_REFERENCE = "none";

const RECEIVED = [PaymentStatus.PROCESSING, PaymentStatus.SUCCEEDED];
const OPEN_PAYMENT_DAYS = 90;

/**
 * Exactly-once credits per payment. The primary key on the payment decides, in
 * the transaction that writes the pack: a second grant waits for the first to
 * commit and then writes nothing. Webhooks, redirects, reconciliation and
 * manual grants all pass through CreditRepository.addUserCredits, which calls
 * this.
 */
export async function claimPaymentGrant(
  tx: DbTransaction,
  claim: {
    paymentTransactionId: string;
    credits: number;
    packId: string;
    transactionId: string | null;
    grantReason: CreditGrantReasonValue | null;
  },
): Promise<boolean> {
  const [won] = await tx
    .insert(creditPaymentGrants)
    .values(claim)
    .onConflictDoNothing()
    .returning({ id: creditPaymentGrants.paymentTransactionId });
  return won !== undefined;
}

export async function readPaymentGrant(
  reader: Reader,
  paymentTransactionId: string,
): Promise<PaymentGrant | undefined> {
  const [grant] = await reader
    .select({
      packId: creditPaymentGrants.packId,
      credits: creditPaymentGrants.credits,
      grantReason: creditPaymentGrants.grantReason,
    })
    .from(creditPaymentGrants)
    .where(eq(creditPaymentGrants.paymentTransactionId, paymentTransactionId))
    .limit(1);
  return grant;
}

/**
 * Credits this payment already bought: its claim, or the ledger row of a grant
 * made before claims existed.
 */
export async function creditsBookedForPayment(
  reader: Reader,
  payment: PaymentRow,
): Promise<{ packId: string | null; credits: number } | null> {
  const claim = await readPaymentGrant(reader, payment.id);
  if (claim) {
    return claim;
  }
  if (!payment.userId) {
    return null;
  }
  const [wallet] = await reader
    .select({ id: creditWallets.id })
    .from(creditWallets)
    .where(eq(creditWallets.userId, payment.userId))
    .limit(1);
  if (!wallet) {
    return null;
  }
  const { PaymentClawbackRepository } =
    await import("@/payment/refund/clawback");
  const grant = await PaymentClawbackRepository.resolveTransactionGrant(
    payment,
    wallet.id,
    payment.createdAt,
    undefined,
    reader,
  );
  return grant && grant.grantedCredits > 0
    ? { packId: grant.packIds[0] ?? null, credits: grant.grantedCredits }
    : null;
}

/** The payment row a provider checkout or invoice settles. */
export async function paymentIdForSession(
  provider: typeof PaymentProviderValue,
  providerSessionId: string,
): Promise<string | undefined> {
  const [payment] = await db
    .select({ id: paymentTransactions.id })
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.provider, provider),
        eq(paymentTransactions.providerSessionId, providerSessionId),
      ),
    )
    .limit(1);
  return payment?.id;
}

/** The payment that opened a subscription (its checkout, not a renewal). */
export async function firstSubscriptionPayment(
  userId: string,
  provider: typeof PaymentProviderValue,
  subscriptionId: string,
): Promise<Pick<PaymentRow, "id" | "status"> | undefined> {
  const [payment] = await db
    .select({
      id: paymentTransactions.id,
      status: paymentTransactions.status,
    })
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.userId, userId),
        eq(paymentTransactions.provider, provider),
        or(
          eq(paymentTransactions.providerSessionId, subscriptionId),
          sql`${paymentTransactions.metadata}->>'subscriptionId' = ${subscriptionId}`,
        ),
      ),
    )
    .orderBy(paymentTransactions.createdAt)
    .limit(1);
  return payment;
}

/** A payment of `userId` by our id or any id the provider shows for it. */
export async function findUserPayment(
  userId: string,
  reference: string,
): Promise<PaymentRow | undefined> {
  const [payment] = await db
    .select()
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.userId, userId),
        or(
          sql`${paymentTransactions.id}::text = ${reference.toLowerCase()}`,
          eq(paymentTransactions.providerSessionId, reference),
          eq(paymentTransactions.providerInvoiceId, reference),
          eq(paymentTransactions.providerPaymentIntentId, reference),
          sql`${paymentTransactions.metadata}->'nowpayments'->'payments' ? ${reference}`,
        ),
      ),
    )
    .orderBy(desc(paymentTransactions.createdAt))
    .limit(1);
  return payment;
}

/** Recent payments that brought money in but no credits yet. */
export async function uncreditedPayments(
  userId: string,
): Promise<PaymentRow[]> {
  const payments = await db
    .select()
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.userId, userId),
        inArray(paymentTransactions.status, RECEIVED),
        inArray(paymentTransactions.mode, [
          CheckoutMode.PAYMENT,
          CheckoutMode.SUBSCRIPTION,
        ]),
        gte(
          paymentTransactions.createdAt,
          new Date(Date.now() - OPEN_PAYMENT_DAYS * 86_400_000),
        ),
      ),
    )
    .orderBy(desc(paymentTransactions.createdAt));
  const open: PaymentRow[] = [];
  for (const payment of payments) {
    if (!(await creditsBookedForPayment(db, payment))) {
      open.push(payment);
    }
  }
  return open;
}

export function isCreditablePayment(payment: PaymentRow): boolean {
  return RECEIVED.some((status) => status === payment.status);
}
