/**
 * Which periods follow a company's latest one. Client+server safe.
 */

import { accountingDay, nextAccountingDay } from "./journal-validation";

/** A booking may be dated this far ahead and still open its period. */
const LEAD_DAYS = 60;

/** Books whose latest period ended longer ago than this are left alone. */
const DORMANT_DAYS = 400;

export interface PeriodSpan {
  name: string;
  startDate: Date;
  endDate: Date;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** Whole calendar months the period spans, counting a started month. */
function monthsOf({ startDate, endDate }: PeriodSpan): number {
  return (
    (endDate.getUTCFullYear() - startDate.getUTCFullYear()) * 12 +
    endDate.getUTCMonth() -
    startDate.getUTCMonth() +
    1
  );
}

/** "GJ 2026" becomes "GJ 2027", "2026/27" becomes "2027/28". */
function shiftYears(name: string, years: number): string {
  return name
    .replaceAll(/(?<=\b20\d{2}[/-])\d{2}\b/gu, (short) =>
      String((Number(short) + years) % 100).padStart(2, "0"),
    )
    .replaceAll(/\b20\d{2}\b/gu, (year) => String(Number(year) + years));
}

/**
 * The period that starts the day after `latest` ends. It is a year long, unless
 * the company keeps shorter periods: a single calendar month (what setting up a
 * company opens), or two in a row of the same length.
 */
function successorPeriod(
  latest: PeriodSpan,
  previous: PeriodSpan | undefined,
): PeriodSpan {
  const length = monthsOf(latest);
  const months =
    (length === 1 && latest.startDate.getUTCDate() === 1) ||
    (previous && monthsOf(previous) === length)
      ? length
      : 12;
  const startDate = nextAccountingDay(latest.endDate);
  const endDate = new Date(
    Date.UTC(
      startDate.getUTCFullYear(),
      startDate.getUTCMonth() + months,
      startDate.getUTCDate() - 1,
    ),
  );
  const from = startDate.toISOString().slice(0, 10);
  const range = `${from} - ${endDate.toISOString().slice(0, 10)}`;
  const shifted = shiftYears(
    latest.name,
    startDate.getUTCFullYear() - latest.startDate.getUTCFullYear(),
  );
  // A name without a year would repeat: then the dates name the period.
  const yearName = shifted === latest.name ? range : shifted;
  const name =
    months === 12 ? yearName : months === 1 ? from.slice(0, 7) : range;
  return { name, startDate, endDate };
}

/**
 * The periods to open so that `date` is covered. Only ever after the latest
 * period, so a closed year or a gap inside the books stays as it is.
 */
export function periodsToOpen(
  latest: PeriodSpan,
  previous: PeriodSpan | undefined,
  date: Date,
  now: Date,
): PeriodSpan[] {
  const day = accountingDay(date).getTime();
  if (
    day <= accountingDay(latest.endDate).getTime() ||
    day > now.getTime() + LEAD_DAYS * DAY_MS ||
    latest.endDate.getTime() < now.getTime() - DORMANT_DAYS * DAY_MS
  ) {
    return [];
  }
  const opened: PeriodSpan[] = [];
  let last = latest;
  let before = previous;
  while (accountingDay(last.endDate).getTime() < day) {
    const next = successorPeriod(last, before);
    opened.push(next);
    before = last;
    last = next;
  }
  return opened;
}
