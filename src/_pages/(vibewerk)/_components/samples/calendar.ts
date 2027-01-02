/**
 * The days of the sample data. They follow the calendar of whoever looks, so
 * that an open invoice never lies in the future and a term never in the past.
 */

const DAY_MS = 24 * 60 * 60 * 1000;
const SUNDAY = 0;
const SATURDAY = 6;

/** Off in every country of the site: New Year, Labour Day, Christmas. */
const HOLIDAYS = ["01-01", "05-01", "12-25", "12-26"];

function isDayOff(time: number): boolean {
  const weekday = new Date(time).getUTCDay();
  return (
    weekday === SATURDAY ||
    weekday === SUNDAY ||
    HOLIDAYS.includes(iso(time).slice(5))
  );
}

function iso(time: number): string {
  return new Date(time).toISOString().slice(0, 10);
}

export interface SampleCalendar {
  /** Whatever day it is, a day off too. */
  today: string;
  /** A working day so many days from today. Weekends and holidays move away from today. */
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
    today: iso(start),
    day: (offset) => {
      let time = start + offset * DAY_MS;
      while (isDayOff(time)) {
        time += offset > 0 ? DAY_MS : -DAY_MS;
      }
      return iso(time);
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
