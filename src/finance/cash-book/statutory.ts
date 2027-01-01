import "server-only";

import { and, eq, sql } from "drizzle-orm";

import { exchangeRates } from "@/chart-of-accounts/db";
import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";
import { cashLimitOn, getCountryProfile } from "@/tax/compliance/profiles";

import { cashDecimal, cashUnits } from "./model";

const LIMIT_CURRENCY = "EUR";

/** What one cash movement means for the law and for the books. */
export interface CashRestriction {
  /** The limit it was checked against; null where the country has none. */
  limit: { id: string; units: bigint; eurUnits: bigint } | null;
  rateDate: string | null;
  quotePerEuro: string | null;
  journalFx?: {
    functionalAmount: number;
    functionalCurrency: string;
    exchangeRate: number;
  };
}

/** Null when a needed exchange rate is missing: then nothing can be booked. */
export async function resolveCashRestriction(
  tx: LedgerTransaction,
  company: { country: string | null; currency: string | null },
  day: string,
  currency: string,
  amount: string,
): Promise<CashRestriction | null> {
  const rule = cashLimitOn(getCountryProfile(company.country).cashLimits, day);
  const books = company.currency?.toUpperCase();
  const units = cashUnits(amount);
  const limited = (eurUnits: bigint): CashRestriction["limit"] =>
    rule
      ? {
          id: rule.id,
          units: BigInt(rule.amountEur) * BigInt(10_000),
          eurUnits,
        }
      : null;
  if (currency === LIMIT_CURRENCY && books === LIMIT_CURRENCY) {
    return { limit: limited(units), rateDate: null, quotePerEuro: null };
  }
  if (!rule && currency === books) {
    return { limit: null, rateDate: null, quotePerEuro: null };
  }
  // Books in another currency would need its own rate for the journal.
  if (books !== LIMIT_CURRENCY) {
    return null;
  }

  // The official reference rate valid on the day before payment (SK § 6).
  // An older publication is not inferred to be applicable to a missing day.
  const rateDate = new Date(Date.parse(day) - 86_400_000)
    .toISOString()
    .slice(0, 10);
  const [rate] = await tx
    .select({ quote: sql<string>`${exchangeRates.rate}::text` })
    .from(exchangeRates)
    .where(
      and(
        eq(exchangeRates.baseCurrency, LIMIT_CURRENCY),
        eq(exchangeRates.quoteCurrency, currency),
        eq(exchangeRates.rateDate, rateDate),
        eq(exchangeRates.source, "ECB"),
      ),
    );
  if (!rate || !/^\d+\.\d{8}$/u.test(rate.quote)) {
    return null;
  }
  const quote = BigInt(rate.quote.replace(".", ""));
  if (quote <= BigInt(0)) {
    return null;
  }
  const rateScale = BigInt(100_000_000);
  // Round up at four places so an amount above the cap cannot round down to it.
  const eurUnits = (units * rateScale + quote - BigInt(1)) / quote;
  // The journal stores EUR per unit at eight places. Convert the original
  // quote directly so rounding the reciprocal cannot change the booked value.
  const reciprocal = (rateScale * rateScale + quote / BigInt(2)) / quote;
  const exchangeRate = Number(reciprocal) / Number(rateScale);
  if (
    reciprocal <= BigInt(0) ||
    reciprocal > BigInt(Number.MAX_SAFE_INTEGER) ||
    BigInt(exchangeRate.toFixed(8).replace(".", "")) !== reciprocal
  ) {
    return null;
  }
  // Payment and accounting event are the same day, so the books use this quote.
  return {
    limit: limited(eurUnits),
    rateDate,
    quotePerEuro: rate.quote,
    journalFx: {
      functionalAmount: Number(cashDecimal(eurUnits)),
      functionalCurrency: LIMIT_CURRENCY,
      exchangeRate,
    },
  };
}

export function passesCompanyCashLimit(
  limit: NonNullable<CashRestriction["limit"]>,
  declared: bigint,
  previous: bigint,
  priorDeclared: string | null,
): boolean {
  return (
    declared <= limit.units &&
    previous + limit.eurUnits <= declared &&
    (priorDeclared === null || priorDeclared === cashDecimal(declared))
  );
}
