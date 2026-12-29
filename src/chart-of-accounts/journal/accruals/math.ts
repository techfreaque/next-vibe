/**
 * Client-safe deterministic math helpers for accrual/deferral/recurring schedules.
 * Guarantees exact integer-cent splitting with any rounding remainder placed on
 * the final installment so the sum of installments always equals totalAmount.
 */

import { type AccrualInstallmentStatus, YEAR_MONTH_REGEX } from "./enum";

export interface PlannedInstallment {
  installmentIndex: number;
  periodMonth: string;
  postingDate: string;
  amountCents: number;
  amount: string;
}

/**
 * Convert a positive decimal monetary amount (up to 2 decimal places) to exact integer cents.
 * Returns null if the value is invalid, non-positive, or has sub-cent precision.
 */
export function parseAmountToCents(amount: number): number | null {
  if (!Number.isFinite(amount) || amount <= 0) {
    return null;
  }
  const cents = Math.round(amount * 100);
  if (
    !Number.isSafeInteger(cents) ||
    cents <= 0 ||
    Math.abs(cents / 100 - amount) > 1e-9
  ) {
    return null;
  }
  return cents;
}

/** Format non-negative integer cents as a fixed 2-decimal numeric string (e.g. "33.34"). */
export function formatCents(cents: number): string {
  const whole = Math.floor(cents / 100);
  const frac = Math.abs(cents % 100)
    .toString()
    .padStart(2, "0");
  return `${whole}.${frac}`;
}

/**
 * Deterministically split totalCents across `count` monthly installments.
 * Places any integer remainder on the final period so sum(installments) === totalCents.
 * Returns null if count is out of 1..120 or totalCents < count (would produce 0-cent lines).
 */
export function splitAmountIntoInstallments(
  totalCents: number,
  count: number,
): number[] | null {
  if (
    !Number.isSafeInteger(totalCents) ||
    !Number.isSafeInteger(count) ||
    count < 1 ||
    count > 120 ||
    totalCents < count
  ) {
    return null;
  }
  const base = Math.floor(totalCents / count);
  const remainder = totalCents - base * count;
  const result: number[] = [];
  for (let i = 0; i < count; i += 1) {
    result.push(i === count - 1 ? base + remainder : base);
  }
  return result;
}

/** Add `offset` months to a YYYY-MM string. Returns null if startMonth is invalid. */
export function addMonths(startMonth: string, offset: number): string | null {
  if (!YEAR_MONTH_REGEX.test(startMonth) || !Number.isSafeInteger(offset)) {
    return null;
  }
  const year = Number(startMonth.slice(0, 4));
  const month = Number(startMonth.slice(5, 7));
  const total = year * 12 + (month - 1) + offset;
  if (total < 0) {
    return null;
  }
  const nextYear = Math.floor(total / 12);
  const nextMonth = (total % 12) + 1;
  return `${String(nextYear).padStart(4, "0")}-${String(nextMonth).padStart(2, "0")}`;
}

/** Return the last calendar day (YYYY-MM-DD) of a YYYY-MM month in UTC. */
export function endOfMonthDate(periodMonth: string): string | null {
  if (!YEAR_MONTH_REGEX.test(periodMonth)) {
    return null;
  }
  const year = Number(periodMonth.slice(0, 4));
  const month = Number(periodMonth.slice(5, 7));
  const lastDay = new Date(Date.UTC(year, month, 0));
  if (!Number.isFinite(lastDay.getTime())) {
    return null;
  }
  return lastDay.toISOString().slice(0, 10);
}

/** Format a Date as YYYY-MM in UTC. */
export function currentYearMonth(date: Date = new Date()): string {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + 1;
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}`;
}

/** Build the complete deterministic monthly installment plan for a schedule. */
export function buildInstallmentPlan(params: {
  totalAmount: number;
  startMonth: string;
  installmentCount: number;
}): PlannedInstallment[] | null {
  const totalCents = parseAmountToCents(params.totalAmount);
  if (totalCents === null) {
    return null;
  }
  const split = splitAmountIntoInstallments(
    totalCents,
    params.installmentCount,
  );
  if (!split) {
    return null;
  }
  const plan: PlannedInstallment[] = [];
  for (let i = 0; i < split.length; i += 1) {
    const cents = split[i];
    const periodMonth = addMonths(params.startMonth, i);
    if (cents === undefined || !periodMonth) {
      return null;
    }
    const postingDate = endOfMonthDate(periodMonth);
    if (!postingDate) {
      return null;
    }
    plan.push({
      installmentIndex: i + 1,
      periodMonth,
      postingDate,
      amountCents: cents,
      amount: formatCents(cents),
    });
  }
  return plan;
}

/** How far a schedule is booked. A skipped month counts for neither side. */
export function scheduleProgress(
  installments: readonly { status: AccrualInstallmentStatus; amount: string }[],
): {
  postedCount: number;
  pendingCount: number;
  postedAmount: string;
  remainingAmount: string;
} {
  const cents = (rows: typeof installments): string =>
    formatCents(
      rows.reduce((sum, row) => sum + Math.round(Number(row.amount) * 100), 0),
    );
  const posted = installments.filter((row) => row.status === "POSTED");
  const pending = installments.filter(
    (row) => row.status === "PENDING" || row.status === "FAILED",
  );
  return {
    postedCount: posted.length,
    pendingCount: pending.length,
    postedAmount: cents(posted),
    remainingAmount: cents(pending),
  };
}
