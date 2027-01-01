/**
 * The days of the sample data. They follow the calendar of whoever looks, so
 * that an open invoice never lies in the future and a term never in the past.
 */

const DAY_MS = 24 * 60 * 60 * 1000;
const SUNDAY = 0;
const SATURDAY = 6;

function iso(time: number): string {
  return new Date(time).toISOString().slice(0, 10);
}

export interface SampleCalendar {
  /** A working day so many days from today. Saturday and Sunday move away from today. */
  day: (offset: number) => string;
  /** The last day of a month: 0 is the running one. */
  monthEnd: (months: number) => string;
  /** A fixed day so many years back. */
  yearsAgo: (years: number, monthAndDay: string) => string;
  daysUntil: (day: string) => number;
}

export function sampleCalendar(today: Date = new Date()): SampleCalendar {
  const year = today.getUTCFullYear();
  const month = today.getUTCMonth();
  const start = Date.UTC(year, month, today.getUTCDate());
  return {
    day: (offset) => {
      const time = start + offset * DAY_MS;
      const weekday = new Date(time).getUTCDay();
      const ahead = offset > 0;
      const moved =
        weekday === SATURDAY
          ? ahead
            ? 2
            : -1
          : weekday === SUNDAY
            ? ahead
              ? 1
              : -2
            : 0;
      return iso(time + moved * DAY_MS);
    },
    monthEnd: (months) => iso(Date.UTC(year, month + months + 1, 0)),
    yearsAgo: (years, monthAndDay) => `${String(year - years)}-${monthAndDay}`,
    daysUntil: (day) => (Date.parse(day) - start) / DAY_MS,
  };
}

/** So many days after a day, weekends included: a payment term. */
export function daysAfter(day: string, days: number): string {
  return iso(Date.parse(day) + days * DAY_MS);
}
