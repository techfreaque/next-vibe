import "server-only";

import { and, eq, gte, inArray, isNull, lt, lte, ne, sql } from "drizzle-orm";
import type { db } from "next-vibe/database";
import { z } from "zod";

import { accountNodes, journalEntries } from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
} from "@/chart-of-accounts/enum";
import { lookupExchangeRate } from "@/chart-of-accounts/exchange-rates/ecb";
import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";
import { contactPartners } from "@/contacts/db";
import { bankStatementLines, bankStatementLineSplits } from "@/finance/bank/db";
import {
  classifyBankLine,
  DAYS_AFTER_INVOICE,
  DAYS_BEFORE_INVOICE,
  type InvoiceFacts,
  matchesCounterparty,
  shiftBankMatchDate,
} from "@/finance/supplier-evidence/upload/bank-match";
import { BankMatchKind } from "@/finance/supplier-evidence/upload/enum";

import { paymentBills } from "../../db";
import {
  type BookedSplit,
  costBookingEntries,
  type ExistingBookingCandidate,
} from "./existing-booking-match";
import { hasPaidReceiptEvidence } from "./paid-receipt-evidence";

type Reader = Pick<typeof db, "select"> | LedgerTransaction;

const billVendor = z.object({ vendorId: z.uuid() });

/**
 * Bank payments of this bill's supplier that are already booked straight to
 * an expense or prepaid account (posted, not reversed) and still carry no
 * invoice: same amount (or converted within tolerance), booked from ten days
 * before to sixty days after the bill date. Explicit paid receipts can
 * match earlier bookings. Lines settled against a bill or already holding
 * another invoice as evidence are left out.
 */
export async function findExistingBankBookings(
  tx: Reader,
  bill: Pick<
    typeof paymentBills.$inferSelect,
    | "id"
    | "companyId"
    | "supplierName"
    | "vendorId"
    | "metadata"
    | "currency"
    | "total"
    | "billDate"
    | "billNumber"
  >,
  bankLineId?: string,
): Promise<ExistingBookingCandidate[]> {
  if (!(bill.total > 0)) {
    return [];
  }
  const vendorId =
    bill.vendorId ?? billVendor.safeParse(bill.metadata).data?.vendorId;
  const [vendor] = vendorId
    ? await tx
        .select({
          name: contactPartners.name,
          names: contactPartners.bankCounterpartyNames,
        })
        .from(contactPartners)
        .where(
          and(
            eq(contactPartners.id, vendorId),
            eq(contactPartners.companyId, bill.companyId),
            eq(contactPartners.isVendor, true),
          ),
        )
    : [];
  const names = vendor?.names.length
    ? vendor.names
    : [vendor?.name ?? bill.supplierName];
  const invoice = {
    date: bill.billDate.toISOString().slice(0, 10),
    currency: bill.currency,
    gross: bill.total,
  };
  const paidReceipt = await hasPaidReceiptEvidence(tx, bill, vendorId, invoice);
  return findCostBankBookings(
    tx,
    {
      companyId: bill.companyId,
      billId: bill.id,
      invoice: { ...invoice, paidReceipt },
      names,
    },
    bankLineId,
  );
}

/** Search only bookings that already carry the full cost in live journals. */
export async function findCostBankBookings(
  tx: Reader,
  input: {
    companyId: string;
    billId?: string;
    invoice: InvoiceFacts;
    names: readonly string[];
    earlyOnly?: boolean;
  },
  bankLineId?: string,
): Promise<ExistingBookingCandidate[]> {
  const { companyId, billId, invoice, names, earlyOnly } = input;
  const firstInvoiceDay = shiftBankMatchDate(
    invoice.date,
    -DAYS_BEFORE_INVOICE,
  );
  const query = tx
    .select({
      lineId: bankStatementLines.id,
      bookedDate: bankStatementLines.bookedDate,
      lineAmount: bankStatementLines.amount,
      currency: bankStatementLines.currency,
      nativeAmount: bankStatementLines.nativeAmount,
      nativeCurrency: bankStatementLines.nativeCurrency,
      counterparty: bankStatementLines.counterparty,
      description: bankStatementLines.description,
      targetType: bankStatementLineSplits.targetType,
      splitAmount: bankStatementLineSplits.amount,
      journalEntryId: bankStatementLineSplits.createdJournalEntryId,
      journalNumber: journalEntries.entryNumber,
      journalStatus: journalEntries.status,
      reversedById: journalEntries.reversedById,
      reversalOfId: journalEntries.reversalOfId,
      accountType: accountNodes.type,
      accountSubtype: accountNodes.subtype,
    })
    .from(bankStatementLines)
    .innerJoin(
      bankStatementLineSplits,
      and(
        eq(bankStatementLineSplits.bankStatementLineId, bankStatementLines.id),
        eq(bankStatementLineSplits.companyId, companyId),
      ),
    )
    .leftJoin(
      journalEntries,
      and(
        eq(journalEntries.id, bankStatementLineSplits.createdJournalEntryId),
        eq(journalEntries.companyId, companyId),
      ),
    )
    .leftJoin(
      accountNodes,
      and(
        eq(accountNodes.id, bankStatementLineSplits.accountId),
        eq(accountNodes.companyId, companyId),
      ),
    )
    .where(
      and(
        eq(bankStatementLines.companyId, companyId),
        bankLineId ? eq(bankStatementLines.id, bankLineId) : undefined,
        lt(bankStatementLines.amount, "0"),
        isNull(bankStatementLines.supplierBillId),
        earlyOnly
          ? lt(bankStatementLines.bookedDate, firstInvoiceDay)
          : undefined,
        invoice.paidReceipt
          ? undefined
          : gte(bankStatementLines.bookedDate, firstInvoiceDay),
        lte(
          bankStatementLines.bookedDate,
          shiftBankMatchDate(invoice.date, DAYS_AFTER_INVOICE),
        ),
      ),
    )
    .orderBy(bankStatementLines.bookedDate, bankStatementLines.id);
  // Truncating the expanded search can hide a competing payment or a split.
  const rows = invoice.paidReceipt ? await query : await query.limit(2_000);

  const lines = new Map<
    string,
    { row: (typeof rows)[number]; splits: BookedSplit[] }
  >();
  for (const row of rows) {
    const entry = lines.get(row.lineId) ?? { row, splits: [] };
    entry.splits.push({
      targetType: row.targetType,
      amount: row.splitAmount,
      journalEntryId: row.journalEntryId,
      journalNumber: row.journalNumber,
      journalLive:
        row.journalStatus === JournalEntryStatus.POSTED &&
        row.reversedById === null &&
        row.reversalOfId === null,
      costAccount:
        row.accountType === AccountType.EXPENSE ||
        row.accountSubtype === AccountSubtype.PREPAID,
    });
    lines.set(row.lineId, entry);
  }

  const rates = new Map<string, number | null>();
  const candidates: ExistingBookingCandidate[] = [];
  for (const { row, splits } of lines.values()) {
    if (!matchesCounterparty(row, names)) {
      continue;
    }
    const entries = costBookingEntries(row.lineAmount, splits);
    if (!entries) {
      continue;
    }
    if (row.currency !== invoice.currency && !rates.has(row.currency)) {
      rates.set(
        row.currency,
        (
          await lookupExchangeRate(
            tx,
            invoice.currency,
            row.currency,
            invoice.date,
            companyId,
          )
        )?.rate ?? null,
      );
    }
    const match = classifyBankLine(
      {
        id: row.lineId,
        bookedDate: row.bookedDate,
        amount: row.lineAmount,
        currency: row.currency,
        nativeAmount: row.nativeAmount,
        nativeCurrency: row.nativeCurrency,
        counterparty: row.counterparty,
        description: row.description,
        pendingBillId: null,
      },
      invoice,
      rates.get(row.currency) ?? null,
    );
    if (!match) {
      continue;
    }
    candidates.push({
      lineId: row.lineId,
      bookedDate: row.bookedDate,
      amount: row.lineAmount,
      currency: row.currency,
      counterparty: row.counterparty,
      journalEntries: entries,
      rank: match.kind === BankMatchKind.FX ? 1 : 0,
      dayDistance: match.dayDistance,
    });
  }
  if (candidates.length === 0) {
    return [];
  }
  const taken = await tx
    .select({
      lineId: sql<string>`${paymentBills.metadata}->'settledByExistingBooking'->>'bankStatementLineId'`,
    })
    .from(paymentBills)
    .where(
      and(
        eq(paymentBills.companyId, companyId),
        billId ? ne(paymentBills.id, billId) : undefined,
        inArray(
          sql<string>`${paymentBills.metadata}->'settledByExistingBooking'->>'bankStatementLineId'`,
          candidates.map(({ lineId }) => lineId),
        ),
      ),
    );
  const takenIds = new Set(taken.map(({ lineId }) => lineId));
  return candidates.filter(({ lineId }) => !takenIds.has(lineId));
}
