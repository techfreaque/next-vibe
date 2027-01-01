/**
 * Output VAT given back when a sales invoice is settled for less (early
 * payment discount, short payment, write-off), and input VAT given back when
 * a supplier bill is. The payment posting is the snapshot: its VAT payable
 * debit (AR) or VAT receivable credit (AP) is the correction, booked in the
 * payment period and spread over the document's rates by their VAT share.
 */

import "server-only";

import { and, eq, gte, inArray, lt, type SQL, sql } from "drizzle-orm";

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
import { RESIDUAL_TEXT } from "@/payment/settlement";

/**
 * Entries that count: a cancelled payment keeps its correction in its own
 * month, and the entry that cancels it takes it back in the month of the
 * cancellation, so a month already reported never changes.
 */
const bookedEntry = inArray(journalEntries.status, [
  JournalEntryStatus.POSTED,
  JournalEntryStatus.REVERSED,
]);

/** The document of a payment entry. A cancelling entry names only the entry it cancels. */
const paidDocumentId = sql`coalesce(${journalEntries.sourceId}, (
  select original.source_id from ${journalEntries} original
  where original.id = ${journalEntries.reversalOfId}
))`;

/** VAT payable a payment entry takes back; negative when it is cancelled. */
export const settlementVatCorrection: SQL<number> = sql<number>`(
  select coalesce(sum(case when ${journalEntryLines.type} = ${LineType.DEBIT} then ${journalEntryLines.amount} else -${journalEntryLines.amount} end), 0)
  from ${journalEntryLines}
  inner join ${accountNodes} on ${accountNodes.id} = ${journalEntryLines.accountId}
  where ${journalEntryLines.journalEntryId} = ${journalEntries.id}
    and ${accountNodes.subtype} = ${AccountSubtype.VAT_PAYABLE}
)`;

/** All VAT of the invoice, to split the correction by rate. */
export const invoiceVatTotal: SQL<number> = sql<number>`(
  select sum(il.tax_amount) from ${paymentInvoiceLines} il
  where il.invoice_id = ${paymentInvoices.id}
)`;

/** Join: AR payment entries of the invoice. */
export const settlementPostingJoin: SQL | undefined = and(
  sql`${paidDocumentId} = ${paymentInvoices.id}`,
  eq(journalEntries.companyId, paymentInvoices.companyId),
  eq(journalEntries.sourceType, JournalSourceType.AR_PAYMENT),
  bookedEntry,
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
    sql`${settlementVatCorrection} <> 0`,
    gte(journalEntries.date, start),
    lt(journalEntries.date, end),
  );
}

/**
 * Input VAT given back when a supplier bill is settled for less: the VAT
 * receivable credit of the AP payment entry, or of the entry that followed
 * when the country waits for the corrected invoice, in the period of that
 * entry. Negative when it is cancelled.
 */
export const billSettlementVatCorrection: SQL<number> = sql<number>`(
  select coalesce(sum(case when ${journalEntryLines.type} = ${LineType.CREDIT} then ${journalEntryLines.amount} else -${journalEntryLines.amount} end), 0)
  from ${journalEntryLines}
  inner join ${accountNodes} on ${accountNodes.id} = ${journalEntryLines.accountId}
  where ${journalEntryLines.journalEntryId} = ${journalEntries.id}
    and ${accountNodes.subtype} = ${AccountSubtype.VAT_RECEIVABLE}
)`;

/** All VAT of the bill, to split the correction by rate. */
export const billVatTotal: SQL<number> = sql<number>`(
  select sum(bl.tax_amount) from ${paymentBillLines} bl
  where bl.bill_id = ${paymentBills.id}
)`;

/** Join: AP payment entries of the bill and the VAT corrections after them. */
export const billSettlementPostingJoin: SQL | undefined = and(
  sql`${paidDocumentId} = ${paymentBills.id}`,
  eq(journalEntries.companyId, paymentBills.companyId),
  inArray(journalEntries.sourceType, [
    JournalSourceType.AP_PAYMENT,
    JournalSourceType.AP_VAT_CORRECTION,
  ]),
  bookedEntry,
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
    sql`${billSettlementVatCorrection} <> 0`,
    gte(journalEntries.date, start),
    lt(journalEntries.date, end),
  );
}

/** The rest that payment closed without money, in the currency of the bill. */
export const billSettlementRest: SQL<number> = sql<number>`(
  select coalesce(sum(case when ${journalEntryLines.type} = ${LineType.CREDIT} then ${journalEntryLines.amount} else -${journalEntryLines.amount} end), 0)
  from ${journalEntryLines}
  where ${journalEntryLines.journalEntryId} = ${journalEntries.id}
    and (${journalEntryLines.description} like ${`${RESIDUAL_TEXT.writeOff}%`}
      or ${journalEntryLines.description} like ${`${RESIDUAL_TEXT.discount}%`})
)`;

/**
 * Bill payment entries of [start, end) that took reverse charge back. The side
 * that owes the VAT corrects it in the payment period (DE § 17 (1) S. 5 UStG).
 */
export function billReverseChargeScope(
  companyId: string,
  start: Date,
  end: Date,
): SQL | undefined {
  return and(
    eq(paymentBills.companyId, companyId),
    sql`jsonb_typeof(${paymentBills.metadata}->'reverseCharge'->'amount') = 'number'`,
    sql`${settlementVatCorrection} <> 0`,
    gte(journalEntries.date, start),
    lt(journalEntries.date, end),
  );
}
