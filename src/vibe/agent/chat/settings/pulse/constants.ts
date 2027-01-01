/** Legacy minute-0 default schedules replaced by off-zero staggered slots. */
export const LEGACY_AUTOPILOT_DEFAULT_SCHEDULE = "0 8 * * 1-5";
export const LEGACY_MAMA_DEFAULT_SCHEDULE = "0 */4 * * *";

/**
 * Safe minute range for staggered user pulse schedules: avoids the top-of-hour
 * hypervisor CPU-steal window (:00..:04) and trailing rollover (:55..:59).
 */
const STAGGERED_MINUTE_MIN = 5;
const STAGGERED_MINUTE_SPAN = 50; // 5..54 inclusive

/** Default cron schedule for Dreaming: Sunday 2:17 AM UTC (off minute 0). */
export const DREAM_DEFAULT_SCHEDULE = "17 2 * * 0";

/** Default cron schedule for Autopilot: 8:23 AM UTC weekdays (off minute 0). */
export const AUTOPILOT_DEFAULT_SCHEDULE = "23 8 * * 1-5";

/** Default cron schedule for Mama heartbeat: every 4 hours at :19 (off minute 0). */
export const MAMA_DEFAULT_SCHEDULE = "19 */4 * * *";

/** Stable number of a user, to spread default schedules. */
function userHash(userId: string): number {
  let hash = 2166136261;
  for (let i = 0; i < userId.length; i++) {
    hash ^= userId.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * Deterministic off-zero minute (5..54) derived from a user ID so users on
 * default schedules never pile onto minute 0 or onto each other.
 */
export function staggeredDefaultMinute(userId: string): number {
  return STAGGERED_MINUTE_MIN + (userHash(userId) % STAGGERED_MINUTE_SPAN);
}

/** How often Dreaming can be chosen to run, in the order it is offered. */
export const DREAM_CADENCES = ["fewDays", "weekly", "daily"] as const;
export type DreamCadence = (typeof DREAM_CADENCES)[number];

/**
 * The schedule of a choice, at the time of day the current one has. "daily" is
 * written as 0-6: a plain "* * *" at 2 AM is the former default, which the task
 * seed moves to weekly.
 */
export function dreamScheduleFor(
  cadence: DreamCadence,
  current: string,
  userId: string,
): string {
  const kept = /^(\d+) (\d+) /.exec(current);
  const minute = kept?.[1] ?? String(staggeredDefaultMinute(userId));
  const hour = kept?.[2] ?? "2";
  const day = (userHash(userId) >>> 8) % 7;
  const days = {
    fewDays: [day, (day + 3) % 7].toSorted((a, b) => a - b).join(","),
    weekly: String(day),
    daily: "0-6",
  }[cadence];
  return `${minute} ${hour} * * ${days}`;
}

/** Which choice a schedule is. Null: a time of the person's own. */
export function dreamCadenceOf(schedule: string): DreamCadence | null {
  const days = /^\d+ \d+ \* \* (\S+)$/.exec(schedule)?.[1];
  if (days === "*" || days === "0-6") {
    return "daily";
  }
  if (days && /^[0-6]$/.test(days)) {
    return "weekly";
  }
  const pair = days ? /^([0-6]),([0-6])$/.exec(days) : null;
  return pair && [3, 4].includes(Number(pair[2]) - Number(pair[1]))
    ? "fewDays"
    : null;
}

/** A nightly schedule nobody chose: what Dreaming was switched on with before. */
export function isFormerDreamDefault(schedule: string): boolean {
  return /^(0|[5-9]|[1-4]\d|5[0-4]) 2 \* \* \*$/.test(schedule);
}

/** Deterministic per-user default Dreaming schedule: one night a week. */
export function defaultDreamerScheduleForUser(userId: string): string {
  return dreamScheduleFor("weekly", "", userId);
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

/** Default user message to kick off a dreaming session */
export const DREAM_DEFAULT_PROMPT =
  "Run your dreaming session. Reorganize and consolidate the cortex - memories, documents, threads. Leave everything cleaner and more organized.";
