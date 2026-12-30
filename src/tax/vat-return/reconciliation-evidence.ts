import "server-only";

import { and, eq, gte, inArray, isNull, lt, ne, or, sql } from "drizzle-orm";
import type { db } from "next-vibe/database";
import { z } from "zod";

import {
  accountingPeriods,
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  JournalSourceType,
  ledgerEntryStatuses,
} from "@/chart-of-accounts/enum";
import { companies } from "@/companies/db";
import { expenseReports } from "@/expenses/db";
import {
  paymentBillLines,
  paymentBills,
  paymentInvoiceLines,
  paymentInvoices,
} from "@/payment/db";
import { BillStatus, InvoiceStatus } from "@/payment/enum";
import { vendorCreditNotes } from "@/payment/vendor-credit/db";
import { companyTaxRegimes } from "@/tax/regime/db";

export const billChargeEvidence = z.object({
  reverseCharge: z.json().nullish(),
});

export const billTaxSnapshot = z.object({
  inputVatDeductible: z.boolean().optional(),
  reverseCharge: z
    .object({
      base: z.number().positive(),
      amount: z.number(),
      ratePercent: z.number().positive(),
      eurBase: z.number().positive().optional(),
      eurAmount: z.number().optional(),
      taxDate: z.iso.date().optional(),
      scope: z.enum(["eu", "thirdCountry"]).nullish(),
    })
    .nullish(),
});

/** What a posted supplier credit note recorded about its VAT. */
export const supplierCreditSnapshot = z.object({
  inputVatDeductible: z.boolean().optional(),
  reverseCharge: z
    .object({
      eurAmount: z.number(),
      taxDate: z.iso.date().optional(),
    })
    .nullish(),
});

export const invoiceHistory = z.object({
  originalInvoiceId: z.uuid().optional(),
  recurringScheduleId: z.uuid().optional(),
});

function groupBy<T>(
  rows: Iterable<T>,
  getKey: (row: T) => string,
): Map<string, T[]> {
  const groups = new Map<string, T[]>();
  for (const row of rows) {
    const key = getKey(row);
    const group = groups.get(key);
    if (group) {
      group.push(row);
    } else {
      groups.set(key, [row]);
    }
  }
  return groups;
}

const entryColumns = {
  id: journalEntries.id,
  reference: journalEntries.entryNumber,
  date: journalEntries.date,
  sourceId: journalEntries.sourceId,
  sourceType: journalEntries.sourceType,
  reversalOfId: journalEntries.reversalOfId,
  reversedById: journalEntries.reversedById,
  periodValid: sql<boolean>`coalesce(${accountingPeriods.companyId} = ${journalEntries.companyId}
    and ${journalEntries.date}::date between ${accountingPeriods.startDate}::date and ${accountingPeriods.endDate}::date, false)`,
};

type Entry = Pick<
  typeof journalEntries.$inferSelect,
  "id" | "date" | "sourceId" | "sourceType" | "reversalOfId" | "reversedById"
> & { reference: string; periodValid: boolean };

type Invoice = Pick<
  typeof paymentInvoices.$inferSelect,
  | "id"
  | "invoiceNumber"
  | "providerInvoiceId"
  | "journalEntryId"
  | "currency"
  | "amount"
  | "metadata"
  | "createdAt"
  | "invoiceDate"
>;

type Bill = Pick<
  typeof paymentBills.$inferSelect,
  | "id"
  | "billNumber"
  | "supplierVatNumber"
  | "journalEntryId"
  | "currency"
  | "subtotal"
  | "taxAmount"
  | "total"
  | "metadata"
  | "billDate"
>;

type ExpenseReport = Pick<
  typeof expenseReports.$inferSelect,
  "id" | "reportNumber" | "journalEntryId" | "currency" | "taxAmount"
>;

type SupplierCreditNote = Pick<
  typeof vendorCreditNotes.$inferSelect,
  | "id"
  | "creditNoteNumber"
  | "journalEntryId"
  | "currency"
  | "taxAmount"
  | "metadata"
>;

type Leg = Pick<
  typeof journalEntryLines.$inferSelect,
  "journalEntryId" | "type" | "currency" | "amount"
> & {
  subtype: (typeof accountNodes.$inferSelect)["subtype"] | null;
};

export interface VatEvidence {
  entries: Entry[];
  originalEntries: Map<string, Entry>;
  elections: {
    regime: (typeof companyTaxRegimes.$inferSelect)["regime"];
    from: string;
  }[];
  legs: Map<string, Leg[]>;
  invoices: Map<string, Invoice & { hasPosting: boolean }>;
  bills: Map<string, Bill & { hasPosting: boolean }>;
  expenseReports: Map<string, ExpenseReport & { hasPosting: boolean }>;
  supplierCreditNotes: Map<
    string,
    SupplierCreditNote & { hasPosting: boolean }
  >;
  /** Functional currency: only receipts in it carry domestic input VAT. */
  companyCurrency: string | null;
  originalInvoices: Map<
    string,
    Pick<Invoice, "id" | "metadata" | "currency" | "providerInvoiceId">
  >;
  invoiceLines: Map<string, (typeof paymentInvoiceLines.$inferSelect)[]>;
  billLines: Map<string, (typeof paymentBillLines.$inferSelect)[]>;
}

export async function loadVatEvidence(
  reader: Pick<typeof db, "select">,
  companyId: string,
  start: Date,
  end: Date,
): Promise<VatEvidence> {
  const from = start.toISOString().slice(0, 10);
  const until = end.toISOString().slice(0, 10);
  const chargeDay = sql<string>`${paymentBills.metadata}->'reverseCharge'->>'taxDate'`;
  const originalBill = reader
    .select({ id: paymentBills.id })
    .from(paymentBills)
    .where(
      and(
        eq(paymentBills.companyId, companyId),
        eq(paymentBills.id, journalEntries.sourceId),
        eq(paymentBills.journalEntryId, journalEntries.id),
        gte(chargeDay, from),
        lt(chargeDay, until),
      ),
    );
  const entries = await reader
    .select(entryColumns)
    .from(journalEntries)
    .leftJoin(
      accountingPeriods,
      eq(journalEntries.periodId, accountingPeriods.id),
    )
    .where(
      and(
        eq(journalEntries.companyId, companyId),
        inArray(journalEntries.status, ledgerEntryStatuses),
        inArray(journalEntries.sourceType, [
          JournalSourceType.AP_BILL,
          JournalSourceType.AR_INVOICE,
          JournalSourceType.EXPENSE_REPORT,
          JournalSourceType.AP_CREDIT_NOTE,
        ]),
        // Supplier credit notes: only the note's own posting and its
        // reversal. FX settlements of allocations share the source type
        // but carry no VAT.
        or(
          ne(journalEntries.sourceType, JournalSourceType.AP_CREDIT_NOTE),
          sql`exists (select 1 from ${vendorCreditNotes} where ${vendorCreditNotes.companyId} = ${companyId} and ${vendorCreditNotes.id} = ${journalEntries.sourceId} and ${vendorCreditNotes.journalEntryId} = ${journalEntries.id})`,
          sql`exists (select 1 from ${vendorCreditNotes} where ${vendorCreditNotes.companyId} = ${companyId} and ${vendorCreditNotes.journalEntryId} = ${journalEntries.reversalOfId})`,
        ),
        // Opening-balance anchors (and their reversals) debit and credit the
        // same receivable / payable account: no revenue, expense or VAT leg,
        // so nothing to reconcile. The document's VAT was declared before
        // go-live; its tax comes in through the opening entry, not here.
        sql`not exists (select 1 from ${journalEntryLines} where ${journalEntryLines.journalEntryId} = ${journalEntries.id} having count(*) > 1 and count(distinct ${journalEntryLines.accountId}) = 1)`,
        or(
          and(gte(journalEntries.date, start), lt(journalEntries.date, end)),
          and(
            isNull(journalEntries.reversalOfId),
            eq(journalEntries.sourceType, JournalSourceType.AP_BILL),
            sql`exists (${originalBill})`,
          ),
        ),
      ),
    )
    .orderBy(journalEntries.date, journalEntries.id);
  const originalEntryIds = entries.flatMap((entry) => entry.reversalOfId ?? []);
  const parents = originalEntryIds.length
    ? await reader
        .select(entryColumns)
        .from(journalEntries)
        .leftJoin(
          accountingPeriods,
          eq(journalEntries.periodId, accountingPeriods.id),
        )
        .where(
          and(
            eq(journalEntries.companyId, companyId),
            inArray(journalEntries.status, ledgerEntryStatuses),
            inArray(journalEntries.id, originalEntryIds),
          ),
        )
    : [];
  const originalEntries = new Map(parents.map((entry) => [entry.id, entry]));
  const invoiceIds = [...entries, ...parents].flatMap((entry) =>
    entry.sourceId && entry.sourceType === JournalSourceType.AR_INVOICE
      ? [entry.sourceId]
      : [],
  );
  const billIds = [...entries, ...parents].flatMap((entry) =>
    entry.sourceId && entry.sourceType === JournalSourceType.AP_BILL
      ? [entry.sourceId]
      : [],
  );
  const expenseIds = [...entries, ...parents].flatMap((entry) =>
    entry.sourceId && entry.sourceType === JournalSourceType.EXPENSE_REPORT
      ? [entry.sourceId]
      : [],
  );
  const supplierCreditIds = [...entries, ...parents].flatMap((entry) =>
    entry.sourceId && entry.sourceType === JournalSourceType.AP_CREDIT_NOTE
      ? [entry.sourceId]
      : [],
  );
  const [expenseRows, companyRows, supplierCreditRows] = await Promise.all([
    expenseIds.length
      ? reader
          .select({
            id: expenseReports.id,
            reportNumber: expenseReports.reportNumber,
            journalEntryId: expenseReports.journalEntryId,
            currency: expenseReports.currency,
            taxAmount: expenseReports.taxAmount,
            hasPosting: sql<boolean>`${expenseReports.journalEntryId} is not null`,
          })
          .from(expenseReports)
          .where(
            and(
              eq(expenseReports.companyId, companyId),
              inArray(expenseReports.id, expenseIds),
            ),
          )
      : [],
    reader
      .select({ currency: companies.currency })
      .from(companies)
      .where(eq(companies.id, companyId))
      .limit(1),
    supplierCreditIds.length
      ? reader
          .select({
            id: vendorCreditNotes.id,
            creditNoteNumber: vendorCreditNotes.creditNoteNumber,
            journalEntryId: vendorCreditNotes.journalEntryId,
            currency: vendorCreditNotes.currency,
            taxAmount: vendorCreditNotes.taxAmount,
            metadata: vendorCreditNotes.metadata,
            hasPosting: sql<boolean>`${vendorCreditNotes.journalEntryId} is not null`,
          })
          .from(vendorCreditNotes)
          .where(
            and(
              eq(vendorCreditNotes.companyId, companyId),
              inArray(vendorCreditNotes.id, supplierCreditIds),
            ),
          )
      : [],
  ]);
  const invoiceIssueDay = sql<string>`${paymentInvoices.invoiceDate}::text`;
  const [invoiceRows, billRows, elections, legs] = await Promise.all([
    reader
      .select({
        id: paymentInvoices.id,
        invoiceNumber: paymentInvoices.invoiceNumber,
        providerInvoiceId: paymentInvoices.providerInvoiceId,
        journalEntryId: paymentInvoices.journalEntryId,
        currency: paymentInvoices.currency,
        amount: paymentInvoices.amount,
        metadata: paymentInvoices.metadata,
        createdAt: paymentInvoices.createdAt,
        invoiceDate: paymentInvoices.invoiceDate,
        hasPosting: sql<boolean>`${journalEntries.id} is not null`,
      })
      .from(paymentInvoices)
      .leftJoin(
        journalEntries,
        and(
          eq(journalEntries.companyId, companyId),
          eq(journalEntries.id, paymentInvoices.journalEntryId),
          or(
            and(
              eq(journalEntries.sourceId, paymentInvoices.id),
              eq(journalEntries.sourceType, JournalSourceType.AR_INVOICE),
            ),
            // Provider sales and lost disputes: booked against the processor
            // clearing account from the accounting evidence, the invoice
            // points at it.
            and(
              inArray(journalEntries.sourceType, [
                JournalSourceType.AR_PAYMENT,
                JournalSourceType.SUPPLIER_EVIDENCE,
              ]),
              sql`${journalEntries.sourceId}::text = ${paymentInvoices.metadata}->>'accountingEvidenceId'`,
            ),
          ),
          isNull(journalEntries.reversalOfId),
          inArray(journalEntries.status, ledgerEntryStatuses),
        ),
      )
      .where(
        and(
          eq(paymentInvoices.companyId, companyId),
          or(
            invoiceIds.length
              ? inArray(paymentInvoices.id, invoiceIds)
              : undefined,
            and(
              isNull(journalEntries.id),
              gte(invoiceIssueDay, from),
              lt(invoiceIssueDay, until),
              inArray(paymentInvoices.status, [
                InvoiceStatus.OPEN,
                InvoiceStatus.PAID,
                InvoiceStatus.UNCOLLECTIBLE,
              ]),
            ),
          ),
        ),
      )
      .orderBy(paymentInvoices.createdAt, paymentInvoices.id),
    reader
      .select({
        id: paymentBills.id,
        billNumber: paymentBills.billNumber,
        supplierVatNumber: paymentBills.supplierVatNumber,
        journalEntryId: paymentBills.journalEntryId,
        currency: paymentBills.currency,
        subtotal: paymentBills.subtotal,
        taxAmount: paymentBills.taxAmount,
        total: paymentBills.total,
        metadata: paymentBills.metadata,
        billDate: paymentBills.billDate,
        hasPosting: sql<boolean>`${journalEntries.id} is not null`,
      })
      .from(paymentBills)
      .leftJoin(
        journalEntries,
        and(
          eq(journalEntries.companyId, companyId),
          eq(journalEntries.id, paymentBills.journalEntryId),
          eq(journalEntries.sourceId, paymentBills.id),
          eq(journalEntries.sourceType, JournalSourceType.AP_BILL),
          isNull(journalEntries.reversalOfId),
          inArray(journalEntries.status, ledgerEntryStatuses),
        ),
      )
      .where(
        and(
          eq(paymentBills.companyId, companyId),
          or(
            billIds.length ? inArray(paymentBills.id, billIds) : undefined,
            and(
              isNull(journalEntries.id),
              gte(paymentBills.billDate, start),
              lt(paymentBills.billDate, end),
              inArray(paymentBills.status, [
                BillStatus.APPROVED,
                BillStatus.PAID,
              ]),
              // Evidence mode: the bill only documents a bank payment that
              // is already booked; it never gets a posting of its own and
              // its tax comes from that bank booking.
              sql`not coalesce(${paymentBills.metadata} ? 'settledByExistingBooking', false)`,
            ),
          ),
        ),
      )
      .orderBy(paymentBills.billDate, paymentBills.id),
    reader
      .select({
        regime: companyTaxRegimes.regime,
        from: companyTaxRegimes.effectiveFrom,
      })
      .from(companyTaxRegimes)
      .where(eq(companyTaxRegimes.companyId, companyId))
      .orderBy(companyTaxRegimes.effectiveFrom),
    entries.length
      ? reader
          .select({
            journalEntryId: journalEntryLines.journalEntryId,
            subtype: accountNodes.subtype,
            type: journalEntryLines.type,
            currency: journalEntryLines.currency,
            amount: journalEntryLines.amount,
          })
          .from(journalEntryLines)
          .leftJoin(
            accountNodes,
            and(
              eq(accountNodes.id, journalEntryLines.accountId),
              eq(accountNodes.companyId, companyId),
            ),
          )
          .where(
            and(
              inArray(
                journalEntryLines.journalEntryId,
                [...entries, ...parents].map(({ id }) => id),
              ),
              or(
                isNull(accountNodes.id),
                inArray(accountNodes.subtype, [
                  AccountSubtype.VAT_RECEIVABLE,
                  AccountSubtype.VAT_PAYABLE,
                ]),
              ),
            ),
          )
      : [],
  ]);
  const creditOriginalIds = [
    ...new Set(
      invoiceRows.flatMap(
        (invoice) =>
          invoiceHistory.safeParse(invoice.metadata).data?.originalInvoiceId ??
          [],
      ),
    ),
  ];
  const originalInvoices = await (creditOriginalIds.length
    ? reader
        .select({
          id: paymentInvoices.id,
          metadata: paymentInvoices.metadata,
          currency: paymentInvoices.currency,
          providerInvoiceId: paymentInvoices.providerInvoiceId,
        })
        .from(paymentInvoices)
        .where(
          and(
            eq(paymentInvoices.companyId, companyId),
            inArray(paymentInvoices.id, creditOriginalIds),
          ),
        )
    : []);
  const lineInvoiceIds = [
    ...new Set([...invoiceRows, ...originalInvoices].map(({ id }) => id)),
  ];
  const [invoiceLines, billLines] = await Promise.all([
    lineInvoiceIds.length
      ? reader
          .select()
          .from(paymentInvoiceLines)
          .where(inArray(paymentInvoiceLines.invoiceId, lineInvoiceIds))
          .orderBy(paymentInvoiceLines.sortOrder, paymentInvoiceLines.id)
      : [],
    billRows.length
      ? reader
          .select()
          .from(paymentBillLines)
          .where(
            inArray(
              paymentBillLines.billId,
              billRows.map(({ id }) => id),
            ),
          )
          .orderBy(paymentBillLines.sortOrder, paymentBillLines.id)
      : [],
  ]);
  return {
    entries,
    originalEntries,
    elections,
    legs: groupBy(legs, (leg) => leg.journalEntryId),
    invoices: new Map(invoiceRows.map((row) => [row.id, row])),
    bills: new Map(billRows.map((row) => [row.id, row])),
    expenseReports: new Map(expenseRows.map((row) => [row.id, row])),
    supplierCreditNotes: new Map(
      supplierCreditRows.map((row) => [row.id, row]),
    ),
    companyCurrency: companyRows[0]?.currency ?? null,
    originalInvoices: new Map(originalInvoices.map((row) => [row.id, row])),
    invoiceLines: groupBy(invoiceLines, (line) => line.invoiceId),
    billLines: groupBy(billLines, (line) => line.billId),
  };
}
