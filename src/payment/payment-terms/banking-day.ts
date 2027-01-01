/**
 * The days banks move money. Euro transfers follow the TARGET calendar of the
 * ECB; for other currencies only the days every bank is closed are known.
 * Pure and client-safe.
 */

import { easterSunday } from "@/hr/shared/country-rules";

const DAY_MS = 86_400_000;

const shifted = (day: string, days: number): string =>
  new Date(Date.parse(`${day}T00:00:00Z`) + days * DAY_MS)
    .toISOString()
    .slice(0, 10);

export function isBankingDay(day: string, currency = "EUR"): boolean {
  const date = new Date(`${day}T00:00:00Z`);
  const weekday = date.getUTCDay();
  const monthDay = day.slice(5);
  if (
    weekday === 0 ||
    weekday === 6 ||
    monthDay === "01-01" ||
    monthDay === "12-25"
  ) {
    return false;
  }
  if (currency.toUpperCase() !== "EUR") {
    return true;
  }
  const afterEaster =
    (date.getTime() - easterSunday(date.getUTCFullYear())) / DAY_MS;
  return !(
    monthDay === "05-01" ||
    monthDay === "12-26" ||
    afterEaster === -2 ||
    afterEaster === 1
  );
}

/** The day itself, or the first one after it on which banks work. */
export function nextBankingDay(day: string, currency?: string): string {
  let next = day;
  while (!isBankingDay(next, currency)) {
    next = shifted(next, 1);
  }
  return next;
}

/** The day itself, or the last one before it on which banks work. */
export function previousBankingDay(day: string, currency?: string): string {
  let previous = day;
  while (!isBankingDay(previous, currency)) {
    previous = shifted(previous, -1);
  }
  return previous;
}
