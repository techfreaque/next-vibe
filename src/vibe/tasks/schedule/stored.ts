/**
 * How a schedule is kept in `cron_tasks`. `schedule` always holds a cron line.
 * For a rule it is the closest one, in UTC, and `repeat_rule` says the rest. A
 * build from before the rules, and a way back to it, keeps running on the line.
 * Whoever writes only `schedule` wins: the rule counts while it belongs to it.
 */

import { CronExpressionParser } from "cron-parser";

import { BACKGROUND_AGENT_PROMPT_ROUTE } from "../background-agent/constants";
import { nextRuleRun, runsOfDay, startingNext } from "./occurrences";
import {
  completeRepeatRule,
  dayNumber,
  isIntervalUnit,
  parseRepeatRule,
  REPEAT_NTHS,
  type RepeatRule,
  weekdayOf,
  writeRepeatRule,
} from "./rule";

const DAY_MS = 86_400_000;

function cronField(values: readonly number[], size: number): string {
  const unique = [...new Set(values)].toSorted((a, b) => a - b);
  return unique.length === size ? "*" : unique.join(",");
}

function monthField(rule: RepeatRule, firstMonth: number): string {
  const step = rule.every * (rule.unit === "years" ? 12 : 1);
  if (step % 12 !== 0 && 12 % step !== 0) {
    return "*";
  }
  const months = [...Array(step % 12 === 0 ? 1 : 12 / step).keys()].map(
    (index) => ((firstMonth + index * step) % 12) + 1,
  );
  return cronField(months, 12);
}

function buildNearestCron(rule: RepeatRule): string | null {
  const first = nextRuleRun(
    { ...rule, until: null },
    new Date((dayNumber(rule.start) - 2) * DAY_MS),
  );
  if (!first) {
    return null;
  }
  const utcDay = Math.floor(first.getTime() / DAY_MS);
  // Zones differ from UTC by less than a day.
  const localDay = [utcDay - 1, utcDay, utcDay + 1].find((day) =>
    runsOfDay(rule, day).includes(first.getTime()),
  );
  const shift = localDay === undefined ? 0 : utcDay - localDay;
  const clocks = runsOfDay(rule, localDay ?? utcDay).map((at) => new Date(at));
  const minutes = new Set(clocks.map((at) => at.getUTCMinutes()));
  const hours = new Set(clocks.map((at) => at.getUTCHours()));
  const exact = minutes.size * hours.size === clocks.length;
  const time = exact
    ? `${cronField([...minutes], 60)} ${cronField([...hours], 24)}`
    : `${first.getUTCMinutes()} ${first.getUTCHours()}`;
  const { days } = rule;
  const date = first.getUTCDate();

  switch (days.kind) {
    case "weekdays":
      return rule.unit === "weeks" && rule.every >= 4
        ? `${time} ${date} * *`
        : `${time} * * ${cronField(
            days.weekdays.map((day) => (day + shift + 7) % 7),
            7,
          )}`;
    case "all":
      if (isIntervalUnit(rule.unit)) {
        return `${time} * * *`;
      }
      if (rule.every === 1) {
        // Not "* * *": at 2 AM the task seed moves that to once a week.
        return `${time} * * 0-6`;
      }
      if (rule.every < 7) {
        return `${time} */${rule.every} * *`;
      }
      return rule.every < 28
        ? `${time} * * ${weekdayOf(utcDay)}`
        : `${time} ${date} * *`;
    case "monthDays":
      return `${time} ${
        days.days.length === 1 ? date : days.days.join(",")
      } ${monthField(rule, first.getUTCMonth())} *`;
    case "lastDay":
      return `${time} L ${monthField(rule, first.getUTCMonth())} *`;
    case "nth":
      break;
  }
  return `${time} * ${monthField(rule, first.getUTCMonth())} ${days.weekday}${
    days.nth === "last" ? "L" : `#${REPEAT_NTHS.indexOf(days.nth) + 1}`
  }`;
}

const nearestCrons = new WeakMap<RepeatRule, string | null>();

/** The closest cron line; null when the rule never runs. */
export function nearestCron(rule: RepeatRule): string | null {
  let cron = nearestCrons.get(rule);
  if (cron === undefined) {
    cron = buildNearestCron(rule);
    nearestCrons.set(rule, cron);
  }
  return cron;
}

export interface ScheduleColumns {
  schedule: string;
  repeatRule: string | null;
}

/** The task's schedule as every function and screen takes it. */
export function scheduleOf(row: ScheduleColumns): string {
  const rule = row.repeatRule ? parseRepeatRule(row.repeatRule) : null;
  return rule && row.repeatRule && nearestCron(rule) === row.schedule
    ? row.repeatRule
    : row.schedule;
}

/** The zone the scheduler reads a task's clock times in. */
export function scheduleZone(
  row: ScheduleColumns & { routeId: string; timezone: string | null },
): string {
  const rule = parseRepeatRule(scheduleOf(row));
  return (
    rule?.timeZone ??
    (row.routeId === BACKGROUND_AGENT_PROMPT_ROUTE
      ? (row.timezone ?? "UTC")
      : "UTC")
  );
}

/**
 * From when a missed run counts. A cron task catches up from its last run, one
 * that never ran at once. A rule never runs by being saved: what lies before
 * its last change is not missed.
 */
export function catchUpFrom(
  row: ScheduleColumns & {
    lastExecutedAt: Date | null;
    runOnce: boolean;
    createdAt: Date;
    scheduleValidFrom: Date;
  },
): Date | null {
  if (parseRepeatRule(scheduleOf(row))) {
    const { lastExecutedAt, scheduleValidFrom } = row;
    return lastExecutedAt && lastExecutedAt > scheduleValidFrom
      ? lastExecutedAt
      : scheduleValidFrom;
  }
  return row.lastExecutedAt ?? (row.runOnce ? row.createdAt : null);
}

/**
 * Checks what a person, an AI or the CLI wrote and returns the columns to save.
 * Null when it is neither a cron line nor a rule that ever runs.
 */
export function scheduleColumns(
  text: string,
  timeZone: string,
  now = new Date(),
): ScheduleColumns | null {
  const trimmed = text.trim();
  const given = completeRepeatRule(trimmed, timeZone, now);
  if (!given) {
    // cron-parser fills missing fields with stars: "" would run every minute.
    if (trimmed.split(/\s+/).length < 5) {
      return trimmed === "manual"
        ? { schedule: trimmed, repeatRule: null }
        : null;
    }
    try {
      CronExpressionParser.parse(trimmed, { tz: "UTC" });
      return { schedule: trimmed, repeatRule: null };
    } catch {
      return null;
    }
  }
  // Without a first day it counts from the next time that fits.
  const rule = / from \d{4}-/i.test(trimmed) ? given : startingNext(given, now);
  const line = writeRepeatRule(rule);
  const stored = parseRepeatRule(line);
  const schedule = stored && nearestCron(stored);
  return stored && schedule && nextRuleRun(stored, now)
    ? { schedule, repeatRule: line }
    : null;
}
