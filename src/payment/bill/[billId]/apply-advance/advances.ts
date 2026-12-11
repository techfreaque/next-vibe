/**
 * Supplier advances: over-payments parked on SUPPLIER_ADVANCE accounts by
 * AP_PAYMENT entries. An advance belongs to the supplier of the bill the
 * entry is sourced on (vendor first, exact supplier name second), so
 * applying it to another bill of the same supplier consumes it.
 */

import "server-only";

import { and, eq, isNull, type SQL, sql } from "drizzle-orm";
import type { db } from "next-vibe/database";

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
import { paymentBills } from "@/payment/db";
import { billVendorId } from "@/payment/vendor-credit/shared";

/** Stable supplier identity of a bill: its vendor, else its supplier name. */
export function billSupplierKey(
  bill: typeof paymentBills.$inferSelect,
): string | null {
  const vendorId = billVendorId(bill);
  if (vendorId) {
    return `vendor:${vendorId}`;
  }
  const name = bill.supplierName.trim();
  return name ? `name:${name}` : null;
}

/** SQL twin of billSupplierKey for paymentBills rows. */
function billSupplierKeySql(): SQL<string | null> {
  return sql<string | null>`coalesce(
    'vendor:' || coalesce(${paymentBills.vendorId}::text, nullif(${paymentBills.metadata}->>'vendorId', '')),
    'name:' || nullif(btrim(${paymentBills.supplierName}), '')
  )`;
}

/** Debits minus credits of a line column. */
function signed(column: SQL | typeof journalEntryLines.amount): SQL<string> {
  return sql<string>`coalesce(sum(case when ${journalEntryLines.type} = ${LineType.DEBIT} then ${column} else -${column} end), 0)`;
}

export interface SupplierAdvanceBalance {
  /** Open advance in document currency. */
  amount: number;
  /** Functional-currency carrying amount of that advance. */
  functionalAmount: number;
}

/**
 * Remaining advance of a supplier in one currency: debits minus credits on
 * SUPPLIER_ADVANCE accounts across live AP_PAYMENT entries of the
 * supplier's bills.
 */
export async function getSupplierAdvanceBalance(
  client: Pick<typeof db, "select">,
  companyId: string,
  supplierKey: string,
  currency: string,
): Promise<SupplierAdvanceBalance> {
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
    .innerJoin(paymentBills, eq(paymentBills.id, journalEntries.sourceId))
    .where(
      and(
        eq(journalEntries.companyId, companyId),
        eq(journalEntries.sourceType, JournalSourceType.AP_PAYMENT),
        eq(journalEntries.status, JournalEntryStatus.POSTED),
        isNull(journalEntries.reversalOfId),
        isNull(journalEntries.reversedById),
        eq(accountNodes.companyId, companyId),
        eq(accountNodes.subtype, AccountSubtype.SUPPLIER_ADVANCE),
        eq(journalEntryLines.currency, currency),
        eq(paymentBills.companyId, companyId),
        sql`${billSupplierKeySql()} = ${supplierKey}`,
      ),
    );
  return {
    amount: Math.round(Number(row?.amount ?? 0) * 10_000) / 10_000,
    functionalAmount:
      Math.round(Number(row?.functionalAmount ?? 0) * 10_000) / 10_000,
  };
}
