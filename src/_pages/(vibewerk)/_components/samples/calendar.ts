/**
 * The days of the sample data. They follow the calendar of whoever looks, so
 * that an open invoice never lies in the future and a term never in the past.
 */

import { easterSunday } from "@/hr/shared/country-rules";

const DAY_MS = 24 * 60 * 60 * 1000;
const SUNDAY = 0;
const SATURDAY = 6;

/** Off where the sample company sits in most countries of the site. */
const HOLIDAYS = ["01-01", "01-06", "05-01", "11-01", "12-25", "12-26"];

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

/** When schools are closed: wide enough for the countries of the site. */
const BREAKS = [
  ["01-01", "01-10"],
  ["02-01", "03-03"],
  ["06-20", "09-20"],
  ["10-08", "11-08"],
  ["12-18", "12-31"],
] as const;
/** The days around Easter and Whitsun, counted from Easter Sunday. */
const MOVING_BREAKS = [
  [-50, -42],
  [-14, 14],
  [38, 64],
] as const;

/** No apprentice goes to school in such a week. */
export function isSchoolBreak(from: string, to: string): boolean {
  const year = Number(from.slice(0, 4));
  const easter = easterSunday(year);
  return [
    ...BREAKS.map(([start, end]) => [
      `${String(year)}-${start}`,
      `${String(year)}-${end}`,
    ]),
    ...MOVING_BREAKS.map(([start, end]) => [
      iso(easter + start * DAY_MS),
      iso(easter + end * DAY_MS),
    ]),
  ].some(([start = "", end = ""]) => from <= end && to >= start);
}
