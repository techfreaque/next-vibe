/**
 * Output VAT given back when a sales invoice is settled for less (early
 * payment discount, short payment, write-off), and input VAT given back when
 * a supplier bill is. The payment posting is the snapshot: its VAT payable
 * debit (AR) or VAT receivable credit (AP) is the correction, booked in the
 * payment period and spread over the document's rates by their VAT share.
 */

import "server-only";

import { and, eq, gte, lt, type SQL, sql } from "drizzle-orm";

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
import {
  paymentBillLines,
  paymentBills,
  paymentInvoiceLines,
  paymentInvoices,
} from "@/payment/db";

/** VAT payable debited by the current AR payment entry. */
export const settlementVatCorrection: SQL<number> = sql<number>`(
  select coalesce(sum(${journalEntryLines.amount}), 0)
  from ${journalEntryLines}
  inner join ${accountNodes} on ${accountNodes.id} = ${journalEntryLines.accountId}
  where ${journalEntryLines.journalEntryId} = ${journalEntries.id}
    and ${accountNodes.subtype} = ${AccountSubtype.VAT_PAYABLE}
    and ${journalEntryLines.type} = ${LineType.DEBIT}
)`;

/** All VAT of the invoice, to split the correction by rate. */
export const invoiceVatTotal: SQL<number> = sql<number>`(
  select sum(il.tax_amount) from ${paymentInvoiceLines} il
  where il.invoice_id = ${paymentInvoices.id}
)`;

/** Join: live AR payment entries of the invoice. */
export const settlementPostingJoin: SQL | undefined = and(
  eq(journalEntries.sourceId, paymentInvoices.id),
  eq(journalEntries.companyId, paymentInvoices.companyId),
  eq(journalEntries.sourceType, JournalSourceType.AR_PAYMENT),
  eq(journalEntries.status, JournalEntryStatus.POSTED),
);

/** Settlement entries of a company and currency booked in [start, end). */
export function settlementScope(
  companyId: string,
  currency: string,
  start: Date,
  end: Date,
): SQL | undefined {
  return and(
    eq(paymentInvoices.companyId, companyId),
    sql`${paymentInvoices.currency} = ${currency}`,
    sql`${paymentInvoiceLines.taxAmount} <> 0`,
    sql`${paymentInvoiceLines.taxRate} > 0`,
    sql`${settlementVatCorrection} > 0`,
    gte(journalEntries.date, start),
    lt(journalEntries.date, end),
  );
}

/**
 * Input VAT given back when a supplier bill is settled for less: the VAT
 * receivable credit of the current AP payment entry, in the payment period.
 */
export const billSettlementVatCorrection: SQL<number> = sql<number>`(
  select coalesce(sum(${journalEntryLines.amount}), 0)
  from ${journalEntryLines}
  inner join ${accountNodes} on ${accountNodes.id} = ${journalEntryLines.accountId}
  where ${journalEntryLines.journalEntryId} = ${journalEntries.id}
    and ${accountNodes.subtype} = ${AccountSubtype.VAT_RECEIVABLE}
    and ${journalEntryLines.type} = ${LineType.CREDIT}
)`;

/** All VAT of the bill, to split the correction by rate. */
export const billVatTotal: SQL<number> = sql<number>`(
  select sum(bl.tax_amount) from ${paymentBillLines} bl
  where bl.bill_id = ${paymentBills.id}
)`;

/** Join: live AP payment entries of the bill. */
export const billSettlementPostingJoin: SQL | undefined = and(
  eq(journalEntries.sourceId, paymentBills.id),
  eq(journalEntries.companyId, paymentBills.companyId),
  eq(journalEntries.sourceType, JournalSourceType.AP_PAYMENT),
  eq(journalEntries.status, JournalEntryStatus.POSTED),
);

/** Bill settlement entries of a company and currency booked in [start, end). */
export function billSettlementScope(
  companyId: string,
  currency: string,
  start: Date,
  end: Date,
): SQL | undefined {
  return and(
    eq(paymentBills.companyId, companyId),
    sql`${paymentBills.currency} = ${currency}`,
    sql`${paymentBillLines.taxAmount} <> 0`,
    sql`${paymentBillLines.taxRate} > 0`,
    sql`${billSettlementVatCorrection} > 0`,
    gte(journalEntries.date, start),
    lt(journalEntries.date, end),
  );
}
