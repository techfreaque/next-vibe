/**
 * Received supplier credit notes for the Slovak control statement (KV DPH).
 * A note on a reverse-charge bill is a negative B.1 row; a note from a
 * Slovak VAT payer is a C.2 correction of the original B.2 invoice; any
 * other domestic VAT credit lowers the B.3.1 totals.
 */

import "server-only";

import { and, eq, gte, lt, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import { z } from "zod";

import { paymentBills } from "@/payment/db";
import {
  vendorCreditNoteLines,
  vendorCreditNotes,
} from "@/payment/vendor-credit/db";
import { VendorCreditStatus } from "@/payment/vendor-credit/enum";

import { normalizeIdentifier, vatIdCountry } from "../compliance/identifiers";
import type { KvCorrectionRow, KvInvoiceRow } from "./sk-kvdph";

const round2 = (value: number): number => Math.round(value * 100) / 100;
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
      tax: sql<number>`sum(${vendorCreditNoteLines.taxAmount})`.mapWith(
        Number,
      ),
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
          base: -round2(reverse.base),
          tax: -round2(reverse.amount),
          ratePercent: Math.round(reverse.ratePercent),
          deducted: deductible ? -round2(reverse.amount) : 0,
        });
      }
      continue;
    }
    if (row.tax === 0) {
      continue;
    }
    const base = round2(row.base);
    const tax = round2(row.tax);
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
  result.b31 = {
    base: round2(result.b31.base),
    tax: round2(result.b31.tax),
    deducted: round2(result.b31.deducted),
  };
  return result;
}
