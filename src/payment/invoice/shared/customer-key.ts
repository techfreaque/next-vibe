import "server-only";

import { type SQL, sql } from "drizzle-orm";
import { z } from "zod";

import { paymentInvoices } from "../../db";

const customerMetadataSchema = z.object({
  partnerId: z.string().min(1).optional(),
  customerId: z.string().min(1).optional(),
});

/** Stable customer identity of an invoice, or null when it names none. */
export function invoiceCustomerKey(
  invoice: Pick<typeof paymentInvoices.$inferSelect, "partnerId" | "metadata">,
): string | null {
  const parsed = customerMetadataSchema.safeParse(invoice.metadata);
  const metadata = parsed.success ? parsed.data : undefined;
  const partnerId = invoice.partnerId ?? metadata?.partnerId;
  if (partnerId) {
    return `partner:${partnerId}`;
  }
  return metadata?.customerId ? `customer:${metadata.customerId}` : null;
}

/** SQL twin of invoiceCustomerKey for paymentInvoices rows. */
export function invoiceCustomerKeySql(): SQL<string | null> {
  return sql<string | null>`coalesce(
    'partner:' || coalesce(${paymentInvoices.partnerId}::text, nullif(${paymentInvoices.metadata}->>'partnerId', '')),
    'customer:' || nullif(${paymentInvoices.metadata}->>'customerId', '')
  )`;
}
