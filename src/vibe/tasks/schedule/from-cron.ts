/**
 * Reads a cron line as a rule, so that a schedule from before shows its choices
 * in the schedule field. Null when the rule could not say exactly the same.
 */

import { dayInTimeZone } from "../../core/utils/time-zone";
import { momentOf, startingNext } from "./occurrences";
import {
  dayNumber,
  dayText,
  MONDAY_TO_FRIDAY,
  REPEAT_NTHS,
  type RepeatDays,
  type RepeatRule,
  type RepeatUnit,
  WHOLE_DAY,
} from "./rule";

/** More single times than this are no list a person reads. */
const MAX_TIMES = 12;

function readField(raw: string, min: number, max: number): number[] | null {
  const values = new Set<number>();
  for (const part of raw.split(",")) {
    const match = /^(?:\*|(\d+)(?:-(\d+))?)(?:\/(\d+))?$/.exec(part);
    if (!match) {
      return null;
    }
    const [, from, to, step] = match;
    const first = from === undefined ? min : Number(from);
    const last =
      to === undefined
        ? from === undefined || step !== undefined
          ? max
          : first
        : Number(to);
    const by = step === undefined ? 1 : Number(step);
    if (by < 1 || first < min || last > max || first > last) {
      return null;
    }
    for (let value = first; value <= last; value += by) {
      values.add(value);
    }
  }
  return [...values].toSorted((a, b) => a - b);
}

function evenStep(values: readonly number[]): number | null {
  const step = (values[1] ?? 0) - (values[0] ?? 0);
  return values.every(
    (value, index) => index === 0 || value - (values[index - 1] ?? 0) === step,
  )
    ? step
    : null;
}

type Clock = Pick<RepeatRule, "every" | "times" | "window"> & {
  unit: "minutes" | "hours" | null;
};

function readClock(minutes: number[], hours: number[]): Clock | null {
  const times = hours.flatMap((hour) => minutes.map((min) => hour * 60 + min));
  const first = times[0];
  const last = times.at(-1);
  if (first === undefined || last === undefined) {
    return null;
  }
  const step = times.length > 2 ? evenStep(times) : null;
  const wraps = step !== null && last + step > WHOLE_DAY.to;
  if (step !== null && (times.length > 3 || wraps)) {
    return {
      unit: step % 60 === 0 ? "hours" : "minutes",
      every: step % 60 === 0 ? step / 60 : step,
      times: [],
      window: { from: first, to: wraps ? WHOLE_DAY.to : last },
    };
  }
  return times.length <= MAX_TIMES
    ? { unit: null, every: 1, times, window: WHOLE_DAY }
    : null;
}

interface MonthPattern {
  days: RepeatDays;
  unit: RepeatUnit;
  every: number;
  /** 1-12; the rule counts from it. */
  month: number | null;
}

function readMonths(raw: string): Omit<MonthPattern, "days"> | null {
  const months = readField(raw, 1, 12);
  const first = months?.[0];
  if (!months || first === undefined) {
    return null;
  }
  if (months.length === 12) {
    return { unit: "months", every: 1, month: null };
  }
  if (months.length === 1) {
    return { unit: "years", every: 1, month: first };
  }
  const step = evenStep(months);
  return step !== null && step * months.length === 12
    ? { unit: "months", every: step, month: first }
    : null;
}

function readMonthDays(dom: string, dow: string): RepeatDays | null {
  if (dow === "*") {
    if (dom === "L") {
      return { kind: "lastDay" };
    }
    const days = readField(dom, 1, 31);
    return days ? { kind: "monthDays", days } : null;
  }
  const nth = /^([0-7])(?:#([1-4])|L)$/.exec(dow);
  const word = nth?.[2] ? REPEAT_NTHS[Number(nth[2]) - 1] : "last";
  return dom === "*" && nth && word
    ? { kind: "nth", nth: word, weekday: Number(nth[1]) % 7 }
    : null;
}

/** The rule in UTC, the zone the scheduler reads cron lines in. */
export function ruleFromCron(cron: string, now: Date): RepeatRule | null {
  const fields = cron.trim().split(/\s+/);
  if (fields.length !== 5) {
    return null;
  }
  const [minuteRaw, hourRaw, dom, monthRaw, dow] = fields;
  const minutes = readField(minuteRaw, 0, 59);
  const hours = readField(hourRaw, 0, 23);
  const clock = minutes && hours ? readClock(minutes, hours) : null;
  if (!clock) {
    return null;
  }
  const today = dayInTimeZone(now, "UTC");
  const base = {
    times: clock.times,
    window: clock.window,
    start: today,
    until: null,
    timeZone: "UTC",
  };
  const everyDay = (readField(dom, 1, 31)?.length ?? 0) === 31;
  const weekdays = [
    ...new Set((readField(dow, 0, 7) ?? []).map((day) => day % 7)),
  ].toSorted((a, b) => a - b);

  if (everyDay && weekdays.length > 0) {
    if (readField(monthRaw, 1, 12)?.length !== 12) {
      return null;
    }
    const days: RepeatDays =
      weekdays.length === 7 ? { kind: "all" } : { kind: "weekdays", weekdays };
    return startingNext(
      {
        ...base,
        every: clock.every,
        unit: clock.unit ?? (days.kind === "all" ? "days" : "weeks"),
        days,
      },
      now,
    );
  }
  const months = clock.unit === null ? readMonths(monthRaw) : null;
  const days = months
    ? readMonthDays(everyDay ? "*" : dom, weekdays.length === 7 ? "*" : dow)
    : null;
  if (!months || !days) {
    return null;
  }
  const { unit, every, month } = months;
  if (month === null) {
    return startingNext({ ...base, unit, every, days }, now);
  }
  // The months of the line are fixed, so the count starts in one of them.
  const year = Number(today.slice(0, 4)) - 1;
  return {
    ...base,
    unit,
    every,
    days,
    start: `${year}-${String(month).padStart(2, "0")}-01`,
  };
}

/**
 * The same runs told in another zone, as its clock stands now. Null when a day
 * would change that a rule cannot move, such as the first of a month.
 */
export function ruleInZone(
  rule: RepeatRule,
  timeZone: string,
  now: Date,
): RepeatRule | null {
  if (rule.timeZone === timeZone) {
    return rule;
  }
  const today = dayNumber(dayInTimeZone(now, rule.timeZone));
  const offset =
    (momentOf(today, 0, rule.timeZone) - momentOf(today, 0, timeZone)) / 60_000;
  const { from, to } = rule.window;
  const step = rule.every * (rule.unit === "hours" ? 60 : 1);
  // An interval counts within a day: only that it has begun matters.
  const begun = dayInTimeZone(now, timeZone);
  const clocks = rule.times.length > 0 ? rule.times : [from, to];
  const moved = clocks.map((time) => Math.floor((time + offset) / 1440));
  const shift = moved[0] ?? 0;

  if (
    rule.times.length === 0 &&
    rule.days.kind === "all" &&
    to === WHOLE_DAY.to &&
    1440 % step === 0
  ) {
    const first = (((from + offset) % step) + step) % step;
    return {
      ...rule,
      timeZone,
      start: begun,
      window: { from: first, to: WHOLE_DAY.to },
    };
  }
  if (moved.some((day) => day !== shift)) {
    return null;
  }
  const move = (time: number): number => time + offset - shift * 1440;
  const { days } = rule;
  if (shift !== 0 && days.kind !== "all" && days.kind !== "weekdays") {
    return null;
  }
  const start =
    rule.times.length === 0 ? begun : dayText(dayNumber(rule.start) + shift);
  return {
    ...rule,
    timeZone,
    start,
    times: rule.times.map(move).toSorted((a, b) => a - b),
    window:
      rule.times.length > 0 ? rule.window : { from: move(from), to: move(to) },
    days:
      days.kind === "weekdays"
        ? {
            kind: "weekdays",
            weekdays: days.weekdays
              .map((day) => (day + shift + 7) % 7)
              .toSorted((a, b) => a - b),
          }
        : days,
  };
}

/**
 * The same cron line with the clock of another zone, to tell it in words. Null
 * when a run would fall on another day there, or the line has no such clock.
 */
export function cronInZone(
  cron: string,
  from: string,
  timeZone: string,
  now: Date,
): string | null {
  const fields = cron.trim().split(/\s+/);
  const [minuteRaw = "", hourRaw = "", ...days] = fields;
  const today = dayNumber(dayInTimeZone(now, from));
  const offset =
    (momentOf(today, 0, from) - momentOf(today, 0, timeZone)) / 60_000;
  const minutes = readField(minuteRaw, 0, 59);
  const hours = readField(hourRaw, 0, 23);
  if (offset === 0) {
    return cron;
  }
  if (!minutes || !hours || (offset % 60 !== 0 && minutes.length > 1)) {
    return null;
  }
  const first = (minutes[0] ?? 0) + offset;
  const moved = hours.map((hour) => hour + Math.floor(first / 60));
  const last = moved.at(-1) ?? 0;
  if (hours.length < 24 && ((moved[0] ?? 0) < 0 || last > 23)) {
    return null;
  }
  const minute =
    offset % 60 === 0 ? minuteRaw : String(((first % 60) + 60) % 60);
  const hour =
    hours.length === 24
      ? "*"
      : moved.length > 2 && evenStep(moved) === 1
        ? `${moved[0]}-${last}`
        : moved.join(",");
  return [minute, hour, ...days].join(" ");
}

export function isMondayToFriday(days: RepeatDays): boolean {
  return (
    days.kind === "weekdays" && days.weekdays.join() === MONDAY_TO_FRIDAY.join()
  );
}
