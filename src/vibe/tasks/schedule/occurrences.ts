/**
 * When a rule runs. Days are counted in the rule's own time zone, so the clock
 * time stays the same over a change to or from daylight saving time. A time the
 * change skips (02:17 in spring) runs an hour later, one it repeats runs once.
 */

import { dayInTimeZone } from "../../core/utils/time-zone";
import {
  dayNumber,
  dayText,
  isIntervalUnit,
  REPEAT_NTHS,
  type RepeatRule,
  weekdayOf,
} from "./rule";

const DAY_MS = 86_400_000;
/** Long enough for February 29 every ten years. */
const HORIZON_DAYS = 41 * 366;

const offsetFormats = new Map<string, Intl.DateTimeFormat>();

function zoneOffset(at: number, timeZone: string): number {
  if (timeZone === "UTC") {
    return 0;
  }
  let format = offsetFormats.get(timeZone);
  if (!format) {
    format = new Intl.DateTimeFormat("en-US", {
      timeZone,
      calendar: "iso8601",
      numberingSystem: "latn",
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "2-digit",
      minute: "numeric",
      second: "numeric",
    });
    offsetFormats.set(timeZone, format);
  }
  const parts = new Map(
    format.formatToParts(at).map(({ type, value }) => [type, Number(value)]),
  );
  const read = (type: Intl.DateTimeFormatPartTypes): number =>
    parts.get(type) ?? 0;
  const wall = Date.UTC(
    read("year"),
    read("month") - 1,
    read("day"),
    read("hour"),
    read("minute"),
    read("second"),
  );
  return wall - Math.floor(at / 1000) * 1000;
}

/** The moment a clock in the zone shows this minute of this day. */
export function momentOf(
  day: number,
  minuteOfDay: number,
  timeZone: string,
): number {
  const wall = day * DAY_MS + minuteOfDay * 60_000;
  const before = zoneOffset(wall - DAY_MS, timeZone);
  const after = zoneOffset(wall + DAY_MS, timeZone);
  const first = wall - before;
  if (before === after || zoneOffset(first, timeZone) === before) {
    return first;
  }
  const second = wall - after;
  return zoneOffset(second, timeZone) === after ? second : first;
}

function monthOf(day: number): number {
  const date = new Date(day * DAY_MS);
  return date.getUTCFullYear() * 12 + date.getUTCMonth();
}

/** Does the day fit the pattern, whatever the step between periods? */
function fitsPattern(rule: RepeatRule, day: number): boolean {
  const { days } = rule;
  switch (days.kind) {
    case "all":
      return true;
    case "weekdays":
      return days.weekdays.includes(weekdayOf(day));
    case "monthDays":
      return days.days.includes(new Date(day * DAY_MS).getUTCDate());
    case "lastDay":
      return monthOf(day + 1) !== monthOf(day);
    case "nth":
      break;
  }
  if (weekdayOf(day) !== days.weekday) {
    return false;
  }
  return days.nth === "last"
    ? monthOf(day + 7) !== monthOf(day)
    : Math.ceil(new Date(day * DAY_MS).getUTCDate() / 7) ===
        REPEAT_NTHS.indexOf(days.nth) + 1;
}

/** Monday of the week a day is in, as a count of weeks. */
function weekOf(day: number): number {
  return Math.floor((day + 3) / 7);
}

/** The first day from the start that fits: the steps are counted from it. */
function firstDay(rule: RepeatRule): number | null {
  const start = dayNumber(rule.start);
  for (let day = start; day < start + HORIZON_DAYS; day += 1) {
    if (fitsPattern(rule, day)) {
      return day;
    }
  }
  return null;
}

const firstDays = new WeakMap<RepeatRule, number | null>();

function isRunDay(rule: RepeatRule, day: number): boolean {
  let first = firstDays.get(rule);
  if (first === undefined) {
    first = firstDay(rule);
    firstDays.set(rule, first);
  }
  if (first === null || day < first || !fitsPattern(rule, day)) {
    return false;
  }
  switch (rule.unit) {
    case "minutes":
    case "hours":
      return true;
    case "days":
      return (day - first) % rule.every === 0;
    case "weeks":
      return (weekOf(day) - weekOf(first)) % rule.every === 0;
    case "months":
      return (monthOf(day) - monthOf(first)) % rule.every === 0;
    case "years":
      break;
  }
  return (monthOf(day) - monthOf(first)) % (rule.every * 12) === 0;
}

/** The runs of one calendar day, earliest first. */
export function runsOfDay(rule: RepeatRule, day: number): number[] {
  if (!isIntervalUnit(rule.unit)) {
    return [
      ...new Set(rule.times.map((time) => momentOf(day, time, rule.timeZone))),
    ].toSorted((a, b) => a - b);
  }
  const step = rule.every * (rule.unit === "hours" ? 60 : 1) * 60_000;
  const last = momentOf(day, rule.window.to, rule.timeZone);
  const runs: number[] = [];
  for (
    let at = momentOf(day, rule.window.from, rule.timeZone);
    at <= last;
    at += step
  ) {
    runs.push(at);
  }
  return runs;
}

/** The first run after the moment; null when the rule has ended. */
export function nextRuleRun(rule: RepeatRule, after: Date): Date | null {
  const start = dayNumber(rule.start);
  const from = Math.max(
    start,
    // A skipped clock time may fall on the day after its own.
    dayNumber(dayInTimeZone(after, rule.timeZone)) - 1,
  );
  const end = Math.min(
    from + HORIZON_DAYS,
    rule.until ? dayNumber(rule.until) : Number.POSITIVE_INFINITY,
  );
  for (let day = from; day <= end; day += 1) {
    if (isRunDay(rule, day)) {
      const run = runsOfDay(rule, day).find((at) => at > after.getTime());
      if (run !== undefined) {
        return new Date(run);
      }
    }
  }
  return null;
}

/** The last run before the moment; null when there was none yet. */
export function previousRuleRun(rule: RepeatRule, before: Date): Date | null {
  const start = dayNumber(rule.start);
  const today = dayNumber(dayInTimeZone(before, rule.timeZone));
  const from = rule.until ? Math.min(today, dayNumber(rule.until)) : today;
  const end = Math.max(start, from - HORIZON_DAYS);
  for (let day = from; day >= end; day -= 1) {
    if (isRunDay(rule, day)) {
      const run = runsOfDay(rule, day).findLast((at) => at < before.getTime());
      if (run !== undefined) {
        return new Date(run);
      }
    }
  }
  return null;
}

/**
 * The same rule counted from its next run, so the first one after a change is
 * the next day that fits and not one left over from the rhythm before.
 */
export function startingNext(rule: RepeatRule, now: Date): RepeatRule {
  const today = dayInTimeZone(now, rule.timeZone);
  // A yearly rule takes its month from the first day.
  const from =
    rule.unit === "years"
      ? `${today.slice(0, 4)}-${dayText(firstDay(rule) ?? dayNumber(rule.start)).slice(5, 7)}-01`
      : today;
  const next = nextRuleRun(
    { ...rule, every: 1, start: from, until: null },
    now,
  );
  return {
    ...rule,
    start: next ? dayInTimeZone(next, rule.timeZone) : today,
  };
}
