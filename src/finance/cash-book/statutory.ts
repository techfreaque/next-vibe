import "server-only";

import { and, eq, sql } from "drizzle-orm";

import { exchangeRates } from "@/chart-of-accounts/db";
import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";
import { getCountryProfile } from "@/tax/compliance/profiles";

import { cashDecimal, cashUnits } from "./model";

export const slovakCashRule = {
  id: "SK_394_2012_2026_COMPANY",
  from: "2026-01-01",
  through: "2026-12-31",
  currency: "EUR",
  limit: BigInt(50_000_000),
  source:
    "https://www.slov-lex.sk/ezbierky/pravne-predpisy/SK/ZZ/2012/394/20260101",
  guidance:
    "https://www.financnasprava.sk/sk/podnikatelia/dane/platby-v-hotovosti",
};

export async function resolveCashRestriction(
  tx: LedgerTransaction,
  company: { country: string | null; currency: string | null },
  day: string,
  currency: string,
  amount: string,
): Promise<{
  eurUnits: bigint;
  rateDate: string | null;
  quotePerEuro: string | null;
  journalFx?: {
    functionalAmount: number;
    functionalCurrency: string;
    exchangeRate: number;
  };
} | null> {
  const rule = slovakCashRule;
  if (
    getCountryProfile(company.country ?? undefined).country !== "SK" ||
    company.currency?.toUpperCase() !== rule.currency ||
    day < rule.from ||
    day > rule.through
  ) {
    return null;
  }
  const units = cashUnits(amount);
  if (currency === rule.currency) {
    return { eurUnits: units, rateDate: null, quotePerEuro: null };
  }

  // § 6 requires the official reference rate valid on the day before payment.
  // An older publication is not inferred to be applicable to a missing day.
  const rateDate = new Date(Date.parse(day) - 86_400_000)
    .toISOString()
    .slice(0, 10);
  const [rate] = await tx
    .select({ quote: sql<string>`${exchangeRates.rate}::text` })
    .from(exchangeRates)
    .where(
      and(
        eq(exchangeRates.baseCurrency, rule.currency),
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
  // Only for the supported SK/EUR ordinary payment, the payment and accounting
  // event coincide and Act 431/2002 § 24(2)(a) uses the same reference quote.
  // A profile with another book basis must resolve it independently of the cap.
  return {
    eurUnits,
    rateDate,
    quotePerEuro: rate.quote,
    journalFx: {
      functionalAmount: Number(cashDecimal(eurUnits)),
      functionalCurrency: rule.currency,
      exchangeRate,
    },
  };
}

export function passesCompanyCashLimit(
  declared: bigint,
  previous: bigint,
  amount: bigint,
  priorDeclared: string | null,
): boolean {
  return (
    declared <= slovakCashRule.limit &&
    previous + amount <= declared &&
    (priorDeclared === null || priorDeclared === cashDecimal(declared))
  );
}
