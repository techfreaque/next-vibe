/**
 * What a schedule means: its sentence, its next and last run, whether it is
 * due. A schedule is a cron line or a rule (`schedule/rule.ts`); every function
 * here takes both, so callers never ask which one they hold.
 */

import { CronExpressionParser as cronParser } from "cron-parser";
import {
  clockParts,
  stableIntlLocale,
} from "next-vibe/core/i18n/core/language-utils";

import { type CountryLanguage, Languages } from "../core/i18n/core/config";
import { getLanguageFromLocale } from "../core/i18n/core/language-utils";
import { parseError } from "../core/utils/parse-error";
import type { EndpointLogger } from "../logger/types";
import { scopedTranslation } from "./i18n";
import { nextRuleRun, previousRuleRun } from "./schedule/occurrences";
import {
  isIntervalUnit,
  parseRepeatRule,
  writeRepeatRule,
} from "./schedule/rule";
import { describeRule } from "./schedule/sentence";
import { catchUpFrom, scheduleOf } from "./schedule/stored";

/** Does it run at most once per local calendar day? */
export function isSparseSchedule(schedule: string, timezone = "UTC"): boolean {
  const rule = parseRepeatRule(schedule);
  if (rule) {
    return !isIntervalUnit(rule.unit) && rule.times.length === 1;
  }
  if (schedule === "manual") {
    return false;
  }
  try {
    const expression = cronParser.parse(schedule, { tz: timezone });
    const { second, minute, hour } = expression.fields;
    return (
      second.values.length === 1 &&
      minute.values.length === 1 &&
      hour.values.length === 1
    );
  } catch {
    return false;
  }
}

/** Does it run once on every calendar day? */
export function isDailySchedule(schedule: string, timezone = "UTC"): boolean {
  const rule = parseRepeatRule(schedule);
  if (rule) {
    return rule.every === 1 && rule.unit === "days" && rule.times.length === 1;
  }
  try {
    const expression = cronParser.parse(schedule, { tz: timezone });
    const fields = expression.fields;
    const { dayOfMonth, dayOfWeek } = fields;
    const allMonthDays =
      dayOfMonth.values.filter((value) => typeof value === "number").length ===
      31;
    const weekDays = dayOfWeek.values.filter(
      (value) => typeof value === "number",
    );
    const allWeekDays =
      !dayOfWeek.nthDay &&
      new Set(weekDays.map((value) => value % 7)).size === 7;
    // Cron ORs the two day fields when both are restricted.
    const everyDay = dayOfMonth.isWildcard
      ? allWeekDays
      : dayOfWeek.isWildcard
        ? allMonthDays
        : allMonthDays || allWeekDays;
    return (
      fields.second.values.length === 1 &&
      fields.minute.values.length === 1 &&
      fields.hour.values.length === 1 &&
      fields.month.values.length === 12 &&
      everyDay
    );
  } catch {
    return false;
  }
}

/**
 * Convert a cron expression to human-readable text
 * Uses cron-parser to analyze the schedule and generate descriptive text
 */
export function formatCronSchedule(
  schedule: string,
  timezone: string,
  locale: CountryLanguage,
  logger: EndpointLogger,
): string {
  const rule = parseRepeatRule(schedule);
  if (rule) {
    return describeRule(rule, locale, timezone);
  }
  try {
    // Analyze the cron expression parts first
    const parts = schedule.trim().split(/\s+/);
    if (parts.length < 5) {
      return schedule; // Return original if invalid format
    }

    const [minute, hour, dayOfMonth, month, dayOfWeek] = parts;

    // Try to parse with cron-parser to validate
    cronParser.parse(schedule, {
      tz: timezone,
      currentDate: new Date(),
    });

    // Generate human-readable description
    return generateDescription(
      minute,
      hour,
      dayOfMonth,
      month,
      dayOfWeek,
      timezone,
      locale,
    );
  } catch (error) {
    logger.error("Failed to parse cron schedule", parseError(error), {
      schedule,
    });
    // If parsing fails, try to generate a basic description anyway
    const parts = schedule.trim().split(/\s+/);
    if (parts.length >= 5) {
      const [minute, hour, dayOfMonth, month, dayOfWeek] = parts;
      try {
        return generateDescription(
          minute,
          hour,
          dayOfMonth,
          month,
          dayOfWeek,
          timezone,
          locale,
        );
      } catch {
        // If all else fails, return the original schedule
        return schedule;
      }
    }
    return schedule;
  }
}

/**
 * Generate human-readable description from cron parts
 */
function generateDescription(
  minute: string,
  hour: string,
  dayOfMonth: string,
  month: string,
  dayOfWeek: string,
  timezone: string,
  locale: CountryLanguage,
): string {
  const parts: string[] = [];
  const { t } = scopedTranslation.scopedT(locale);
  const fixedTime =
    /^(?:[01]?\d|2[0-3])$/u.test(hour) && /^[0-5]?\d$/u.test(minute)
      ? new Intl.DateTimeFormat(stableIntlLocale(locale), {
          timeZone: "UTC",
          ...clockParts(locale),
        }).format(Date.UTC(2000, 0, 1, Number(hour), Number(minute)))
      : undefined;

  // Handle frequency
  if (
    minute === "*" &&
    hour === "*" &&
    dayOfMonth === "*" &&
    month === "*" &&
    dayOfWeek === "*"
  ) {
    return t("cron.frequency.everyMinute");
  }

  // Handle minute
  if (minute === "*") {
    // A bare "*" minute means every minute; the interval variants below are the
    // ones that carry a number.
    parts.push(t("cron.frequency.everyMinute"));
  } else if (minute.includes("/")) {
    const [start, interval] = minute.split("/");
    if (start === "*") {
      parts.push(
        t("cron.patterns.everyIntervalMinutes", {
          interval,
        }),
      );
    } else {
      parts.push(
        t("cron.patterns.everyIntervalMinutesStarting", {
          interval,
          start,
        }),
      );
    }
  } else if (minute.includes(",")) {
    const minutes = minute.split(",");
    parts.push(
      t("cron.patterns.atMinutes", {
        minutes: minutes.join(", "),
      }),
    );
  } else if (minute.includes("-")) {
    const [start, end] = minute.split("-");
    parts.push(
      t("cron.patterns.fromMinuteToMinute", {
        from: start,
        to: end,
      }),
    );
  } else if (minute !== "0" && !fixedTime) {
    parts.push(
      t("cron.patterns.atMinute", {
        minute,
      }),
    );
  }

  // Handle hour
  if (hour === "*") {
    if (minute === "0") {
      parts.push(t("cron.frequency.everyHour"));
    }
  } else if (hour.includes("/")) {
    const [start, interval] = hour.split("/");
    if (start === "*") {
      parts.push(
        t("cron.patterns.everyIntervalHours", {
          interval,
        }),
      );
    } else {
      parts.push(
        t("cron.patterns.everyIntervalHoursStarting", {
          interval,
          start: formatHour(start, locale),
        }),
      );
    }
  } else if (hour.includes(",")) {
    const hours = hour.split(",").map((h) => formatHour(h, locale));
    parts.push(
      t("cron.patterns.atHours", {
        hours: hours.join(", "),
      }),
    );
  } else if (hour.includes("-")) {
    const [start, end] = hour.split("-");
    parts.push(
      t("cron.patterns.fromHourToHour", {
        from: formatHour(start, locale),
        to: formatHour(end, locale),
      }),
    );
  } else {
    parts.push(
      t("cron.patterns.atHour", {
        hour: fixedTime ?? formatHour(hour, locale),
      }),
    );
  }

  // Handle day of month
  const dayOfMonthAt = parts.length;
  if (dayOfMonth !== "*") {
    if (dayOfMonth.includes("/")) {
      const [, interval] = dayOfMonth.split("/");
      parts.push(
        t("cron.frequency.everyDays", {
          count: interval,
        }),
      );
    } else if (dayOfMonth.includes(",")) {
      const days = dayOfMonth.split(",");
      parts.push(
        t("cron.calendar.onDays", {
          days: days.join(", "),
        }),
      );
    } else {
      parts.push(
        t("cron.calendar.onDay", {
          day: dayOfMonth,
        }),
      );
    }
  }

  // Handle month
  if (month !== "*") {
    if (month.includes(",")) {
      const months = month.split(",").map((m) => formatMonth(m, locale));
      parts.push(
        t("cron.calendar.inMonths", {
          months: months.join(", "),
        }),
      );
    } else {
      parts.push(
        t("cron.calendar.inMonth", {
          month: formatMonth(month, locale),
        }),
      );
    }
  }

  // Handle day of week
  if (dayOfWeek !== "*") {
    if (dayOfWeek.includes(",")) {
      const days = dayOfWeek.split(",").map((d) => formatDayOfWeek(d, locale));
      parts.push(
        t("cron.calendar.onWeekdays", {
          days: days.join(", "),
        }),
      );
    } else if (dayOfWeek.includes("-")) {
      const [start, end] = dayOfWeek.split("-");
      parts.push(
        t("cron.calendar.fromWeekdayToWeekday", {
          start: formatDayOfWeek(start, locale),
          end: formatDayOfWeek(end, locale),
        }),
      );
    } else {
      parts.push(
        t("cron.calendar.onWeekday", {
          day: formatDayOfWeek(dayOfWeek, locale),
        }),
      );
    }
  }

  // A line that names both runs on either of them.
  if (!dayOfMonth.startsWith("*") && !dayOfWeek.startsWith("*")) {
    parts[dayOfMonthAt] = new Intl.ListFormat(stableIntlLocale(locale), {
      type: "disjunction",
    }).format([parts[dayOfMonthAt] ?? "", parts.pop() ?? ""]);
  }

  // Add timezone if not UTC
  if (timezone !== "UTC") {
    parts.push(
      t("cron.timezone", {
        timezone,
      }),
    );
  }

  // Combine parts into a readable sentence
  let description = parts.join(" ");

  // Capitalize first letter
  description = description.charAt(0).toUpperCase() + description.slice(1);

  return description;
}

/**
 * Format hour number to readable format
 */
function formatHour(hour: string, locale: CountryLanguage): string {
  const { t } = scopedTranslation.scopedT(locale);
  const h = parseInt(hour, 10);
  if (getLanguageFromLocale(locale) === Languages.SK && h >= 0 && h < 24) {
    return `${h}:00`;
  }
  if (h === 0) {
    return t("cron.time.midnight");
  }
  if (h === 12) {
    return t("cron.time.noon");
  }
  if (h < 12) {
    return t("cron.time.hourAm", {
      hour: h,
    });
  }
  return t("cron.time.hourPm", {
    hour: h - 12,
  });
}

/**
 * Format month number to month name
 */
function formatMonth(month: string, locale: CountryLanguage): string {
  const { t } = scopedTranslation.scopedT(locale);
  const m = parseInt(month, 10);
  switch (m) {
    case 1:
      return t("cron.months.january");
    case 2:
      return t("cron.months.february");
    case 3:
      return t("cron.months.march");
    case 4:
      return t("cron.months.april");
    case 5:
      return t("cron.months.may");
    case 6:
      return t("cron.months.june");
    case 7:
      return t("cron.months.july");
    case 8:
      return t("cron.months.august");
    case 9:
      return t("cron.months.september");
    case 10:
      return t("cron.months.october");
    case 11:
      return t("cron.months.november");
    case 12:
      return t("cron.months.december");
    default:
      return month;
  }
}

/**
 * Format day of week number to day name
 */
function formatDayOfWeek(day: string, locale: CountryLanguage): string {
  const { t } = scopedTranslation.scopedT(locale);
  const d = parseInt(day, 10);
  switch (d) {
    case 0:
      return t("cron.days.sunday");
    case 1:
      return t("cron.days.monday");
    case 2:
      return t("cron.days.tuesday");
    case 3:
      return t("cron.days.wednesday");
    case 4:
      return t("cron.days.thursday");
    case 5:
      return t("cron.days.friday");
    case 6:
      return t("cron.days.saturday");
    default:
      return day;
  }
}

/**
 * Calculate the frequency in minutes from a cron schedule
 * Returns the interval between executions in minutes
 * Uses cron-parser library for accurate calculation
 */
export function getCronFrequencyMinutes(
  schedule: string,
  logger: EndpointLogger,
): number {
  const rule = parseRepeatRule(schedule);
  if (rule) {
    const [first, second] = upcomingRuns(schedule, 2, "UTC", new Date());
    return first && second
      ? Math.max(Math.round((second.getTime() - first.getTime()) / 60_000), 1)
      : 60;
  }
  try {
    // Parse the cron expression using cron-parser
    const interval = cronParser.parse(schedule, {
      tz: "UTC",
      currentDate: new Date(),
    });

    // Get the next two execution times to calculate the interval
    const firstExecution = interval.next().toDate();
    const secondExecution = interval.next().toDate();

    // Calculate the difference in minutes
    const diffMs = secondExecution.getTime() - firstExecution.getTime();
    const diffMinutes = Math.round(diffMs / (1000 * 60));

    // Ensure we return a reasonable minimum (1 minute)
    return Math.max(diffMinutes, 1);
  } catch (error) {
    logger.error("Failed to parse cron frequency", parseError(error), {
      schedule,
    });
    return 60; // Default to hourly on error
  }
}

/**
 * Get a short description of the cron schedule
 * Useful for compact displays
 */
export function formatCronScheduleShort(
  schedule: string,
  timezone = "UTC",
  locale: CountryLanguage,
  logger: EndpointLogger,
): string {
  const rule = parseRepeatRule(schedule);
  if (rule) {
    return describeRule(rule, locale, timezone);
  }
  try {
    const { t } = scopedTranslation.scopedT(locale);
    const parts = schedule.trim().split(/\s+/);
    if (parts.length < 5) {
      return schedule;
    }

    // Common patterns
    if (schedule === "0 0 * * *") {
      return t("cron.common.dailyAtMidnight");
    }
    if (schedule === "0 12 * * *") {
      return t("cron.common.dailyAtNoon");
    }
    if (schedule === "0 0 * * 0") {
      return t("cron.common.weeklyOnSunday");
    }
    if (schedule === "0 0 1 * *") {
      return t("cron.common.monthlyOnFirst");
    }
    if (schedule === "*/5 * * * *") {
      return t("cron.common.everyFiveMinutes");
    }
    if (schedule === "*/3 * * * *") {
      return t("cron.common.everyThreeMinutes");
    }
    if (schedule === "*/1 * * * *") {
      return t("cron.common.everyOneMinutes");
    }
    if (schedule === "*/10 * * * *") {
      return t("cron.common.everyTenMinutes");
    }
    if (schedule === "*/15 * * * *") {
      return t("cron.common.everyFifteenMinutes");
    }
    if (schedule === "*/30 * * * *") {
      return t("cron.common.everyThirtyMinutes");
    }
    if (schedule === "0 * * * *") {
      return t("cron.frequency.hourly");
    }

    // Try to generate a short description
    const fullDescription = formatCronSchedule(
      schedule,
      timezone,
      locale,
      logger,
    );

    // Truncate if too long
    if (fullDescription.length > 50) {
      return `${fullDescription.slice(0, 47)}...`;
    }

    return fullDescription;
  } catch (error) {
    logger.error("Failed to parse cron schedule", parseError(error), {
      schedule,
    });
    return schedule;
  }
}

/**
 * Calculate next execution time for a cron task
 * Uses cron-parser library for accurate calculation
 */
export function calculateNextExecutionTime(
  schedule: string,
  timezone = "UTC",
  logger: EndpointLogger,
  currentDate = new Date(),
): Date | null {
  const rule = parseRepeatRule(schedule);
  if (rule) {
    return nextRuleRun(rule, currentDate);
  }
  try {
    const interval = cronParser.parse(schedule, {
      tz: timezone,
      currentDate,
    });
    return interval.next().toDate();
  } catch (error) {
    logger.error("Failed to parse cron schedule", parseError(error), {
      schedule,
      timezone,
    });
    return null;
  }
}

/** The next runs, for a preview and for the distance between two of them. */
export function upcomingRuns(
  schedule: string,
  count: number,
  timezone: string,
  from: Date,
): Date[] {
  const runs: Date[] = [];
  const rule = parseRepeatRule(schedule);
  if (rule) {
    for (
      let run = nextRuleRun(rule, from);
      run && runs.length < count;
      run = nextRuleRun(rule, run)
    ) {
      runs.push(run);
    }
    return runs;
  }
  try {
    const expression = cronParser.parse(schedule, {
      tz: timezone,
      currentDate: from,
    });
    while (runs.length < count) {
      runs.push(expression.next().toDate());
    }
  } catch {
    // No cron line, or one that has no further run.
  }
  return runs;
}

/**
 * Shortest gap in minutes between two runs, over the next 200 (enough for any
 * pattern of minutes and hours). Null for what is no schedule or runs once. On
 * UTC clocks: a change of the clock may bring two runs closer.
 */
export function shortestGapMinutes(schedule: string): number | null {
  const rule = parseRepeatRule(schedule);
  const runs = upcomingRuns(
    rule
      ? writeRepeatRule({
          ...rule,
          start: "2026-01-01",
          until: null,
          timeZone: "UTC",
        })
      : schedule,
    200,
    "UTC",
    new Date(Date.UTC(2026, 0, 1)),
  );
  const gaps = runs
    .slice(1)
    .map((run, index) => run.getTime() - (runs[index]?.getTime() ?? 0));
  return gaps.length === 0 ? null : Math.round(Math.min(...gaps) / 60_000);
}

/**
 * The run the queue is waiting for. Pulse reads cron lines in UTC and catches
 * up when a run was missed.
 */
export function getCronQueueExecutionTime(
  task: Parameters<typeof catchUpFrom>[0],
  now: Date,
  logger: EndpointLogger,
): Date | null {
  const schedule = scheduleOf(task);
  if (schedule === "manual") {
    return null;
  }
  const anchor = catchUpFrom(task);
  const scheduled = calculateNextExecutionTime(
    schedule,
    "UTC",
    logger,
    anchor ?? now,
  );
  // Pulse picks up never-run recurring jobs as soon as it sees them.
  return scheduled && (anchor ? scheduled : now);
}

/**
 * Check if a cron task is due to run based on its schedule.
 *
 * Catch-up semantics: a task is due when a scheduled occurrence has elapsed
 * since it last ran (the most recent scheduled fire time is strictly after
 * `lastExecutedAt`). This is drift- and restart-proof — a missed tick is picked
 * up on the very next pulse instead of being lost for the whole period.
 *
 * Why not a fixed window: the old implementation only returned true inside a
 * 60-second window after each scheduled time. The pulse runner sleeps AFTER
 * each cycle, so pulse start times drift relative to the wall clock. An
 * every-minute task has a due window every minute and is always caught, but an
 * hourly/daily task has a single 60s window per period — any drift, GC pause or
 * slow pulse that misses that window silently skips the entire period. That is
 * why `finance-balances-hourly` missed ~14h overnight while `db-health` ran
 * every minute.
 *
 * - `lastExecutedAt` null (never ran) → due now: catch-up on first boot / after
 *   a task is created, exactly once (the run stamps `lastExecutedAt`).
 * - Within the same scheduled period after a run → not due (no double-fire).
 * - `firstRunAnchor` set (runOnce tasks pass their `createdAt`) and never ran →
 *   due only once a scheduled occurrence has elapsed AFTER the anchor. A
 *   runOnce task means "fire once at the next scheduled time", so it must not
 *   take the never-ran catch-up path: that fired the one-shot newsletter blast
 *   10s after boot instead of at its 08:00 UTC slot.
 */
interface ParsedUtc5FieldCron {
  minutes: Uint8Array;
  hours: Uint8Array;
  daysOfMonth: Uint8Array;
  months: Uint8Array;
  daysOfWeek: Uint8Array;
  maxMinute: number;
  maxHour: number;
}

const MAX_CACHED_UTC_CRON_SCHEDULES = 512;
const parsedUtc5FieldCache = new Map<string, ParsedUtc5FieldCron | null>();
const NUMERIC_CRON_FIELD_RE = /^[\d,*/-]+$/;
const MAX_BACKWARD_DAYS = 1462;

function parseCronField(
  raw: string,
  min: number,
  max: number,
  normalizeValue?: (value: number) => number,
): Uint8Array | null {
  if (!NUMERIC_CRON_FIELD_RE.test(raw)) {
    return null;
  }
  const size = normalizeValue ? 7 : max + 1;
  const table = new Uint8Array(size);
  let matched = 0;

  for (const part of raw.split(",")) {
    if (!part) {
      return null;
    }
    const slashParts = part.split("/");
    if (slashParts.length > 2) {
      return null;
    }
    const base = slashParts[0];
    const stepRaw = slashParts[1];
    let step = 1;
    if (stepRaw !== undefined) {
      if (!/^\d+$/.test(stepRaw)) {
        return null;
      }
      step = Number(stepRaw);
      if (step < 1) {
        return null;
      }
    }

    let rangeStart: number;
    let rangeEnd: number;
    if (base === "*") {
      rangeStart = min;
      rangeEnd = max;
    } else if (base.includes("-")) {
      const dashParts = base.split("-");
      if (
        dashParts.length !== 2 ||
        !/^\d+$/.test(dashParts[0]) ||
        !/^\d+$/.test(dashParts[1])
      ) {
        return null;
      }
      rangeStart = Number(dashParts[0]);
      rangeEnd = Number(dashParts[1]);
      if (rangeStart < min || rangeEnd > max || rangeStart > rangeEnd) {
        return null;
      }
    } else {
      if (!/^\d+$/.test(base)) {
        return null;
      }
      rangeStart = Number(base);
      if (rangeStart < min || rangeStart > max) {
        return null;
      }
      rangeEnd = stepRaw !== undefined ? max : rangeStart;
    }

    for (let value = rangeStart; value <= rangeEnd; value += step) {
      const idx = normalizeValue ? normalizeValue(value) : value;
      if (table[idx] === 0) {
        table[idx] = 1;
        matched += 1;
      }
    }
  }

  return matched > 0 ? table : null;
}

function highestEnabled(table: Uint8Array, start: number, min: number): number {
  for (let i = start; i >= min; i -= 1) {
    if (table[i] === 1) {
      return i;
    }
  }
  return -1;
}

function parseUtc5FieldCron(schedule: string): ParsedUtc5FieldCron | null {
  const cached = parsedUtc5FieldCache.get(schedule);
  if (cached !== undefined) {
    return cached;
  }

  const parts = schedule.trim().split(/\s+/);
  let parsed: ParsedUtc5FieldCron | null = null;
  if (parts.length === 5 && (parts[2] === "*" || parts[4] === "*")) {
    const minutes = parseCronField(parts[0], 0, 59);
    const hours = parseCronField(parts[1], 0, 23);
    const daysOfMonth = parseCronField(parts[2], 1, 31);
    const months = parseCronField(parts[3], 1, 12);
    const daysOfWeek = parseCronField(parts[4], 0, 7, (value) =>
      value === 7 ? 0 : value,
    );
    if (minutes && hours && daysOfMonth && months && daysOfWeek) {
      const maxMinute = highestEnabled(minutes, 59, 0);
      const maxHour = highestEnabled(hours, 23, 0);
      if (maxMinute >= 0 && maxHour >= 0) {
        parsed = {
          minutes,
          hours,
          daysOfMonth,
          months,
          daysOfWeek,
          maxMinute,
          maxHour,
        };
      }
    }
  }

  if (parsedUtc5FieldCache.size >= MAX_CACHED_UTC_CRON_SCHEDULES) {
    parsedUtc5FieldCache.clear();
  }
  parsedUtc5FieldCache.set(schedule, parsed);
  return parsed;
}

function daysInUtcMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/**
 * Pure-UTC equivalent of `cronParser.parse(schedule, { tz: "UTC", currentDate: now }).prev().toDate()`
 * for standard 5-field numeric cron expressions. Avoids allocating Luxon
 * DateTime instances across ~50 tasks on every pulse tick.
 */
function findPrevUtc5FieldExecutionMs(
  parsed: ParsedUtc5FieldCron,
  now: Date,
): number | null {
  const nowMs = now.getTime();
  if (!Number.isFinite(nowMs)) {
    return null;
  }
  // cron-parser's prev() is strictly earlier than currentDate.
  const startMinute = Math.floor((nowMs - 1) / 60_000);
  const cursor = new Date(startMinute * 60_000);
  let year = cursor.getUTCFullYear();
  let month = cursor.getUTCMonth() + 1;
  let day = cursor.getUTCDate();
  let hour = cursor.getUTCHours();
  let minute = cursor.getUTCMinutes();

  for (let steps = 0; steps < MAX_BACKWARD_DAYS; steps += 1) {
    if (parsed.months[month] !== 1) {
      month -= 1;
      if (month < 1) {
        month = 12;
        year -= 1;
      }
      day = daysInUtcMonth(year, month);
      hour = parsed.maxHour;
      minute = parsed.maxMinute;
      continue;
    }

    const dow = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
    if (parsed.daysOfMonth[day] === 1 && parsed.daysOfWeek[dow] === 1) {
      if (parsed.hours[hour] === 1) {
        const matchedMinute = highestEnabled(parsed.minutes, minute, 0);
        if (matchedMinute >= 0) {
          return Date.UTC(year, month - 1, day, hour, matchedMinute, 0, 0);
        }
      }
      const matchedHour = highestEnabled(parsed.hours, hour - 1, 0);
      if (matchedHour >= 0) {
        return Date.UTC(
          year,
          month - 1,
          day,
          matchedHour,
          parsed.maxMinute,
          0,
          0,
        );
      }
    }

    day -= 1;
    if (day < 1) {
      month -= 1;
      if (month < 1) {
        month = 12;
        year -= 1;
      }
      day = daysInUtcMonth(year, month);
    }
    hour = parsed.maxHour;
    minute = parsed.maxMinute;
  }

  return null;
}

/** The last run before the moment. Null for a schedule without one. */
export function previousSlot(
  schedule: string,
  now: Date,
  timezone = "UTC",
): Date | null {
  const rule = parseRepeatRule(schedule);
  if (rule) {
    return previousRuleRun(rule, now);
  }
  try {
    const parsed = timezone === "UTC" ? parseUtc5FieldCron(schedule) : null;
    const previous = parsed ? findPrevUtc5FieldExecutionMs(parsed, now) : null;
    return previous === null
      ? cronParser
          .parse(schedule, { tz: timezone, currentDate: now })
          .prev()
          .toDate()
      : new Date(previous);
  } catch {
    return null;
  }
}

/** The run the scheduler is at now, in the zone it reads cron lines in. */
export function previousCronSlot(
  logger: EndpointLogger,
  schedule: string,
  now: Date,
): Date | null {
  if (schedule === "manual") {
    return null;
  }
  const slot = previousSlot(schedule, now);
  if (!slot && !parseRepeatRule(schedule)) {
    logger.error("Failed to check if cron task is due", { schedule });
  }
  return slot;
}

export function isCronTaskDue(
  logger: EndpointLogger,
  schedule: string,
  currentDate?: Date,
  lastExecutedAt?: Date | null,
  firstRunAnchor?: Date | null,
): boolean {
  const slot = previousCronSlot(logger, schedule, currentDate ?? new Date());
  const anchor = lastExecutedAt ?? firstRunAnchor;
  return slot !== null && (!anchor || slot > anchor);
}
