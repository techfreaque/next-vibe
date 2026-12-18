import { CronExpressionParser } from "cron-parser";

/** Legacy minute-0 default schedules replaced by off-zero staggered slots. */
export const LEGACY_DREAM_DEFAULT_SCHEDULE = "0 2 * * *";
export const LEGACY_AUTOPILOT_DEFAULT_SCHEDULE = "0 8 * * 1-5";
export const LEGACY_MAMA_DEFAULT_SCHEDULE = "0 */4 * * *";

/**
 * Safe minute range for staggered user pulse schedules: avoids the top-of-hour
 * hypervisor CPU-steal window (:00..:04) and trailing rollover (:55..:59).
 */
const STAGGERED_MINUTE_MIN = 5;
const STAGGERED_MINUTE_SPAN = 50; // 5..54 inclusive

/** Default cron schedule for Dreaming: 2:17 AM UTC every night (off minute 0). */
export const DREAM_DEFAULT_SCHEDULE = "17 2 * * *";

/** Default cron schedule for Autopilot: 8:23 AM UTC weekdays (off minute 0). */
export const AUTOPILOT_DEFAULT_SCHEDULE = "23 8 * * 1-5";

/** Default cron schedule for Mama heartbeat: every 4 hours at :19 (off minute 0). */
export const MAMA_DEFAULT_SCHEDULE = "19 */4 * * *";

/**
 * Deterministic off-zero minute (5..54) derived from a user ID so users on
 * default schedules never pile onto minute 0 or onto each other.
 */
export function staggeredDefaultMinute(userId: string): number {
  let hash = 2166136261;
  for (let i = 0; i < userId.length; i++) {
    hash ^= userId.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return STAGGERED_MINUTE_MIN + ((hash >>> 0) % STAGGERED_MINUTE_SPAN);
}

/** Deterministic per-user default Dreaming schedule in the 02:05..02:54 UTC window. */
export function defaultDreamerScheduleForUser(userId: string): string {
  return `${staggeredDefaultMinute(userId)} 2 * * *`;
}

/** Deterministic per-user default Autopilot schedule in the 08:05..08:54 UTC weekday window. */
export function defaultAutopilotScheduleForUser(userId: string): string {
  return `${staggeredDefaultMinute(userId)} 8 * * 1-5`;
}

/**
 * Get the current UTC offset in hours for an IANA timezone.
 * Positive = ahead of UTC (e.g. +2 for Europe/Warsaw), negative = behind.
 */
function getUtcOffsetHours(timezone: string): number {
  const now = new Date();
  // Format a date in the target timezone and compare to UTC
  const utcStr = now.toLocaleString("en-US", { timeZone: "UTC" });
  const tzStr = now.toLocaleString("en-US", { timeZone: timezone });
  const utcDate = new Date(utcStr);
  const tzDate = new Date(tzStr);
  return Math.round((tzDate.getTime() - utcDate.getTime()) / 3_600_000);
}

/**
 * Generate a random cron schedule for Dreaming, adjusted to the user's timezone.
 * Fires at a random minute (5..54, avoiding the :00..:04 window) within a random
 * hour in the 1–4 AM local window (UTC). Spreads users across the window to
 * avoid server spikes.
 */
export function generateRandomDreamerSchedule(timezone: string): string {
  const minute =
    STAGGERED_MINUTE_MIN + Math.floor(Math.random() * STAGGERED_MINUTE_SPAN);
  // Local window: 1–4 AM
  const localHour = 1 + Math.floor(Math.random() * 4); // 1, 2, 3, or 4
  const utcOffset = getUtcOffsetHours(timezone);
  const utcHour = (((localHour - utcOffset) % 24) + 24) % 24;
  return `${minute} ${utcHour} * * *`;
}

/**
 * Generate a random cron schedule for Autopilot, adjusted to the user's timezone.
 * Fires at a random minute (5..54, avoiding the :00..:04 window) within a random
 * hour in the 8–11 AM local window, weekdays only (UTC). Spreads users across
 * the window to avoid server spikes.
 */
export function generateRandomAutopilotSchedule(timezone: string): string {
  const minute =
    STAGGERED_MINUTE_MIN + Math.floor(Math.random() * STAGGERED_MINUTE_SPAN);
  // Local window: 8–11 AM
  const localHour = 8 + Math.floor(Math.random() * 4); // 8, 9, 10, or 11
  const utcOffset = getUtcOffsetHours(timezone);
  const utcHour = (((localHour - utcOffset) % 24) + 24) % 24;
  return `${minute} ${utcHour} * * 1-5`;
}

/** Max model steps per Dreaming session (ai-run maxTurns). */
export const DREAM_MAX_TURNS = 10;

/** Max model steps per Autopilot session (ai-run maxTurns). */
export const AUTOPILOT_MAX_TURNS = 12;

/**
 * Shortest gap allowed between two scheduled runs of a pulse task (Dreaming,
 * Autopilot, Mama). Each run is a billed AI session. The settings picker used
 * to offer "every minute" here; one customer's Dreaming ran 169 times in 16
 * hours on 2026-11-30/12-01 until the wallet was empty, and it still wakes
 * every minute to refuse on credits.
 */
export const PULSE_MIN_INTERVAL_MINUTES = 60;

/**
 * Shortest gap in minutes between consecutive runs of a cron schedule, taken
 * over its next 200 occurrences (enough to cover any minute/hour pattern; a
 * daily schedule returns 1440). Null when the expression does not parse.
 */
export function shortestCronGapMinutes(schedule: string): number | null {
  try {
    const interval = CronExpressionParser.parse(schedule, {
      tz: "UTC",
      currentDate: new Date(Date.UTC(2026, 0, 1)),
    });
    let previous = interval.next().getTime();
    let shortest = Number.POSITIVE_INFINITY;
    for (let i = 0; i < 200; i++) {
      const next = interval.next().getTime();
      shortest = Math.min(shortest, next - previous);
      previous = next;
    }
    return Math.round(shortest / 60_000);
  } catch {
    return null;
  }
}

/** True when a pulse schedule would start AI sessions more often than allowed. */
export function isPulseScheduleTooFrequent(schedule: string): boolean {
  const gap = shortestCronGapMinutes(schedule);
  return gap !== null && gap < PULSE_MIN_INTERVAL_MINUTES;
}
