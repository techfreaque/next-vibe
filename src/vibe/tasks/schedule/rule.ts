/**
 * The schedules a cron line cannot say: every 2 weeks, every 3 months on the
 * last Monday, with a first and a last day, in the person's own time zone.
 *
 * A rule is written as one line that people and models can read and write:
 *   every 2 weeks on sunday at 02:17 from 2027-01-03 in Europe/Vienna
 *   every 2 hours on monday-friday between 08:00 and 18:00 from ... in ...
 *   every 1 month on last day at 09:00 from 2027-01-31 until 2027-12-31 in ...
 * Every place that takes a cron line takes this line too.
 */

import {
  dayInTimeZone,
  isValidTimeZone,
  normalizeTimeZone,
} from "../../core/utils/time-zone";

export const REPEAT_UNITS = [
  "minutes",
  "hours",
  "days",
  "weeks",
  "months",
  "years",
] as const;
export type RepeatUnit = (typeof REPEAT_UNITS)[number];

/** The longest step of a unit: a day, or about ten years. */
export const REPEAT_LIMITS: Readonly<Record<RepeatUnit, number>> = {
  minutes: 1439,
  hours: 23,
  days: 3650,
  weeks: 520,
  months: 120,
  years: 10,
};

export const REPEAT_NTHS = [
  "first",
  "second",
  "third",
  "fourth",
  "last",
] as const;
export type RepeatNth = (typeof REPEAT_NTHS)[number];

/** 0 = Sunday, as in cron. */
export const WEEKDAY_WORDS = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
] as const;

/** Monday first, the order people read a week in. */
export const WEEKDAYS_FROM_MONDAY = [1, 2, 3, 4, 5, 6, 0] as const;
export const MONDAY_TO_FRIDAY: readonly number[] = [1, 2, 3, 4, 5];

export type RepeatDays =
  | { kind: "all" }
  | { kind: "weekdays"; weekdays: readonly number[] }
  | { kind: "monthDays"; days: readonly number[] }
  | { kind: "lastDay" }
  | { kind: "nth"; nth: RepeatNth; weekday: number };

export interface RepeatRule {
  every: number;
  unit: RepeatUnit;
  days: RepeatDays;
  /** Minutes after midnight, for days and longer units. */
  times: readonly number[];
  /** First and last minute of the day, for minutes and hours. */
  window: { from: number; to: number };
  /** First calendar day (YYYY-MM-DD) the rule counts from. */
  start: string;
  /** Last calendar day it may run on. */
  until: string | null;
  timeZone: string;
}

export const WHOLE_DAY = { from: 0, to: 1439 } as const;

export function isIntervalUnit(unit: RepeatUnit): boolean {
  return unit === "minutes" || unit === "hours";
}

export function clockText(minuteOfDay: number): string {
  const hour = String(Math.floor(minuteOfDay / 60)).padStart(2, "0");
  return `${hour}:${String(minuteOfDay % 60).padStart(2, "0")}`;
}

export function parseClock(text: string): number | null {
  const match = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(text.trim());
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}

/** A calendar day as the count of days since 1970-01-01. */
export function dayNumber(day: string): number {
  return Math.round(Date.parse(`${day}T00:00:00Z`) / 86_400_000);
}

export function dayText(number: number): string {
  return new Date(number * 86_400_000).toISOString().slice(0, 10);
}

/** 0 = Sunday. 1970-01-01 was a Thursday. */
export function weekdayOf(day: number): number {
  return (((day + 4) % 7) + 7) % 7;
}

function isCalendarDay(text: string): boolean {
  const time = Date.parse(`${text}T00:00:00Z`);
  return !Number.isNaN(time) && new Date(time).toISOString().startsWith(text);
}

function sortedUnique(values: readonly number[]): number[] {
  return [...new Set(values)].toSorted((a, b) => a - b);
}

function parseWeekday(word: string): number | null {
  const index = WEEKDAY_WORDS.findIndex(
    (name) => word.length >= 3 && name.startsWith(word.replace(/s$/, "")),
  );
  return index === -1 ? null : index;
}

function parseDays(text: string): RepeatDays | null {
  if (text === "last day") {
    return { kind: "lastDay" };
  }
  const nth = /^(first|second|third|fourth|last) ([a-z]+)$/.exec(text);
  if (nth) {
    const weekday = parseWeekday(nth[2]);
    const word = REPEAT_NTHS.find((entry) => entry === nth[1]);
    return weekday === null || !word
      ? null
      : { kind: "nth", nth: word, weekday };
  }
  const monthDays = /^days? (\d{1,2}(?:, ?\d{1,2})*)$/.exec(text);
  if (monthDays) {
    const days = sortedUnique(monthDays[1].split(",").map(Number));
    return days.every((day) => day >= 1 && day <= 31)
      ? { kind: "monthDays", days }
      : null;
  }
  const weekdays: number[] = [];
  for (const part of text.split(/, ?| and /)) {
    const ends = part.split(/ ?- ?| to /).map(parseWeekday);
    const from = ends[0];
    const to = ends.at(-1);
    if (ends.length > 2 || typeof from !== "number" || typeof to !== "number") {
      return null;
    }
    for (let day = from; ; day = (day + 1) % 7) {
      weekdays.push(day);
      if (day === to) {
        break;
      }
    }
  }
  return { kind: "weekdays", weekdays: sortedUnique(weekdays) };
}

/** What a line says; the first day and the zone may still be missing. */
type RuleDraft = Omit<RepeatRule, "start" | "timeZone" | "days"> & {
  days: RepeatDays | null;
  start: string | null;
  timeZone: string | null;
};

const RULE_LINE =
  /^every (?:(\d{1,4}) )?(minute|hour|day|week|month|year)s?(?: on (?:the )?(.+?))?(?: at (\d{1,2}:\d{2}(?:(?:, ?| and )\d{1,2}:\d{2})*))?(?: between (\d{1,2}:\d{2}) and (\d{1,2}:\d{2}))?(?: from (\d{4}-\d{2}-\d{2}))?(?: until (\d{4}-\d{2}-\d{2}))?(?: in (\S+))?$/i;

function readLine(text: string): RuleDraft | null {
  const match = RULE_LINE.exec(text.trim().replace(/\s+/g, " "));
  if (!match) {
    return null;
  }
  const [, count, unitWord, on, at, from, to, start, until, zone] = match;
  const unit = REPEAT_UNITS.find((u) => u === `${unitWord.toLowerCase()}s`);
  const every = count === undefined ? 1 : Number(count);
  const days = on === undefined ? null : parseDays(on.toLowerCase());
  if (
    !unit ||
    every < 1 ||
    every > REPEAT_LIMITS[unit] ||
    (on !== undefined && !days) ||
    (start !== undefined && !isCalendarDay(start)) ||
    (until !== undefined && !isCalendarDay(until)) ||
    (zone !== undefined && !isValidTimeZone(zone))
  ) {
    return null;
  }
  const interval = isIntervalUnit(unit);
  const kind = days?.kind;
  const fits =
    kind === undefined ||
    (unit === "months" || unit === "years"
      ? kind !== "weekdays"
      : kind === "weekdays" && unit !== "days");
  const times = at ? at.split(/, ?| and /).map(parseClock) : [];
  const hours = {
    from: from === undefined ? WHOLE_DAY.from : parseClock(from),
    to: to === undefined ? WHOLE_DAY.to : parseClock(to),
  };
  if (
    !fits ||
    interval !== (times.length === 0) ||
    (from !== undefined && !interval) ||
    times.includes(null) ||
    hours.from === null ||
    hours.to === null ||
    hours.from > hours.to
  ) {
    return null;
  }
  return {
    every,
    unit,
    days,
    times: sortedUnique(times.filter((time) => time !== null)),
    window: { from: hours.from, to: hours.to },
    start: start ?? null,
    until: until ?? null,
    timeZone: zone ?? null,
  };
}

/** The pattern a unit has when the line names none: the first day itself. */
export function defaultDays(unit: RepeatUnit, start: string): RepeatDays {
  if (unit === "weeks") {
    return { kind: "weekdays", weekdays: [weekdayOf(dayNumber(start))] };
  }
  return unit === "months" || unit === "years"
    ? { kind: "monthDays", days: [Number(start.slice(8))] }
    : { kind: "all" };
}

const MAX_CACHED_RULES = 512;
const ruleCache = new Map<string, RepeatRule | null>();

/** The rule a complete line says. Null for a cron line and anything else. */
export function parseRepeatRule(schedule: string): RepeatRule | null {
  if (!/^\s*every /i.test(schedule)) {
    return null;
  }
  const cached = ruleCache.get(schedule);
  if (cached !== undefined) {
    return cached;
  }
  const draft = readLine(schedule);
  const rule =
    draft?.start && draft.timeZone
      ? {
          ...draft,
          days: draft.days ?? defaultDays(draft.unit, draft.start),
          start: draft.start,
          timeZone: draft.timeZone,
        }
      : null;
  if (ruleCache.size >= MAX_CACHED_RULES) {
    ruleCache.clear();
  }
  ruleCache.set(schedule, rule);
  return rule;
}

/** Like `parseRepeatRule`, with today and the given zone for what is missing. */
export function completeRepeatRule(
  text: string,
  timeZone: string,
  now: Date,
): RepeatRule | null {
  const draft = readLine(text);
  if (!draft) {
    return null;
  }
  const zone = draft.timeZone ?? normalizeTimeZone(timeZone);
  const start = draft.start ?? dayInTimeZone(now, zone);
  return {
    ...draft,
    days: draft.days ?? defaultDays(draft.unit, start),
    start,
    timeZone: zone,
  };
}

function daysText(days: RepeatDays): string {
  switch (days.kind) {
    case "all":
      return "";
    case "lastDay":
      return " on last day";
    case "nth":
      return ` on ${days.nth} ${WEEKDAY_WORDS[days.weekday]}`;
    case "monthDays":
      return ` on day ${days.days.join(", ")}`;
    case "weekdays":
      break;
  }
  return ` on ${
    days.weekdays.join() === MONDAY_TO_FRIDAY.join()
      ? "monday-friday"
      : WEEKDAYS_FROM_MONDAY.filter((day) => days.weekdays.includes(day))
          .map((day) => WEEKDAY_WORDS[day])
          .join(", ")
  }`;
}

/** The one way a rule is written, so equal rules are equal lines. */
export function writeRepeatRule(rule: RepeatRule): string {
  const unit = rule.every === 1 ? rule.unit.slice(0, -1) : rule.unit;
  const { from, to } = rule.window;
  const clock = !isIntervalUnit(rule.unit)
    ? ` at ${rule.times.map(clockText).join(", ")}`
    : from === WHOLE_DAY.from && to === WHOLE_DAY.to
      ? ""
      : ` between ${clockText(from)} and ${clockText(to)}`;
  const until = rule.until ? ` until ${rule.until}` : "";
  return `every ${rule.every} ${unit}${daysText(rule.days)}${clock} from ${rule.start}${until} in ${rule.timeZone}`;
}
