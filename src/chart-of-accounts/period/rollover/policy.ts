/**
 * Which period follows a company's latest one. Client+server safe.
 */

/** A successor is open this many days before it is needed. */
export const ROLLOVER_LEAD_DAYS = 60;

/** Books whose latest period ended longer ago than this are left alone. */
export const ROLLOVER_DORMANT_DAYS = 400;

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

function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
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
 * The period that starts the day after `latest` ends. It is a year long,
 * unless the company keeps shorter periods: two in a row of the same length.
 */
export function successorPeriod(
  latest: PeriodSpan,
  previous: PeriodSpan | undefined,
): PeriodSpan {
  const months =
    previous && monthsOf(previous) === monthsOf(latest) ? monthsOf(latest) : 12;
  const startDate = new Date(latest.endDate.getTime() + DAY_MS);
  startDate.setUTCHours(0, 0, 0, 0);
  const endDate = new Date(
    Date.UTC(
      startDate.getUTCFullYear(),
      startDate.getUTCMonth() + months,
      startDate.getUTCDate() - 1,
    ),
  );
  const shifted =
    months === 12
      ? shiftYears(
          latest.name,
          startDate.getUTCFullYear() - latest.startDate.getUTCFullYear(),
        )
      : latest.name;
  return {
    // A name without a year, or of a month, would repeat: use the dates.
    name:
      shifted === latest.name
        ? `${isoDay(startDate)} - ${isoDay(endDate)}`
        : shifted,
    startDate,
    endDate,
  };
}

/** Every period to open so that the books reach past the lead time. */
export function periodsToOpen(
  latest: PeriodSpan,
  previous: PeriodSpan | undefined,
  now: Date,
): PeriodSpan[] {
  const horizon = now.getTime() + ROLLOVER_LEAD_DAYS * DAY_MS;
  if (
    latest.endDate.getTime() <
    now.getTime() - ROLLOVER_DORMANT_DAYS * DAY_MS
  ) {
    return [];
  }
  const opened: PeriodSpan[] = [];
  let last = latest;
  let before = previous;
  while (last.endDate.getTime() < horizon) {
    const next = successorPeriod(last, before);
    opened.push(next);
    before = last;
    last = next;
  }
  return opened;
}
