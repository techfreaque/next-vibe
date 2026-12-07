import "server-only";

import {
  and,
  asc,
  eq,
  gt,
  gte,
  inArray,
  isNull,
  lt,
  lte,
  sql,
} from "drizzle-orm";
import type { db } from "next-vibe/database";

import { bankStatementLines } from "@/finance/bank/db";
import {
  paymentBills,
  paymentInvoiceLines,
  paymentInvoices,
} from "@/payment/db";
import { BillStatus, InvoiceStatus } from "@/payment/enum";
import { readLegalSnapshot } from "@/tax/compliance/legal-snapshot";
import { getCountryProfile, isVatRateValidOn } from "@/tax/compliance/profiles";

import type { accountingPeriods } from "../../../db";
import { journalEntries } from "../../../db";
import { JournalEntryStatus, JournalSourceType } from "../../../enum";
import {
  accountingDay,
  nextAccountingDay,
} from "../../../shared/journal-validation";
import { type CloseChecks, closeEvidencePageSize } from "./model";
const total = sql<number>`count(*) over ()`.mapWith(Number);

function day(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export async function readCloseChecks(
  reader: Pick<typeof db, "select" | "selectDistinct">,
  period: Pick<
    typeof accountingPeriods.$inferSelect,
    "id" | "companyId" | "startDate" | "endDate"
  >,
  country: string | null,
  vatPage = 1,
): Promise<CloseChecks> {
  const from = accountingDay(period.startDate);
  const until = nextAccountingDay(period.endDate);
  const profile = getCountryProfile(country);
  // Use the same unmatched state as the bank work queue, including match types
  // that retain matchedAt without pointing to a single journal line.
  const bank = await reader
    .select({
      id: bankStatementLines.id,
      reference: bankStatementLines.transactionId,
      date: bankStatementLines.bookedDate,
      total,
    })
    .from(bankStatementLines)
    .where(
      and(
        eq(bankStatementLines.companyId, period.companyId),
        gte(bankStatementLines.bookedDate, day(from)),
        lte(bankStatementLines.bookedDate, day(period.endDate)),
        isNull(bankStatementLines.matchedJournalLineId),
        isNull(bankStatementLines.matchedAt),
      ),
    )
    .orderBy(asc(bankStatementLines.bookedDate), asc(bankStatementLines.id))
    .limit(closeEvidencePageSize);
  const bills = await reader
    .select({
      id: paymentBills.id,
      reference: paymentBills.billNumber,
      date: paymentBills.billDate,
      total,
    })
    .from(paymentBills)
    .where(
      and(
        eq(paymentBills.companyId, period.companyId),
        gte(paymentBills.billDate, from),
        lt(paymentBills.billDate, until),
        inArray(paymentBills.status, [BillStatus.DRAFT, BillStatus.RECEIVED]),
      ),
    )
    .orderBy(asc(paymentBills.billDate), asc(paymentBills.id))
    .limit(closeEvidencePageSize);
  const drafts = await reader
    .select({
      id: journalEntries.id,
      reference: journalEntries.entryNumber,
      date: journalEntries.date,
      total,
    })
    .from(journalEntries)
    .where(
      and(
        eq(journalEntries.companyId, period.companyId),
        eq(journalEntries.periodId, period.id),
        eq(journalEntries.status, JournalEntryStatus.DRAFT),
      ),
    )
    .orderBy(asc(journalEntries.date), asc(journalEntries.id))
    .limit(closeEvidencePageSize);

  // This is a document evidence check. The filing register and accountant's
  // statutory review have their own approval workflows.
  const invoiceRates = profile.invoice.enforceRates
    ? await reader
        .selectDistinct({
          id: paymentInvoices.id,
          reference: paymentInvoices.invoiceNumber,
          entryId: journalEntries.id,
          metadata: paymentInvoices.metadata,
          date: journalEntries.date,
          rate: paymentInvoiceLines.taxRate,
        })
        .from(paymentInvoices)
        .innerJoin(
          journalEntries,
          eq(journalEntries.id, paymentInvoices.journalEntryId),
        )
        .innerJoin(
          paymentInvoiceLines,
          eq(paymentInvoiceLines.invoiceId, paymentInvoices.id),
        )
        .where(
          and(
            eq(paymentInvoices.companyId, period.companyId),
            eq(journalEntries.companyId, period.companyId),
            eq(journalEntries.sourceType, JournalSourceType.AR_INVOICE),
            eq(journalEntries.status, JournalEntryStatus.POSTED),
            gte(journalEntries.date, from),
            lt(journalEntries.date, until),
            inArray(paymentInvoices.status, [
              InvoiceStatus.OPEN,
              InvoiceStatus.PAID,
              InvoiceStatus.UNCOLLECTIBLE,
            ]),
            gt(paymentInvoiceLines.taxRate, 0),
          ),
        )
        .orderBy(asc(journalEntries.date), asc(paymentInvoices.id))
    : [];
  const exceptions = new Map<string, CloseChecks["bank"]["rows"][number]>();
  const reviewed = new Set<string>();
  for (const invoice of invoiceRates) {
    const supplyDate = readLegalSnapshot(invoice.metadata)?.supplyDate;
    if (!supplyDate) {
      continue;
    }
    reviewed.add(invoice.id);
    if (!isVatRateValidOn(profile, invoice.rate, new Date(supplyDate))) {
      exceptions.set(invoice.id, {
        id: invoice.entryId,
        reference: invoice.reference,
        date: day(invoice.date),
      });
    }
  }
  const vatOffset = (vatPage - 1) * closeEvidencePageSize;
  return {
    bank: {
      count: bank[0]?.total ?? 0,
      rows: bank.map(({ id, reference, date }) => ({ id, reference, date })),
    },
    bills: {
      count: bills[0]?.total ?? 0,
      rows: bills.map(({ id, reference, date }) => ({
        id,
        reference,
        date: day(date),
      })),
    },
    drafts: {
      count: drafts[0]?.total ?? 0,
      rows: drafts.map(({ id, reference, date }) => ({
        id,
        reference,
        date: day(date),
      })),
    },
    vat:
      reviewed.size > 0
        ? {
            count: exceptions.size,
            reviewed: reviewed.size,
            rows: [...exceptions.values()].slice(
              vatOffset,
              vatOffset + closeEvidencePageSize,
            ),
          }
        : null,
  };
}
