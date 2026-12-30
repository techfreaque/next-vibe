import "server-only";

import { and, eq, gt, gte, isNull, lt, notExists, or, sql } from "drizzle-orm";
import { db } from "next-vibe/database";

import { accountNodes, journalEntries } from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
} from "@/chart-of-accounts/enum";
import {
  lookupExchangeRate,
  lookupMonthlyAverageRate,
} from "@/chart-of-accounts/exchange-rates/ecb";
import { contactPartners } from "@/contacts/db";
import { bankStatementLines, bankStatementLineSplits } from "@/finance/bank/db";
import { roundToTwoDecimals } from "@/finance/money";
import { paymentBills } from "@/payment/db";
import { BillStatus } from "@/payment/enum";

import { isEuCountry } from "../compliance/identifiers";
import { type CountryProfile, vatRatesOn } from "../compliance/profiles";
import { taxRates } from "../db";
import type { VatReportRow } from "./sk-dph";

/** One bank-booked cost of a reverse-charge vendor, as it enters the return. */
export interface BankReverseChargeLine {
  bankLineId: string;
  bookedDate: string;
  counterparty: string;
  vendorId: string | null;
  vendorName: string | null;
  scope: "eu" | "thirdCountry" | null;
  currency: string;
  paid: number;
  /** Supplier VAT already contained in the paid amount (fraction). */
  supplierTaxRate: number;
  exchangeRate: number | null;
  base: number;
  rate: number;
  tax: number;
}

export interface ReverseChargeVendor {
  id: string;
  name: string;
  country: string;
  names: readonly string[];
  supplierTaxRate: number;
}

export function normalizeCounterpartyName(value: string): string {
  return value.normalize("NFKC").toLowerCase().replaceAll(/\s+/gu, " ").trim();
}

/**
 * Vendors whose bank counterparty names occur in the counterparty or the
 * booking text (the one matcher for "which supplier is this bank payment":
 * VAT return, existing-booking match and Purchasing spend all use it). Payments through an intermediary such as PayPal carry the
 * intermediary as counterparty and name the real supplier only in the text.
 */
export function matchReverseChargeVendors<
  V extends { names: readonly string[] },
>(
  vendors: readonly V[],
  counterparty: string,
  description?: string | null,
): V[] {
  const text = normalizeCounterpartyName(
    `${counterparty} ${description ?? ""}`,
  );
  return vendors.filter((vendor) =>
    vendor.names.some((name) => {
      const needle = normalizeCounterpartyName(name);
      return needle.length >= 3 && text.includes(needle);
    }),
  );
}

/**
 * Taxable base and tax of one bank payment: the paid amount without any
 * supplier VAT it contains, converted to the company currency, times the
 * standard rate. Refunds (negative payments) give a negative base.
 */
export function bankReverseChargeAmounts(input: {
  paid: number;
  supplierTaxRate: number;
  exchangeRate: number;
  rate: number;
}): { base: number; tax: number } {
  const net = input.paid / (1 + input.supplierTaxRate);
  const base = roundToTwoDecimals(net * input.exchangeRate);
  return { base, tax: roundToTwoDecimals(base * input.rate) };
}

/**
 * Reverse-charge tax on costs paid straight from the bank: every bank line
 * of a vendor flagged for reverse charge (seat country outside the company
 * country), matched by the vendor's bank counterparty names and booked to an
 * expense or prepaid account by a posted, unreversed bank booking. Lines
 * settled against a supplier bill are left to the bill. An evidence-only
 * attachment keeps bank-derived tax unless the supplier VAT on that bill
 * was confirmed. The tax arises in the month of payment (prepayment rule),
 * at the profile's standard rate.
 */
export async function loadBankReverseCharge(input: {
  companyId: string;
  companyCountry: string;
  companyCurrency: string;
  profile: CountryProfile;
  /** The company deducts the tax as input VAT (not a small business). */
  deductible: boolean;
  smallBusiness: boolean;
  start: Date;
  end: Date;
}): Promise<{ rows: VatReportRow[]; lines: BankReverseChargeLine[] }> {
  const rules = input.profile.reverseChargePurchases;
  if (
    !rules.foreignServices ||
    (input.smallBusiness && !rules.smallBusinessOwes)
  ) {
    return { rows: [], lines: [] };
  }
  const home = input.companyCountry.trim().toUpperCase();
  const vendorRows = await db
    .select({
      id: contactPartners.id,
      name: contactPartners.name,
      country: contactPartners.country,
      names: contactPartners.bankCounterpartyNames,
      supplierTaxRate: taxRates.rate,
    })
    .from(contactPartners)
    .leftJoin(
      taxRates,
      and(
        eq(taxRates.id, contactPartners.defaultTaxRateId),
        eq(taxRates.companyId, input.companyId),
      ),
    )
    .where(
      and(
        eq(contactPartners.companyId, input.companyId),
        eq(contactPartners.isVendor, true),
        eq(contactPartners.reverseChargeServices, true),
      ),
    );
  const vendors: ReverseChargeVendor[] = vendorRows.flatMap((vendor) => {
    const country = vendor.country?.trim().toUpperCase() ?? "";
    return /^[A-Z]{2}$/u.test(country) && country !== home
      ? [
          {
            id: vendor.id,
            name: vendor.name,
            country,
            names: vendor.names,
            supplierTaxRate: vendor.supplierTaxRate ?? 0,
          },
        ]
      : [];
  });
  if (vendors.length === 0) {
    return { rows: [], lines: [] };
  }

  const from = input.start.toISOString().slice(0, 10);
  const until = input.end.toISOString().slice(0, 10);
  // An invoice can show VAT even when reverse charge still applies. Require
  // explicit review on the evidence bill before suppressing the supplier default.
  const confirmedSupplierVat = db
    .select({ id: paymentBills.id })
    .from(paymentBills)
    .where(
      and(
        eq(paymentBills.companyId, input.companyId),
        eq(paymentBills.status, BillStatus.PAID),
        isNull(paymentBills.journalEntryId),
        gt(paymentBills.taxAmount, 0),
        sql`${paymentBills.metadata}->'settledByExistingBooking'->'vatReviews'->-1->'useSupplierVat' = 'true'::jsonb`,
        isNull(sql`${paymentBills.metadata}->>'reverseCharge'`),
        sql`${paymentBills.metadata}->'settledByExistingBooking'->>'bankStatementLineId' = ${bankStatementLines.id}::text`,
        sql`${paymentBills.metadata}->'settledByExistingBooking'->'journalEntryIds' ? ${bankStatementLineSplits.createdJournalEntryId}::text`,
      ),
    );
  const booked = await db
    .select({
      bankLineId: bankStatementLines.id,
      bookedDate: bankStatementLines.bookedDate,
      counterparty: bankStatementLines.counterparty,
      description: bankStatementLines.description,
      currency: bankStatementLines.currency,
      amount: bankStatementLineSplits.amount,
    })
    .from(bankStatementLineSplits)
    .innerJoin(
      bankStatementLines,
      eq(bankStatementLines.id, bankStatementLineSplits.bankStatementLineId),
    )
    .innerJoin(
      accountNodes,
      and(
        eq(accountNodes.id, bankStatementLineSplits.accountId),
        eq(accountNodes.companyId, input.companyId),
      ),
    )
    .innerJoin(
      journalEntries,
      and(
        eq(journalEntries.id, bankStatementLineSplits.createdJournalEntryId),
        eq(journalEntries.companyId, input.companyId),
      ),
    )
    .where(
      and(
        eq(bankStatementLineSplits.companyId, input.companyId),
        eq(bankStatementLines.companyId, input.companyId),
        eq(bankStatementLineSplits.targetType, "account"),
        isNull(bankStatementLines.supplierBillId),
        notExists(confirmedSupplierVat),
        or(
          eq(accountNodes.type, AccountType.EXPENSE),
          eq(accountNodes.subtype, AccountSubtype.PREPAID),
        ),
        eq(journalEntries.status, JournalEntryStatus.POSTED),
        isNull(journalEntries.reversedById),
        isNull(journalEntries.reversalOfId),
        gte(bankStatementLines.bookedDate, from),
        lt(bankStatementLines.bookedDate, until),
      ),
    )
    .orderBy(bankStatementLines.bookedDate, bankStatementLines.id);

  const lines: BankReverseChargeLine[] = [];
  const rateCache = new Map<string, number | null>();
  for (const row of booked) {
    if (!row.counterparty && !row.description) {
      continue;
    }
    const counterparty = row.counterparty ?? "";
    const matches = matchReverseChargeVendors(
      vendors,
      counterparty,
      row.description,
    );
    if (matches.length === 0) {
      continue;
    }
    const vendor = matches.length === 1 ? matches[0] : undefined;
    const paid = -Number(row.amount);
    const day = new Date(`${row.bookedDate}T00:00:00.000Z`);
    const standard =
      vatRatesOn(input.profile, day).find((rate) => rate.kind === "standard")
        ?.rate ?? 0;
    const currency = row.currency.trim().toUpperCase();
    const key = `${currency}:${
      rules.fxRate === "monthlyAverage"
        ? row.bookedDate.slice(0, 7)
        : row.bookedDate
    }`;
    if (!rateCache.has(key)) {
      const resolved =
        rules.fxRate === "monthlyAverage"
          ? await lookupMonthlyAverageRate(
              db,
              currency,
              input.companyCurrency,
              row.bookedDate.slice(0, 7),
            )
          : await lookupExchangeRate(
              db,
              currency,
              input.companyCurrency,
              row.bookedDate,
              input.companyId,
            );
      rateCache.set(key, resolved?.rate ?? null);
    }
    const exchangeRate = rateCache.get(key) ?? null;
    const amounts =
      vendor && exchangeRate !== null && standard > 0
        ? bankReverseChargeAmounts({
            paid,
            supplierTaxRate: vendor.supplierTaxRate,
            exchangeRate,
            rate: standard,
          })
        : { base: 0, tax: 0 };
    lines.push({
      bankLineId: row.bankLineId,
      bookedDate: row.bookedDate,
      counterparty,
      vendorId: vendor?.id ?? null,
      vendorName: vendor?.name ?? null,
      scope:
        vendor && exchangeRate !== null && standard > 0
          ? isEuCountry(vendor.country)
            ? "eu"
            : "thirdCountry"
          : null,
      currency,
      paid,
      supplierTaxRate: vendor?.supplierTaxRate ?? 0,
      exchangeRate,
      base: amounts.base,
      rate: standard,
      tax: amounts.tax,
    });
  }

  const rows: VatReportRow[] = lines.map((line) => ({
    direction: "reverseCharge",
    reverseChargeScope: line.scope,
    reverseChargeDeductible: input.deductible,
    rate: line.rate,
    taxableAmount: line.base,
    taxAmount: line.tax,
  }));
  return { rows, lines };
}
