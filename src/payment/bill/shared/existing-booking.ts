import "server-only";

import {
  and,
  eq,
  gte,
  inArray,
  isNull,
  lt,
  lte,
  notInArray,
  type SQL,
  sql,
} from "drizzle-orm";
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
  type BankLineCandidate,
  classifyBankLine,
  dayDistance,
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
  pairReceiptsInOrder,
  readExistingBookingLink,
  RECEIPT_PAYMENT_DAYS,
} from "./existing-booking-match";
import { hasPaidReceiptEvidence } from "./paid-receipt-evidence";

type Reader = Pick<typeof db, "select"> | LedgerTransaction;

const billVendor = z.object({ vendorId: z.uuid() });

type SupplierBill = Pick<
  typeof paymentBills.$inferSelect,
  "companyId" | "supplierName" | "vendorId" | "metadata"
>;

function billVendorId(bill: SupplierBill): string | undefined {
  return bill.vendorId ?? billVendor.safeParse(bill.metadata).data?.vendorId;
}

/** The names under which the bank shows this bill's supplier. */
async function supplierBankNames(
  tx: Reader,
  bill: SupplierBill,
  vendorId: string | undefined,
): Promise<string[]> {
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
  return vendor?.names.length
    ? vendor.names
    : [vendor?.name ?? bill.supplierName];
}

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
  const vendorId = billVendorId(bill);
  const names = await supplierBankNames(tx, bill, vendorId);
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
  const payments = await readCostPayments(
    tx,
    {
      companyId,
      names,
      window: and(
        bankLineId ? eq(bankStatementLines.id, bankLineId) : undefined,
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
    },
    // Truncating the expanded search can hide a competing payment or a split.
    invoice.paidReceipt ? undefined : 2_000,
  );
  const rates = new Map<string, number | null>();
  const candidates: ExistingBookingCandidate[] = [];
  for (const payment of payments) {
    const candidate = await matchCostPayment(
      tx,
      companyId,
      payment,
      invoice,
      rates,
    );
    if (candidate) {
      candidates.push(candidate);
    }
  }
  return withoutTakenLines(tx, companyId, candidates, billId ? [billId] : []);
}

interface CostPayment {
  line: BankLineCandidate;
  journalEntries: ExistingBookingCandidate["journalEntries"];
}

/** Outgoing bank lines of one supplier whose full cost is in live journals. */
async function readCostPayments(
  tx: Reader,
  input: {
    companyId: string;
    names: readonly string[];
    window: SQL | undefined;
  },
  limit?: number,
): Promise<CostPayment[]> {
  const { companyId, names, window } = input;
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
        lt(bankStatementLines.amount, "0"),
        isNull(bankStatementLines.supplierBillId),
        window,
      ),
    )
    .orderBy(bankStatementLines.bookedDate, bankStatementLines.id);
  const rows = limit === undefined ? await query : await query.limit(limit);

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

  return [...lines.values()].flatMap(({ row, splits }) => {
    const entries = matchesCounterparty(row, names)
      ? costBookingEntries(row.lineAmount, splits)
      : null;
    return entries
      ? [
          {
            line: {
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
            journalEntries: entries,
          },
        ]
      : [];
  });
}

/** `rates` caches the rate of one invoice day per bank currency. */
async function matchCostPayment(
  tx: Reader,
  companyId: string,
  { line, journalEntries: entries }: CostPayment,
  invoice: InvoiceFacts,
  rates: Map<string, number | null>,
): Promise<ExistingBookingCandidate | null> {
  if (line.currency !== invoice.currency && !rates.has(line.currency)) {
    const found = await lookupExchangeRate(
      tx,
      invoice.currency,
      line.currency,
      invoice.date,
      companyId,
    );
    rates.set(line.currency, found?.rate ?? null);
  }
  const match = classifyBankLine(
    line,
    invoice,
    rates.get(line.currency) ?? null,
  );
  return match
    ? {
        lineId: line.id,
        bookedDate: line.bookedDate,
        amount: line.amount,
        currency: line.currency,
        counterparty: line.counterparty,
        journalEntries: entries,
        rank: match.kind === BankMatchKind.FX ? 1 : 0,
        dayDistance: match.dayDistance,
      }
    : null;
}

/** Leaves out payments that already carry a bill other than `ownBillIds`. */
async function withoutTakenLines<Line extends { lineId: string }>(
  tx: Reader,
  companyId: string,
  candidates: readonly Line[],
  ownBillIds: readonly string[],
): Promise<Line[]> {
  if (candidates.length === 0) {
    return [];
  }
  const linkedLine = sql<string>`${paymentBills.metadata}->'settledByExistingBooking'->>'bankStatementLineId'`;
  const taken = await tx
    .select({ lineId: linkedLine })
    .from(paymentBills)
    .where(
      and(
        eq(paymentBills.companyId, companyId),
        ownBillIds.length > 0
          ? notInArray(paymentBills.id, [...ownBillIds])
          : undefined,
        inArray(
          linkedLine,
          candidates.map(({ lineId }) => lineId),
        ),
      ),
    );
  const takenIds = new Set(taken.map(({ lineId }) => lineId));
  return candidates.filter(({ lineId }) => !takenIds.has(lineId));
}

/**
 * Pairs identical paid receipts of one supplier (same currency and total)
 * with its booked payments, in order. Payments these receipts already
 * document count as free, so an earlier link that slipped can be put right.
 */
export async function pairRepeatedReceipts<
  Bill extends SupplierBill &
    Pick<
      typeof paymentBills.$inferSelect,
      "id" | "currency" | "total" | "billDate"
    >,
>(
  tx: Reader,
  bills: readonly Bill[],
): Promise<Map<Bill, ExistingBookingCandidate>> {
  const receipts = bills
    .map((bill) => ({ bill, date: bill.billDate.toISOString().slice(0, 10) }))
    .toSorted((left, right) => left.date.localeCompare(right.date));
  const first = receipts[0];
  const last = receipts.at(-1);
  if (!first || !last) {
    return new Map();
  }
  const { companyId } = first.bill;
  const payments = await readCostPayments(tx, {
    companyId,
    names: await supplierBankNames(tx, first.bill, billVendorId(first.bill)),
    window: and(
      gte(bankStatementLines.bookedDate, first.date),
      lte(
        bankStatementLines.bookedDate,
        shiftBankMatchDate(last.date, RECEIPT_PAYMENT_DAYS),
      ),
    ),
  });
  const free = await withoutTakenLines(
    tx,
    companyId,
    payments.map((payment) => ({ lineId: payment.line.id, payment })),
    bills.map(({ id }) => id),
  );
  // Every possible pair is classified first; the pairing itself is pure.
  const fitting = new Map<string, ExistingBookingCandidate>();
  const ratesByDay = new Map<string, Map<string, number | null>>();
  for (const { bill, date } of receipts) {
    const rates = ratesByDay.get(date) ?? new Map<string, number | null>();
    ratesByDay.set(date, rates);
    for (const { lineId, payment } of free) {
      const days = dayDistance(date, payment.line.bookedDate);
      if (days < 0 || days > RECEIPT_PAYMENT_DAYS) {
        continue;
      }
      const candidate = await matchCostPayment(
        tx,
        companyId,
        payment,
        { date, currency: bill.currency, gross: bill.total },
        rates,
      );
      if (candidate) {
        fitting.set(`${bill.id}:${lineId}`, candidate);
      }
    }
  }
  const holders = new Map(
    receipts.flatMap(({ bill }, index) => {
      const lineId = readExistingBookingLink(
        bill.metadata,
      )?.bankStatementLineId;
      return lineId ? [[lineId, index] as const] : [];
    }),
  );
  const pairs = pairReceiptsInOrder(
    receipts,
    // Of one day's payments, those already linked come first, in the order of
    // their receipts, so a link that is right stays where it is.
    free
      .map(({ lineId, payment }) => ({
        lineId,
        bookedDate: payment.line.bookedDate,
        holder: holders.get(lineId) ?? receipts.length,
      }))
      .toSorted(
        (left, right) =>
          left.bookedDate.localeCompare(right.bookedDate) ||
          left.holder - right.holder,
      ),
    ({ bill }, { lineId }) => fitting.has(`${bill.id}:${lineId}`),
  );
  const result = new Map<Bill, ExistingBookingCandidate>();
  for (const [{ bill }, { lineId }] of pairs) {
    const candidate = fitting.get(`${bill.id}:${lineId}`);
    if (candidate) {
      result.set(bill, candidate);
    }
  }
  return result;
}
