/**
 * Pure helpers for payments in a currency other than the document's
 * (client and server). Rate convention everywhere in this module:
 * 1 payment currency = rate document currency.
 */

export interface StoredRateRow {
  baseCurrency: string;
  quoteCurrency: string;
  rate: number;
  rateDate: string;
  source: string;
}

/** Round an exchange rate to the ledger's 8 decimals. */
export function roundPaymentRate(rate: number): number {
  return Math.round(rate * 100_000_000) / 100_000_000;
}

/**
 * Document amount (2 decimals) a payment settles at `rate`, or null when the
 * inputs cannot produce a positive cent amount.
 */
export function convertPaymentToDocument(
  paymentAmount: number,
  rate: number,
): number | null {
  if (!(paymentAmount > 0) || !(rate > 0)) {
    return null;
  }
  const cents = Math.round(paymentAmount * rate * 100);
  return Number.isSafeInteger(cents) && cents > 0 ? cents / 100 : null;
}

function latestPair(
  rows: readonly StoredRateRow[],
  base: string,
  quote: string,
  day: string,
): { rate: number; rateDate: string } | null {
  let best: StoredRateRow | undefined;
  for (const row of rows) {
    if (
      row.baseCurrency.toUpperCase() !== base ||
      row.quoteCurrency.toUpperCase() !== quote ||
      row.rateDate > day ||
      !(row.rate > 0)
    ) {
      continue;
    }
    if (
      !best ||
      row.rateDate > best.rateDate ||
      (row.rateDate === best.rateDate && row.source === "MANUAL")
    ) {
      best = row;
    }
  }
  return best ? { rate: best.rate, rateDate: best.rateDate } : null;
}

function directOrInverse(
  rows: readonly StoredRateRow[],
  from: string,
  to: string,
  day: string,
): number | null {
  const direct = latestPair(rows, from, to, day);
  const inverse = latestPair(rows, to, from, day);
  if (direct && (!inverse || direct.rateDate >= inverse.rateDate)) {
    return direct.rate;
  }
  return inverse ? 1 / inverse.rate : null;
}

/**
 * Same resolution order as the ledger lookup (direct, inverse, cross via
 * EUR) over rows already loaded, used to prefill the rate in the forms.
 */
export function resolveRateFromRows(
  rows: readonly StoredRateRow[],
  fromCurrency: string,
  toCurrency: string,
  day: string,
): number | null {
  const from = fromCurrency.trim().toUpperCase();
  const to = toCurrency.trim().toUpperCase();
  if (from === to) {
    return 1;
  }
  const pair = directOrInverse(rows, from, to, day);
  if (pair !== null) {
    return roundPaymentRate(pair);
  }
  if (from !== "EUR" && to !== "EUR") {
    const fromEur = directOrInverse(rows, from, "EUR", day);
    const eurTo = directOrInverse(rows, "EUR", to, day);
    if (fromEur !== null && eurTo !== null) {
      return roundPaymentRate(fromEur * eurTo);
    }
  }
  return null;
}
