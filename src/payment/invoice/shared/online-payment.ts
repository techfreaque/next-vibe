/** Tells a payment of a company invoice from one of our own plans and packs. */

import "server-only";

import { and, eq, sql } from "drizzle-orm";
import { db } from "next-vibe/database";

import { paymentTransactions } from "@/payment/db";
import { PaymentProvider, type PaymentProviderValue } from "@/payment/enum";
import type { WebhookData, WebhookEvent } from "@/payment/providers/types";

export const ERP_INVOICE_CHECKOUT_TYPE = "erp_invoice";

export function isErpInvoiceWebhook(eventData: WebhookData): boolean {
  return eventData.metadata?.type === ERP_INVOICE_CHECKOUT_TYPE;
}

/** The transaction row belongs to an invoice, not to a plan or a pack. */
export const isErpInvoiceTransaction = sql<boolean>`coalesce(${paymentTransactions.metadata}->>'type', '') = ${ERP_INVOICE_CHECKOUT_TYPE}`;

/** The invoice posting already is the sale: such an event must not book a second one. */
export async function isErpInvoiceEvent(
  provider: typeof PaymentProviderValue,
  event: WebhookEvent,
): Promise<boolean> {
  if (isErpInvoiceWebhook(event.data)) {
    return true;
  }
  const match =
    provider === PaymentProvider.NOWPAYMENTS
      ? eq(paymentTransactions.providerSessionId, event.data.id)
      : event.data.payment_intent
        ? eq(
            paymentTransactions.providerPaymentIntentId,
            event.data.payment_intent,
          )
        : undefined;
  if (!match) {
    return false;
  }
  const [row] = await db
    .select({ id: paymentTransactions.id })
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.provider, provider),
        match,
        isErpInvoiceTransaction,
      ),
    )
    .limit(1);
  return row !== undefined;
}
