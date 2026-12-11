/**
 * Sales documents a payment provider already issued
 *
 * Stripe finalizes and numbers an invoice for every subscription payment
 * (its own range, e.g. `68GDLN9B-0001`) and offers it to the buyer in the
 * Stripe customer portal (invoice history). That Stripe invoice is the
 * customer document for the payment; issuing ours too would be a second
 * invoice for the same supply.
 *
 * So the accounting record of such a sale (payment_invoices row, needed as
 * the AR_INVOICE journal source) is a BOOKKEEPING RECORD ONLY: it carries
 * Stripe's number, consumes no number of our ranges and is never delivered.
 * Records booked before this rule (INV-<n> rows) keep their number and get
 * the same marker. Credit packs (Stripe Checkout payment mode, no Stripe
 * invoice), NOWPayments and manual sales keep our own invoices.
 *
 * Draft for the accountant (not certified): this treats Stripe's invoice as
 * the issued invoice for subscription payments.
 */

import "server-only";

import { and, desc, inArray, isNotNull, sql } from "drizzle-orm";
import type { db } from "next-vibe/database";
import { z } from "zod";

import { type paymentInvoices, paymentWebhooks } from "../db";
import { PaymentProvider, type PaymentProviderValue } from "../enum";

const INVOICE_EVENTS = [
  "invoice.finalized",
  "invoice.paid",
  "invoice.payment_succeeded",
  "invoice.updated",
];

export const providerIssuedSchema = z.object({
  providerIssued: z.object({
    provider: z.literal(PaymentProvider.STRIPE),
    providerInvoiceId: z.string(),
    providerInvoiceNumber: z.string().nullable(),
  }),
});
export type ProviderIssued = z.infer<
  typeof providerIssuedSchema
>["providerIssued"];

/** The provider-issued document of a record, null for our own invoices */
export function readProviderIssued(
  metadata: (typeof paymentInvoices.$inferSelect)["metadata"],
): ProviderIssued | null {
  const parsed = providerIssuedSchema.safeParse(metadata);
  return parsed.success ? parsed.data.providerIssued : null;
}

/** A sale that comes with the provider's own invoice */
export function providerIssuesInvoice(evidence: {
  provider: typeof PaymentProviderValue;
  sourceKind: string;
  invoiceReference?: string | null;
}): boolean {
  return (
    evidence.provider === PaymentProvider.STRIPE &&
    evidence.sourceKind === "sale" &&
    Boolean(evidence.invoiceReference)
  );
}

/** Stripe's invoice number from the signed webhook log */
export async function stripeInvoiceNumbers(
  reader: Pick<typeof db, "select">,
  invoiceIds: readonly string[],
): Promise<Map<string, string>> {
  if (invoiceIds.length === 0) {
    return new Map();
  }
  const object = sql`((${paymentWebhooks.data} #>> '{}')::jsonb -> 'data' -> 'object')`;
  const rows = await reader
    .select({
      invoiceId: sql<string>`${object} ->> 'id'`,
      number: sql<string | null>`${object} ->> 'number'`,
    })
    .from(paymentWebhooks)
    .where(
      and(
        inArray(paymentWebhooks.eventType, INVOICE_EVENTS),
        inArray(sql`${object} ->> 'id'`, [...invoiceIds]),
        isNotNull(sql`${object} ->> 'number'`),
      ),
    )
    .orderBy(desc(paymentWebhooks.createdAt));
  const numbers = new Map<string, string>();
  for (const row of rows) {
    if (row.number && !numbers.has(row.invoiceId)) {
      numbers.set(row.invoiceId, row.number);
    }
  }
  return numbers;
}

export async function providerIssuedFor(
  reader: Pick<typeof db, "select">,
  invoiceId: string,
): Promise<ProviderIssued> {
  const numbers = await stripeInvoiceNumbers(reader, [invoiceId]);
  return {
    provider: PaymentProvider.STRIPE,
    providerInvoiceId: invoiceId,
    providerInvoiceNumber: numbers.get(invoiceId) ?? null,
  };
}
