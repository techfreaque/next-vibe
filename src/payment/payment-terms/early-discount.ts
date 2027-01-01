/**
 * Early-payment discount (Skonto) of one document: how much may be kept back,
 * until when, and what a payment does with it. The one rule for the plan, the
 * payment run, a payment by hand and a bank line. Pure: no database, no locale.
 */

import { computeSchedule, type PaymentTermLineInput } from "./schedule";

export interface EarlyDiscount {
  cents: number;
  /** Last day of the terms, ISO date. */
  until: string;
}

export const DISCOUNT_MISS_REASONS = ["late", "short"] as const;
export type DiscountMissReason = (typeof DISCOUNT_MISS_REASONS)[number];

/** What is left open after a payment: closed as discount, or still owed and why. */
export type DiscountOutcome =
  | { kind: "none" }
  | { kind: "taken"; cents: number }
  | { kind: "missed"; reason: DiscountMissReason; until: string };

function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * The last day a payment still counts as in time. Banks move no money on a
 * weekend, and a deadline that ends there runs to Monday (DE § 193 BGB,
 * AT § 903 ABGB, SK § 122 (3) OZ).
 */
export function lastDiscountDay(until: string): string {
  const day = new Date(`${until}T00:00:00Z`);
  const weekday = day.getUTCDay();
  const shift = weekday === 6 ? 2 : weekday === 0 ? 1 : 0;
  day.setUTCDate(day.getUTCDate() + shift);
  return isoDay(day);
}

/** A payment on this day is too late for the discount. */
export function isDiscountOver(until: string, paidOn: string): boolean {
  return paidOn > lastDiscountDay(until);
}

/**
 * The discount the terms give on a document. Only for terms with one
 * instalment and while no money was paid: a part payment already broke the
 * condition. A credit note lowers the amount the discount is taken from.
 */
export function earlyDiscount(bill: {
  termLines: readonly PaymentTermLineInput[] | null;
  date: Date;
  totalCents: number;
  /** Settled by credit notes, not by money. */
  creditedCents: number;
  openCents: number;
}): EarlyDiscount | null {
  const owedCents = bill.totalCents - bill.creditedCents;
  if (
    bill.termLines?.length !== 1 ||
    owedCents <= 0 ||
    bill.openCents !== owedCents
  ) {
    return null;
  }
  const [instalment] = computeSchedule(
    { lines: bill.termLines },
    bill.date,
    owedCents / 100,
  );
  return instalment?.discountUntil && instalment.discountAmount
    ? {
        cents: Math.round(instalment.discountAmount * 100),
        until: isoDay(instalment.discountUntil),
      }
    : null;
}

/** Closes what a payment leaves open, if the discount covers it and it is in time. */
export function applyEarlyDiscount(
  discount: EarlyDiscount | null,
  payment: { openCents: number; paidCents: number; paidOn: string },
): DiscountOutcome {
  const leftCents = payment.openCents - payment.paidCents;
  if (!discount || leftCents <= 0) {
    return { kind: "none" };
  }
  const { until } = discount;
  if (isDiscountOver(until, payment.paidOn)) {
    return { kind: "missed", reason: "late", until };
  }
  return leftCents <= discount.cents
    ? { kind: "taken", cents: leftCents }
    : { kind: "missed", reason: "short", until };
}

/** The discount a planned payment keeps back; null when it takes none. */
export function agreedDiscount(
  discount: EarlyDiscount | null,
  payment: { openCents: number; paidCents: number; paidOn: string },
): EarlyDiscount | null {
  const outcome = applyEarlyDiscount(discount, payment);
  return discount && outcome.kind === "taken"
    ? { cents: outcome.cents, until: discount.until }
    : null;
}
