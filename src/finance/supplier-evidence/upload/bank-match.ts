/**
 * Which bank payment settled a supplier invoice: same supplier (its bank
 * counterparty names), same amount (or the same amount after currency
 * conversion, within a tolerance) and a booking date near the invoice date.
 * Suggestions only; linking always uses the line or bill the user picks.
 */

import type { BankMatchKindValue } from "./enum";
import { BankMatchKind } from "./enum";

/**
 * Payments in another currency may differ by bank FX margins and fees. Card
 * and PayPal conversions land 3-5 % above the ECB reference rate, so 3 % left
 * real supplier payments without their invoice.
 */
export const FX_TOLERANCE = 0.05;
/** Prepayments land shortly before the invoice date. */
export const DAYS_BEFORE_INVOICE = 10;
/** Payment terms and card settlement delay land after it. */
export const DAYS_AFTER_INVOICE = 60;
export const MAX_BANK_MATCHES = 5;

export interface BankLineCandidate {
  id: string;
  bookedDate: string;
  amount: string;
  currency: string;
  nativeAmount: string | null;
  nativeCurrency: string | null;
  counterparty: string | null;
  description: string | null;
  /** A bill booked straight from this line that still waits for its invoice. */
  pendingBillId: string | null;
}

export interface InvoiceFacts {
  date: string;
  currency: string;
  /** Gross amount in currency units, e.g. 119.5. */
  gross: number;
  /** The original document explicitly confirms full payment. */
  paidReceipt?: boolean;
}

export interface BankMatch {
  lineId: string;
  billId: string | null;
  kind: typeof BankMatchKindValue;
  bookedDate: string;
  amount: string;
  currency: string;
  counterparty: string | null;
  description: string | null;
  dayDistance: number;
}

const cents = (value: number): number => Math.round(value * 100);

export function dayDistance(from: string, to: string): number {
  return Math.round(
    (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) /
      86_400_000,
  );
}

export function isEarlyBankMatch(days: number): boolean {
  return days < -DAYS_BEFORE_INVOICE;
}

export function shiftBankMatchDate(day: string, days: number): string {
  return new Date(Date.parse(`${day}T00:00:00Z`) + days * 86_400_000)
    .toISOString()
    .slice(0, 10);
}

export function matchesCounterparty(
  line: Pick<BankLineCandidate, "counterparty" | "description">,
  names: readonly string[],
): boolean {
  const text = `${line.counterparty ?? ""} ${line.description ?? ""}`
    .toLowerCase()
    .replaceAll(/\s+/g, " ");
  return names.some((name) => {
    const needle = name.trim().toLowerCase().replaceAll(/\s+/g, " ");
    return needle.length >= 2 && text.includes(needle);
  });
}

/**
 * How a bank line pays the invoice, or null if it does not. `rate` converts
 * one invoice currency unit into the line currency (null if unknown).
 */
export function classifyBankLine(
  line: BankLineCandidate,
  invoice: InvoiceFacts,
  rate: number | null,
): { kind: typeof BankMatchKindValue; dayDistance: number } | null {
  const days = dayDistance(invoice.date, line.bookedDate);
  if (
    (!invoice.paidReceipt && isEarlyBankMatch(days)) ||
    days > DAYS_AFTER_INVOICE
  ) {
    return null;
  }
  const paid = -Number(line.amount);
  if (!Number.isFinite(paid) || paid <= 0) {
    return null;
  }
  const native =
    line.nativeAmount !== null && line.nativeCurrency === invoice.currency
      ? -Number(line.nativeAmount)
      : null;
  const sameCurrency =
    line.currency === invoice.currency && cents(paid) === cents(invoice.gross);
  if (sameCurrency) {
    // A bill booked from the bank carries the bank amount, so it only takes
    // this invoice when currency and amount are identical.
    return {
      kind: line.pendingBillId ? BankMatchKind.BANK_DRAFT : BankMatchKind.EXACT,
      dayDistance: days,
    };
  }
  if (native !== null && cents(native) === cents(invoice.gross)) {
    return { kind: BankMatchKind.EXACT, dayDistance: days };
  }
  if (line.currency === invoice.currency || rate === null || rate <= 0) {
    return null;
  }
  const expected = invoice.gross * rate;
  return Math.abs(paid - expected) <= expected * FX_TOLERANCE
    ? { kind: BankMatchKind.FX, dayDistance: days }
    : null;
}

const kindOrder: Record<typeof BankMatchKindValue, number> = {
  [BankMatchKind.BANK_DRAFT]: 0,
  [BankMatchKind.EXACT]: 1,
  [BankMatchKind.FX]: 2,
};

export function rankBankMatches(
  lines: readonly BankLineCandidate[],
  invoice: InvoiceFacts,
  names: readonly string[],
  rates: ReadonlyMap<string, number>,
): BankMatch[] {
  return lines
    .filter((line) => matchesCounterparty(line, names))
    .flatMap((line) => {
      const match = classifyBankLine(
        line,
        invoice,
        rates.get(line.currency) ?? null,
      );
      return match
        ? [
            {
              lineId: line.id,
              billId:
                match.kind === BankMatchKind.BANK_DRAFT
                  ? line.pendingBillId
                  : null,
              kind: match.kind,
              bookedDate: line.bookedDate,
              amount: line.amount,
              currency: line.currency,
              counterparty: line.counterparty,
              description: line.description,
              dayDistance: match.dayDistance,
            },
          ]
        : [];
    })
    .toSorted(
      (left, right) =>
        kindOrder[left.kind] - kindOrder[right.kind] ||
        Math.abs(left.dayDistance) - Math.abs(right.dayDistance),
    );
}
