/**
 * Sales in foreign currencies, converted for the VAT return. Countries that
 * publish monthly average rates (§ 16 Abs. 6 UStG) convert each month with
 * its average, so the sales are read month by month.
 */

import "server-only";

import { and, eq, gte, inArray, lt, ne, sql } from "drizzle-orm";
import {
  type Currencies,
  CurrenciesArr,
} from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";

import { lookupMonthlyAverageRate } from "@/chart-of-accounts/exchange-rates/ecb";
import { roundToTwoDecimals } from "@/finance/money";
import { paymentInvoices } from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";

import type { CountryProfile } from "../compliance/profiles";
import type { TaxReportResponseOutput } from "../report/definition";
import { TaxReportDirection } from "../report/enum";
import type { VatReportRow } from "./sk-dph";

interface ForeignCurrencySales {
  rows: VatReportRow[];
  currencies: string[];
  /** "USD:2026-11" to the company currency. */
  toCompanyCurrency: Map<string, number>;
  /** Months of a currency without any published rate. */
  missingRates: number;
}

const DAY = 86_400_000;

/** Null when a month could not be read. */
export async function loadForeignCurrencySales(input: {
  company: { id: string; currency: string };
  profile: CountryProfile;
  start: Date;
  end: Date;
  report: (
    currency: Currencies,
    from: Date,
    to: Date,
  ) => Promise<TaxReportResponseOutput["rows"] | null>;
}): Promise<ForeignCurrencySales | null> {
  const result: ForeignCurrencySales = {
    rows: [],
    currencies: [],
    toCompanyCurrency: new Map(),
    missingRates: 0,
  };
  if (input.profile.reverseChargePurchases.fxRate !== "monthlyAverage") {
    return result;
  }
  const month = sql<string>`to_char(${paymentInvoices.invoiceDate}, 'YYYY-MM')`;
  const used = await db
    .selectDistinct({ currency: paymentInvoices.currency, month })
    .from(paymentInvoices)
    .where(
      and(
        eq(paymentInvoices.companyId, input.company.id),
        ne(sql`${paymentInvoices.currency}`, input.company.currency),
        inArray(paymentInvoices.status, [
          InvoiceStatus.OPEN,
          InvoiceStatus.PAID,
          InvoiceStatus.UNCOLLECTIBLE,
        ]),
        gte(
          paymentInvoices.invoiceDate,
          input.start.toISOString().slice(0, 10),
        ),
        lt(paymentInvoices.invoiceDate, input.end.toISOString().slice(0, 10)),
      ),
    );
  result.currencies = [...new Set(used.map((row) => row.currency))];
  for (const { currency, month: key } of used) {
    const rate = await lookupMonthlyAverageRate(
      db,
      currency,
      input.company.currency,
      key,
    );
    const known = CurrenciesArr.find((code) => code === currency);
    if (!rate || !known) {
      result.missingRates += 1;
      continue;
    }
    result.toCompanyCurrency.set(`${currency}:${key}`, rate.rate);
    const from = new Date(`${key}-01T00:00:00.000Z`);
    const to = new Date(
      Date.UTC(from.getUTCFullYear(), from.getUTCMonth() + 1, 1) - DAY,
    );
    const rows = await input.report(known, from, to);
    if (!rows) {
      return null;
    }
    for (const row of rows) {
      const direction =
        row.direction === TaxReportDirection.SALES
          ? "sales"
          : row.direction === TaxReportDirection.CREDIT_NOTES
            ? "creditNotes"
            : null;
      if (direction) {
        result.rows.push({
          direction,
          rate: row.rate,
          taxableAmount: roundToTwoDecimals(row.taxableAmount * rate.rate),
          taxAmount: roundToTwoDecimals(row.taxAmount * rate.rate),
        });
      }
    }
  }
  return result;
}

/** One row per kind and rate for sales; the others stay as they are. */
export function mergeSalesRows(rows: readonly VatReportRow[]): VatReportRow[] {
  const merged = new Map<string, VatReportRow>();
  const others: VatReportRow[] = [];
  for (const row of rows) {
    if (row.direction !== "sales" && row.direction !== "creditNotes") {
      others.push(row);
      continue;
    }
    const key = `${row.direction}:${String(row.rate)}`;
    const sum = merged.get(key);
    merged.set(key, {
      ...row,
      taxableAmount: roundToTwoDecimals(
        (sum?.taxableAmount ?? 0) + row.taxableAmount,
      ),
      taxAmount: roundToTwoDecimals((sum?.taxAmount ?? 0) + row.taxAmount),
    });
  }
  return [
    ...[...merged.values()].filter(
      (row) => row.taxableAmount !== 0 || row.taxAmount !== 0,
    ),
    ...others,
  ];
}
