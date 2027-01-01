/**
 * Received supplier credit notes and the corrected invoices of discounts for
 * the Slovak control statement (KV DPH) and row 28 of the return.
 * A note on a reverse-charge bill is a negative B.1 row; a note from a
 * Slovak VAT payer is a C.2 correction of the original B.2 invoice; any
 * other domestic VAT credit lowers the B.3.1 totals. Expense report
 * receipts carry no supplier VAT id and add to B.3.1.
 */

import "server-only";

import { and, eq, gte, lt, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import { z } from "zod";

import { journalEntries, journalEntryLines } from "@/chart-of-accounts/db";
import { expenseLines, expenseReports } from "@/expenses/db";
import { roundToTwoDecimals } from "@/finance/money";
import {
  CORRECTED_INVOICE_TEXT,
  correctedInvoiceNumber,
} from "@/payment/bill/shared/vat-correction";
import { paymentBillLines, paymentBills } from "@/payment/db";
import {
  vendorCreditNoteLines,
  vendorCreditNotes,
} from "@/payment/vendor-credit/db";
import { VendorCreditStatus } from "@/payment/vendor-credit/enum";

import { normalizeIdentifier, vatIdCountry } from "../compliance/identifiers";
import {
  expenseInputVatDeducted,
  expensePostingJoin,
  postedExpenseScope,
} from "../report/expense-vat";
import {
  billSettlementPostingJoin,
  billSettlementScope,
  billSettlementVatCorrection,
  billVatTotal,
} from "../report/settlement-vat";
import type { DeductionCorrection } from "./sk-dph";
import type { KvCorrectionRow, KvInvoiceRow } from "./sk-kvdph";

const percent = (rate: number): number => Math.round(rate * 100);

const noteMeta = z.object({
  inputVatDeductible: z.boolean().optional(),
  reverseCharge: z
    .object({
      base: z.number(),
      ratePercent: z.number(),
      amount: z.number(),
    })
    .nullish(),
});

export interface SlovakSupplierCredits {
  b1: KvInvoiceRow[];
  c2: KvCorrectionRow[];
  b31: { base: number; tax: number; deducted: number };
  /** Everything of it that lowers deducted VAT: row 28 of the return. */
  corrections: DeductionCorrection[];
  /** Discount corrections booked without the supplier's document. */
  withoutDocument: number;
}

export async function loadSlovakSupplierCredits(
  companyId: string,
  start: Date,
  end: Date,
): Promise<SlovakSupplierCredits> {
  const rows = await db
    .select({
      id: vendorCreditNotes.id,
      number: vendorCreditNotes.creditNoteNumber,
      date: vendorCreditNotes.issueDate,
      metadata: vendorCreditNotes.metadata,
      supplierVatId: sql<
        string | null
      >`coalesce(${vendorCreditNotes.supplierVatNumber}, ${paymentBills.supplierVatNumber})`,
      originalNumber: paymentBills.billNumber,
      originalId: paymentBills.id,
      rate: vendorCreditNoteLines.taxRate,
      base: sql<number>`sum(${vendorCreditNoteLines.lineTotal} - ${vendorCreditNoteLines.taxAmount})`.mapWith(
        Number,
      ),
      tax: sql<number>`sum(${vendorCreditNoteLines.taxAmount})`.mapWith(Number),
    })
    .from(vendorCreditNoteLines)
    .innerJoin(
      vendorCreditNotes,
      eq(vendorCreditNoteLines.creditNoteId, vendorCreditNotes.id),
    )
    .leftJoin(
      paymentBills,
      and(
        eq(paymentBills.id, vendorCreditNotes.originalBillId),
        eq(paymentBills.companyId, companyId),
      ),
    )
    .where(
      and(
        eq(vendorCreditNotes.companyId, companyId),
        eq(vendorCreditNotes.currency, "EUR"),
        eq(vendorCreditNotes.status, VendorCreditStatus.POSTED),
        gte(vendorCreditNotes.issueDate, start),
        lt(vendorCreditNotes.issueDate, end),
      ),
    )
    .groupBy(
      vendorCreditNotes.id,
      vendorCreditNotes.creditNoteNumber,
      vendorCreditNotes.issueDate,
      vendorCreditNotes.metadata,
      vendorCreditNotes.supplierVatNumber,
      paymentBills.supplierVatNumber,
      paymentBills.billNumber,
      paymentBills.id,
      vendorCreditNoteLines.taxRate,
    )
    .orderBy(vendorCreditNotes.issueDate, vendorCreditNotes.creditNoteNumber);

  const result: SlovakSupplierCredits = {
    b1: [],
    c2: [],
    b31: { base: 0, tax: 0, deducted: 0 },
    corrections: [],
    withoutDocument: 0,
  };
  const reverseSeen = new Set<string>();
  for (const row of rows) {
    const meta = noteMeta.safeParse(row.metadata).data;
    const deductible = meta?.inputVatDeductible !== false;
    const date = row.date.toISOString().slice(0, 10);
    const supplierVatId = normalizeIdentifier(row.supplierVatId);
    const reverse = meta?.reverseCharge;
    if (reverse) {
      if (!reverseSeen.has(row.id)) {
        reverseSeen.add(row.id);
        result.b1.push({
          partnerVatId: supplierVatId,
          number: row.number,
          date,
          base: -roundToTwoDecimals(reverse.base),
          tax: -roundToTwoDecimals(reverse.amount),
          ratePercent: Math.round(reverse.ratePercent),
          deducted: deductible ? -roundToTwoDecimals(reverse.amount) : 0,
        });
      }
      continue;
    }
    if (row.tax === 0) {
      continue;
    }
    const base = roundToTwoDecimals(row.base);
    const tax = roundToTwoDecimals(row.tax);
    if (deductible) {
      result.corrections.push({ rate: row.rate, tax });
    }
    if (vatIdCountry(supplierVatId) === "SK" && supplierVatId) {
      result.c2.push({
        partnerVatId: supplierVatId,
        number: row.number,
        originalNumber:
          row.originalNumber ?? row.originalId?.slice(0, 8) ?? row.number,
        baseDifference: -base,
        taxDifference: -tax,
        ratePercent: percent(row.rate),
        deductedDifference: deductible ? -tax : 0,
      });
    } else {
      result.b31.base -= base;
      result.b31.tax -= tax;
      result.b31.deducted -= deductible ? tax : 0;
    }
  }
  const settlementTax = sql<number>`round(${billSettlementVatCorrection} * ${paymentBillLines.taxAmount} / ${billVatTotal}, 4)`;
  const settlements = await db
    .select({
      entryId: journalEntries.id,
      text: sql<string | null>`(
        select line.description from ${journalEntryLines} line
        where line.journal_entry_id = ${journalEntries.id}
          and line.description like ${`${CORRECTED_INVOICE_TEXT}%`}
        limit 1
      )`,
      supplierVatId: paymentBills.supplierVatNumber,
      originalNumber: paymentBills.billNumber,
      originalId: paymentBills.id,
      rate: paymentBillLines.taxRate,
      tax: sql<number>`sum(${settlementTax})`.mapWith(Number),
    })
    .from(paymentBillLines)
    .innerJoin(paymentBills, eq(paymentBillLines.billId, paymentBills.id))
    .innerJoin(journalEntries, billSettlementPostingJoin)
    .where(billSettlementScope(companyId, "EUR", start, end))
    .groupBy(journalEntries.id, paymentBills.id, paymentBillLines.taxRate)
    .orderBy(journalEntries.date, journalEntries.id);
  const unproven = new Set<string>();
  for (const row of settlements) {
    const tax = roundToTwoDecimals(row.tax);
    const base = roundToTwoDecimals(row.tax / row.rate);
    const supplierVatId = normalizeIdentifier(row.supplierVatId);
    const number = correctedInvoiceNumber(row.text);
    result.corrections.push({ rate: row.rate, tax });
    if (!number) {
      unproven.add(row.entryId);
    } else if (vatIdCountry(supplierVatId) === "SK" && supplierVatId) {
      result.c2.push({
        partnerVatId: supplierVatId,
        number,
        originalNumber: row.originalNumber ?? row.originalId.slice(0, 8),
        baseDifference: -base,
        taxDifference: -tax,
        ratePercent: percent(row.rate),
        deductedDifference: -tax,
      });
    } else {
      result.b31.base -= base;
      result.b31.tax -= tax;
      result.b31.deducted -= tax;
    }
  }
  result.withoutDocument = unproven.size;
  result.b31 = {
    base: roundToTwoDecimals(result.b31.base),
    tax: roundToTwoDecimals(result.b31.tax),
    deducted: roundToTwoDecimals(result.b31.deducted),
  };
  return result;
}

/** B.3.1 totals of posted expense report receipts with VAT (EUR). */
export async function loadSlovakExpenseReceipts(
  companyId: string,
  start: Date,
  end: Date,
): Promise<{ base: number; tax: number; deducted: number }> {
  const [row] = await db
    .select({
      base: sql<number>`coalesce(sum(${expenseLines.amount} - ${expenseLines.taxAmount}), 0)`.mapWith(
        Number,
      ),
      tax: sql<number>`coalesce(sum(${expenseLines.taxAmount}), 0)`.mapWith(
        Number,
      ),
      deducted:
        sql<number>`coalesce(sum(case when ${expenseInputVatDeducted} then ${expenseLines.taxAmount} else 0 end), 0)`.mapWith(
          Number,
        ),
    })
    .from(expenseLines)
    .innerJoin(expenseReports, eq(expenseLines.reportId, expenseReports.id))
    .innerJoin(journalEntries, expensePostingJoin)
    .where(
      and(
        postedExpenseScope(companyId, "EUR", start, end),
        sql`${expenseLines.taxAmount} <> 0`,
      ),
    );
  return {
    base: roundToTwoDecimals(row?.base ?? 0),
    tax: roundToTwoDecimals(row?.tax ?? 0),
    deducted: roundToTwoDecimals(row?.deducted ?? 0),
  };
}
