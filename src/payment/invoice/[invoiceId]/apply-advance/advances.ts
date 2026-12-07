/**
 * Customer advances: over-payments parked on CUSTOMER_ADVANCE accounts by
 * AR_PAYMENT entries. An advance belongs to the customer of the invoice the
 * entry is sourced on (contact partner first, platform customer second), so
 * applying it to another invoice of the same customer consumes it.
 */

import "server-only";

import { and, eq, isNull, type SQL, sql } from "drizzle-orm";
import type { db } from "next-vibe/database";
import { z } from "zod";

import {
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
} from "@/chart-of-accounts/enum";
import { paymentInvoices } from "@/payment/db";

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
function invoiceCustomerKeySql(): SQL<string | null> {
  return sql<string | null>`coalesce(
    'partner:' || coalesce(${paymentInvoices.partnerId}::text, nullif(${paymentInvoices.metadata}->>'partnerId', '')),
    'customer:' || nullif(${paymentInvoices.metadata}->>'customerId', '')
  )`;
}

/** Credits minus debits of a line column. */
function signed(column: SQL | typeof journalEntryLines.amount): SQL<string> {
  return sql<string>`coalesce(sum(case when ${journalEntryLines.type} = ${LineType.CREDIT} then ${column} else -${column} end), 0)`;
}

export interface CustomerAdvanceBalance {
  /** Open advance in document currency. */
  amount: number;
  /** Functional-currency carrying amount of that advance. */
  functionalAmount: number;
}

/**
 * Remaining advance of a customer in one currency: credits minus debits on
 * CUSTOMER_ADVANCE accounts across live AR_PAYMENT entries of the
 * customer's invoices.
 */
export async function getCustomerAdvanceBalance(
  client: Pick<typeof db, "select">,
  companyId: string,
  customerKey: string,
  currency: string,
): Promise<CustomerAdvanceBalance> {
  const [row] = await client
    .select({
      amount: signed(journalEntryLines.amount),
      functionalAmount: signed(
        sql`coalesce(${journalEntryLines.functionalAmount}, ${journalEntryLines.amount})`,
      ),
    })
    .from(journalEntries)
    .innerJoin(
      journalEntryLines,
      eq(journalEntryLines.journalEntryId, journalEntries.id),
    )
    .innerJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
    .innerJoin(paymentInvoices, eq(paymentInvoices.id, journalEntries.sourceId))
    .where(
      and(
        eq(journalEntries.companyId, companyId),
        eq(journalEntries.sourceType, JournalSourceType.AR_PAYMENT),
        eq(journalEntries.status, JournalEntryStatus.POSTED),
        isNull(journalEntries.reversalOfId),
        isNull(journalEntries.reversedById),
        eq(accountNodes.companyId, companyId),
        eq(accountNodes.subtype, AccountSubtype.CUSTOMER_ADVANCE),
        eq(journalEntryLines.currency, currency),
        eq(paymentInvoices.companyId, companyId),
        sql`${invoiceCustomerKeySql()} = ${customerKey}`,
      ),
    );
  return {
    amount: Math.round(Number(row?.amount ?? 0) * 10_000) / 10_000,
    functionalAmount:
      Math.round(Number(row?.functionalAmount ?? 0) * 10_000) / 10_000,
  };
}
