/** When a recurring invoice falls due and what it comes to. Dates are YYYY-MM-DD. */

import type { RecurringFrequency } from "../enum";

const MONTHS: Record<RecurringFrequency, number> = {
  MONTHLY: 1,
  QUARTERLY: 3,
  YEARLY: 12,
};

export function billingDay(isoDate: string): number {
  return Number(isoDate.slice(8, 10));
}

/**
 * The date after `isoDate`. A short month takes its last day, and
 * `anchorDay` brings the 31st back in the month after it.
 */
export function advanceRecurringDate(
  isoDate: string,
  frequency: RecurringFrequency,
  anchorDay: number | null = null,
): string {
  const [year, month] = isoDate.split("-").map(Number);
  const months = year * 12 + (month - 1) + MONTHS[frequency];
  const targetYear = Math.floor(months / 12);
  const targetMonth = (months % 12) + 1;
  const lastDay = new Date(Date.UTC(targetYear, targetMonth, 0)).getUTCDate();
  const day = Math.min(anchorDay ?? billingDay(isoDate), lastDay);
  return [
    String(targetYear).padStart(4, "0"),
    String(targetMonth).padStart(2, "0"),
    String(day).padStart(2, "0"),
  ].join("-");
}

/** The first date that is not over: what was missed during a pause is skipped. */
export function upcomingRecurringDate(
  schedule: {
    nextRunDate: string;
    frequency: RecurringFrequency;
    anchorDay: number | null;
  },
  today: string,
): string {
  let date = schedule.nextRunDate;
  while (date < today) {
    date = advanceRecurringDate(date, schedule.frequency, schedule.anchorDay);
  }
  return date;
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

/** What one invoice comes to in cents, VAT included. */
export function recurringTotalCents(
  lines: readonly { quantity: number; unitPrice: number; taxRate: number }[],
): number {
  return lines.reduce((total, line) => {
    const net = Math.round(line.quantity * line.unitPrice * 100);
    return total + net + Math.round(net * line.taxRate);
  }, 0);
}
