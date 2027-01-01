import "server-only";

import { and, eq, isNull, ne, sql } from "drizzle-orm";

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
import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";
import {
  getBillPaymentsSubquery,
  getInvoiceOpenBalanceParts,
} from "@/finance/document-balance";
import {
  paymentBills,
  paymentInvoiceReceipts,
  paymentInvoices,
} from "@/payment/db";
import { BillStatus, InvoiceStatus } from "@/payment/enum";

import { cashBookVouchers } from "./db";
import type { CashBookRecord } from "./definition";
import { CashAction } from "./enum";
import { cashUnits } from "./model";

export type CashPayment =
  | { kind: "standalone" }
  | { kind: "invoice"; id: string; number: string | null; settled: boolean }
  | { kind: "bill"; id: string; number: string | null; settled: boolean };

export async function resolveCashPayment(
  tx: LedgerTransaction,
  data: CashBookRecord,
  counter: {
    id: string;
    subtype: (typeof AccountSubtype)[keyof typeof AccountSubtype];
  },
  functionalCurrency: string,
  /** The country limits cash, so all payments of one deal count together. */
  limited: boolean,
): Promise<CashPayment | null> {
  const number = data.documentNumber;
  const documentId =
    data.action === CashAction.OUT ? data.billId : data.invoiceId;
  if (!number && !documentId) {
    return counter.subtype === AccountSubtype.ACCOUNTS_PAYABLE ||
      counter.subtype === AccountSubtype.ACCOUNTS_RECEIVABLE
      ? null
      : { kind: "standalone" };
  }

  // Foreign settlements require the document's historical valuation and a realized FX entry.
  if (data.currency !== functionalCurrency) {
    return null;
  }

  if (
    data.action === CashAction.IN &&
    counter.subtype === AccountSubtype.ACCOUNTS_RECEIVABLE
  ) {
    const documents = await tx
      .select({
        id: paymentInvoices.id,
        number: paymentInvoices.invoiceNumber,
        status: paymentInvoices.status,
        currency: paymentInvoices.currency,
        amount: paymentInvoices.amount,
        journalEntryId: paymentInvoices.journalEntryId,
      })
      .from(paymentInvoices)
      .where(
        and(
          eq(paymentInvoices.companyId, data.companyId),
          documentId
            ? eq(paymentInvoices.id, documentId)
            : eq(paymentInvoices.invoiceNumber, number ?? ""),
        ),
      )
      .limit(2)
      .for("update");
    const [invoice] = documents;
    if (
      documents.length !== 1 ||
      !invoice ||
      invoice.status !== InvoiceStatus.OPEN ||
      invoice.currency !== data.currency ||
      !invoice.journalEntryId ||
      Number(invoice.amount) <= 0 ||
      !(await matchesIssuance(
        tx,
        data,
        invoice.id,
        invoice.journalEntryId,
        counter.id,
        Number(invoice.amount),
        JournalSourceType.AR_INVOICE,
      ))
    ) {
      return null;
    }
    const parts = getInvoiceOpenBalanceParts(tx, data.companyId, data.currency);
    const [balance] = await tx
      .select({ open: parts.openAmount })
      .from(paymentInvoices)
      .leftJoin(parts.payments, parts.paymentJoin)
      .leftJoin(parts.credits, parts.creditJoin)
      .where(eq(paymentInvoices.id, invoice.id));
    const [differentRelationship] = await tx
      .select({ id: cashBookVouchers.id })
      .from(cashBookVouchers)
      .where(
        and(
          eq(cashBookVouchers.invoiceId, invoice.id),
          ne(cashBookVouchers.relationship, data.relationship ?? ""),
        ),
      )
      .limit(1);
    const amount = cashUnits(data.amount);
    const open = cashUnits(balance?.open ?? "0");
    if (
      amount > open ||
      (limited &&
        (differentRelationship ||
          cashUnits(data.relationshipTotalEur ?? "0") <
            cashUnits(invoice.amount)))
    ) {
      return null;
    }
    return {
      kind: "invoice",
      id: invoice.id,
      number: invoice.number,
      settled: amount === open,
    };
  }

  if (
    data.action === CashAction.OUT &&
    counter.subtype === AccountSubtype.ACCOUNTS_PAYABLE
  ) {
    const documents = await tx
      .select({
        id: paymentBills.id,
        number: paymentBills.billNumber,
        status: paymentBills.status,
        currency: paymentBills.currency,
        total: paymentBills.total,
        journalEntryId: paymentBills.journalEntryId,
      })
      .from(paymentBills)
      .where(
        and(
          eq(paymentBills.companyId, data.companyId),
          documentId
            ? eq(paymentBills.id, documentId)
            : eq(paymentBills.billNumber, number ?? ""),
        ),
      )
      .limit(2)
      .for("update");
    const [bill] = documents;
    if (
      documents.length !== 1 ||
      !bill ||
      bill.status !== BillStatus.APPROVED ||
      bill.currency !== data.currency ||
      !bill.journalEntryId ||
      !(await matchesIssuance(
        tx,
        data,
        bill.id,
        bill.journalEntryId,
        counter.id,
        bill.total,
        JournalSourceType.AP_BILL,
      ))
    ) {
      return null;
    }
    // Earlier partial payments, bank splits and supplier credit notes already
    // reduced the bill: a cash voucher settles exactly the remainder (one
    // voucher per bill, see uq_cash_book_voucher_bill), never the full total.
    const paid = getBillPaymentsSubquery(tx, data.companyId, data.currency);
    const [paidRow] = await tx
      .select({ paid: paid.paid })
      .from(paid)
      .where(sql`${paid.billId} = ${bill.id}`)
      .limit(1);
    const amount = cashUnits(data.amount);
    const open =
      cashUnits(bill.total.toFixed(4)) -
      cashUnits(Number(paidRow?.paid ?? 0).toFixed(4));
    if (amount !== open) {
      return null;
    }
    return { kind: "bill", id: bill.id, number: bill.number, settled: true };
  }

  return null;
}

async function matchesIssuance(
  tx: LedgerTransaction,
  data: CashBookRecord,
  documentId: string,
  journalId: string,
  accountId: string,
  amount: number,
  source:
    | typeof JournalSourceType.AR_INVOICE
    | typeof JournalSourceType.AP_BILL,
): Promise<boolean> {
  const lines = await tx
    .select({
      accountId: journalEntryLines.accountId,
      amount: journalEntryLines.amount,
      date: journalEntries.date,
    })
    .from(journalEntries)
    .innerJoin(
      journalEntryLines,
      eq(journalEntryLines.journalEntryId, journalEntries.id),
    )
    .innerJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
    .where(
      and(
        eq(journalEntries.id, journalId),
        eq(journalEntries.companyId, data.companyId),
        eq(journalEntries.sourceType, source),
        eq(journalEntries.sourceId, documentId),
        eq(journalEntries.status, JournalEntryStatus.POSTED),
        isNull(journalEntries.reversedById),
        isNull(journalEntries.reversalOfId),
        eq(accountNodes.companyId, data.companyId),
        eq(
          accountNodes.subtype,
          source === JournalSourceType.AR_INVOICE
            ? AccountSubtype.ACCOUNTS_RECEIVABLE
            : AccountSubtype.ACCOUNTS_PAYABLE,
        ),
        eq(
          journalEntryLines.type,
          source === JournalSourceType.AR_INVOICE
            ? LineType.DEBIT
            : LineType.CREDIT,
        ),
        eq(journalEntryLines.currency, data.currency),
      ),
    )
    .limit(2);
  const [line] = lines;
  return (
    lines.length === 1 &&
    line?.accountId === accountId &&
    line.amount === amount &&
    line.date.toISOString().slice(0, 10) <= data.day.toISOString().slice(0, 10)
  );
}

export async function recordCashSettlement(
  tx: LedgerTransaction,
  payment: CashPayment,
  data: CashBookRecord,
  journalEntryId: string,
  voucherId: string,
  digest: string,
): Promise<void> {
  const updatedAt = new Date();
  if (payment.kind === "invoice") {
    if (payment.settled) {
      await tx
        .update(paymentInvoices)
        .set({ status: InvoiceStatus.PAID, paidAt: data.day, updatedAt })
        .where(eq(paymentInvoices.id, payment.id));
    }
    await tx.insert(paymentInvoiceReceipts).values({
      invoiceId: payment.id,
      scopeId: data.companyId,
      isCompanyScope: true,
      receiptKey: `cash-book:${voucherId}`,
      requestDigest: digest,
      journalEntryId,
      response: { success: true, message: null },
    });
  } else if (payment.kind === "bill" && payment.settled) {
    await tx
      .update(paymentBills)
      .set({ status: BillStatus.PAID, paidAt: data.day, updatedAt })
      .where(eq(paymentBills.id, payment.id));
  }
}
