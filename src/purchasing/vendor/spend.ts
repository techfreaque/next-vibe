/**
 * Vendor spend
 * What Purchasing shows per supplier, read from the books' own tables (no
 * copies): bills from payment_bills (vendor_id), bank payments from
 * bank_statement_lines matched to the vendor by its bank counterparty names
 * with the same matcher the VAT return uses, or settled against one of the
 * vendor's bills.
 */

import "server-only";

import { and, eq, gte, inArray, isNull, lt, or, sql } from "drizzle-orm";
import { db } from "next-vibe/database";

import { accountNodes, journalEntries } from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
} from "@/chart-of-accounts/enum";
import { contactPartners } from "@/contacts/db";
import { bankStatementLines, bankStatementLineSplits } from "@/finance/bank/db";
import { roundToTwoDecimals } from "@/finance/money";
import { paymentBills } from "@/payment/db";
import { matchReverseChargeVendors } from "@/tax/vat-return/bank-reverse-charge";

export interface MoneyTotal {
  currency: string;
  amount: number;
}

export interface VendorBankPayment {
  id: string;
  vendorId: string;
  companyId: string;
  bookedDate: string;
  /** Paid amount, positive, in the bank account's currency. */
  amount: number;
  currency: string;
  counterparty: string | null;
  description: string | null;
  /** The vendor bill this payment carries, when one is linked. */
  billId: string | null;
}

export interface VendorSpendSummary {
  vendorId: string;
  billCount: number;
  billTotals: MoneyTotal[];
  lastBillDate: Date | null;
  paidFromBank: MoneyTotal[];
  bankPaymentCount: number;
  paymentsWithoutBill: number;
}

export interface SpendPeriod {
  /** Inclusive, UTC day start. */
  from: Date;
  /** Exclusive, UTC day start. */
  until: Date;
}

/** Calendar year in UTC as a half-open period. */
export function yearPeriod(year: number): SpendPeriod {
  return {
    from: new Date(Date.UTC(year, 0, 1)),
    until: new Date(Date.UTC(year + 1, 0, 1)),
  };
}

/** Calendar month in UTC as a half-open period. */
export function monthPeriod(year: number, monthIndex: number): SpendPeriod {
  return {
    from: new Date(Date.UTC(year, monthIndex, 1)),
    until: new Date(Date.UTC(year, monthIndex + 1, 1)),
  };
}

function addTotal(
  totals: Map<string, number>,
  currency: string,
  amount: number,
): void {
  totals.set(currency, (totals.get(currency) ?? 0) + amount);
}

export function toMoneyTotals(totals: Map<string, number>): MoneyTotal[] {
  return [...totals.entries()]
    .map(([currency, amount]) => ({
      currency,
      amount: roundToTwoDecimals(amount),
    }))
    .toSorted((a, b) => a.currency.localeCompare(b.currency));
}

/**
 * Outgoing bank payments of the given companies' vendors in the period.
 * A payment belongs to a vendor when it settles one of the vendor's bills
 * (bank split on the bill, bill recorded on the line, or a bill linked as
 * evidence to an already booked payment), otherwise when exactly one vendor's
 * bank counterparty names occur in its counterparty or booking text and it
 * was booked to a cost account.
 */
export async function loadVendorBankPayments(input: {
  companyIds: readonly string[];
  period: SpendPeriod;
  vendorId?: string;
}): Promise<VendorBankPayment[]> {
  if (input.companyIds.length === 0) {
    return [];
  }
  const from = input.period.from.toISOString().slice(0, 10);
  const until = input.period.until.toISOString().slice(0, 10);

  const vendors = await db
    .select({
      id: contactPartners.id,
      companyId: contactPartners.companyId,
      names: contactPartners.bankCounterpartyNames,
    })
    .from(contactPartners)
    .where(
      and(
        inArray(contactPartners.companyId, [...input.companyIds]),
        eq(contactPartners.isVendor, true),
      ),
    );
  if (vendors.length === 0) {
    return [];
  }

  // Bill links: bank line -> bill (and so -> vendor).
  const [evidenceLinks, splitLinks, lineLinks] = await Promise.all([
    db
      .select({
        lineId: sql<string>`${paymentBills.metadata}->'settledByExistingBooking'->>'bankStatementLineId'`,
        billId: paymentBills.id,
        vendorId: paymentBills.vendorId,
      })
      .from(paymentBills)
      .where(
        and(
          inArray(paymentBills.companyId, [...input.companyIds]),
          sql`${paymentBills.metadata} ? 'settledByExistingBooking'`,
        ),
      ),
    db
      .select({
        lineId: bankStatementLineSplits.bankStatementLineId,
        billId: paymentBills.id,
        vendorId: paymentBills.vendorId,
      })
      .from(bankStatementLineSplits)
      .innerJoin(
        paymentBills,
        eq(paymentBills.id, bankStatementLineSplits.billId),
      )
      .where(inArray(bankStatementLineSplits.companyId, [...input.companyIds])),
    db
      .select({
        lineId: bankStatementLines.id,
        billId: paymentBills.id,
        vendorId: paymentBills.vendorId,
      })
      .from(bankStatementLines)
      .innerJoin(
        paymentBills,
        eq(paymentBills.id, bankStatementLines.supplierBillId),
      )
      .where(inArray(bankStatementLines.companyId, [...input.companyIds])),
  ]);
  const billByLine = new Map<
    string,
    { billId: string; vendorId: string | null }
  >();
  for (const link of [...splitLinks, ...lineLinks, ...evidenceLinks]) {
    if (link.lineId && !billByLine.has(link.lineId)) {
      billByLine.set(link.lineId, {
        billId: link.billId,
        vendorId: link.vendorId,
      });
    }
  }

  const rows = await db
    .select({
      id: bankStatementLines.id,
      companyId: bankStatementLines.companyId,
      bookedDate: bankStatementLines.bookedDate,
      amount: bankStatementLines.amount,
      currency: bankStatementLines.currency,
      counterparty: bankStatementLines.counterparty,
      description: bankStatementLines.description,
      costSplit: sql<boolean | null>`bool_or(${and(
        eq(bankStatementLineSplits.targetType, "account"),
        or(
          eq(accountNodes.type, AccountType.EXPENSE),
          eq(accountNodes.subtype, AccountSubtype.PREPAID),
        ),
        eq(journalEntries.status, JournalEntryStatus.POSTED),
        isNull(journalEntries.reversedById),
        isNull(journalEntries.reversalOfId),
      )})`,
    })
    .from(bankStatementLines)
    .leftJoin(
      bankStatementLineSplits,
      eq(bankStatementLineSplits.bankStatementLineId, bankStatementLines.id),
    )
    .leftJoin(
      accountNodes,
      and(
        eq(accountNodes.id, bankStatementLineSplits.accountId),
        eq(accountNodes.companyId, bankStatementLines.companyId),
      ),
    )
    .leftJoin(
      journalEntries,
      eq(journalEntries.id, bankStatementLineSplits.createdJournalEntryId),
    )
    .where(
      and(
        inArray(bankStatementLines.companyId, [...input.companyIds]),
        lt(bankStatementLines.amount, "0"),
        gte(bankStatementLines.bookedDate, from),
        lt(bankStatementLines.bookedDate, until),
      ),
    )
    .groupBy(
      bankStatementLines.id,
      bankStatementLines.companyId,
      bankStatementLines.bookedDate,
      bankStatementLines.amount,
      bankStatementLines.currency,
      bankStatementLines.counterparty,
      bankStatementLines.description,
    )
    .orderBy(bankStatementLines.bookedDate, bankStatementLines.id);

  const vendorsByCompany = new Map<string, typeof vendors>();
  for (const vendor of vendors) {
    vendorsByCompany.set(vendor.companyId, [
      ...(vendorsByCompany.get(vendor.companyId) ?? []),
      vendor,
    ]);
  }

  const payments: VendorBankPayment[] = [];
  for (const row of rows) {
    const bill = billByLine.get(row.id);
    let vendorId = bill?.vendorId ?? null;
    if (!vendorId && row.costSplit && (row.counterparty || row.description)) {
      const matches = matchReverseChargeVendors(
        vendorsByCompany.get(row.companyId) ?? [],
        row.counterparty ?? "",
        row.description,
      );
      vendorId = matches.length === 1 ? (matches[0]?.id ?? null) : null;
    }
    if (!vendorId || (input.vendorId && vendorId !== input.vendorId)) {
      continue;
    }
    payments.push({
      id: row.id,
      vendorId,
      companyId: row.companyId,
      bookedDate: row.bookedDate,
      amount: roundToTwoDecimals(-Number(row.amount)),
      currency: row.currency,
      counterparty: row.counterparty,
      description: row.description,
      billId: bill?.billId ?? null,
    });
  }
  return payments;
}

/** Bills and bank payments per vendor for the period. */
export async function loadVendorSpend(input: {
  companyIds: readonly string[];
  period: SpendPeriod;
  vendorId?: string;
}): Promise<{
  byVendor: Map<string, VendorSpendSummary>;
  payments: VendorBankPayment[];
}> {
  const result = new Map<string, VendorSpendSummary>();
  if (input.companyIds.length === 0) {
    return { byVendor: result, payments: [] };
  }
  const [bills, payments] = await Promise.all([
    db
      .select({
        vendorId: paymentBills.vendorId,
        currency: paymentBills.currency,
        total: sql<number>`sum(${paymentBills.total})`.mapWith(Number),
        count: sql<number>`count(*)`.mapWith(Number),
        last: sql<Date | null>`max(${paymentBills.billDate})`.mapWith(
          (value: string | null) => (value ? new Date(value) : null),
        ),
      })
      .from(paymentBills)
      .where(
        and(
          inArray(paymentBills.companyId, [...input.companyIds]),
          input.vendorId
            ? eq(paymentBills.vendorId, input.vendorId)
            : sql`${paymentBills.vendorId} IS NOT NULL`,
          gte(paymentBills.billDate, input.period.from),
          lt(paymentBills.billDate, input.period.until),
        ),
      )
      .groupBy(paymentBills.vendorId, paymentBills.currency),
    loadVendorBankPayments(input),
  ]);

  const billTotals = new Map<string, Map<string, number>>();
  const bankTotals = new Map<string, Map<string, number>>();
  const entry = (vendorId: string): VendorSpendSummary => {
    const existing = result.get(vendorId);
    if (existing) {
      return existing;
    }
    const created: VendorSpendSummary = {
      vendorId,
      billCount: 0,
      billTotals: [],
      lastBillDate: null,
      paidFromBank: [],
      bankPaymentCount: 0,
      paymentsWithoutBill: 0,
    };
    result.set(vendorId, created);
    return created;
  };

  for (const row of bills) {
    if (!row.vendorId) {
      continue;
    }
    const summary = entry(row.vendorId);
    summary.billCount += row.count;
    if (
      row.last &&
      (!summary.lastBillDate || row.last > summary.lastBillDate)
    ) {
      summary.lastBillDate = row.last;
    }
    const totals = billTotals.get(row.vendorId) ?? new Map<string, number>();
    addTotal(totals, row.currency, row.total);
    billTotals.set(row.vendorId, totals);
  }
  for (const payment of payments) {
    const summary = entry(payment.vendorId);
    summary.bankPaymentCount += 1;
    if (!payment.billId) {
      summary.paymentsWithoutBill += 1;
    }
    const totals =
      bankTotals.get(payment.vendorId) ?? new Map<string, number>();
    addTotal(totals, payment.currency, payment.amount);
    bankTotals.set(payment.vendorId, totals);
  }
  for (const summary of result.values()) {
    summary.billTotals = toMoneyTotals(
      billTotals.get(summary.vendorId) ?? new Map(),
    );
    summary.paidFromBank = toMoneyTotals(
      bankTotals.get(summary.vendorId) ?? new Map(),
    );
  }
  return { byVendor: result, payments };
}
