/**
 * Has NOWPayments confirmed this invoice as paid?
 *
 * The success redirect only carries our callback token, and the payer can
 * read that URL on the NOWPayments invoice page before paying. So a redirect
 * never proves a payment. Only the signed IPN webhook does: it marks the
 * checkout transaction SUCCEEDED. Redirect handlers grant only after that,
 * as a recovery for a webhook whose fulfilment step failed.
 */

import "server-only";

import { and, eq } from "drizzle-orm";
import { db } from "next-vibe/database";

import { paymentTransactions } from "../../db";
import { PaymentProvider, PaymentStatus } from "../../enum";

export async function isNowPaymentsInvoicePaid(
  providerInvoiceId: string,
  userId: string,
): Promise<boolean> {
  const [paid] = await db
    .select({ id: paymentTransactions.id })
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.provider, PaymentProvider.NOWPAYMENTS),
        eq(paymentTransactions.providerSessionId, providerInvoiceId),
        eq(paymentTransactions.userId, userId),
        eq(paymentTransactions.status, PaymentStatus.SUCCEEDED),
      ),
    )
    .limit(1);
  return paid !== undefined;
}
