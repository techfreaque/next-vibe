/**
 * Pulse schedule frequency floor (server-side write check).
 *
 * Separate from ./constants so readers of the pulse defaults (the settings
 * client repository, the threads page) do not load cron-parser and luxon.
 */

import { CronExpressionParser } from "cron-parser";

import { PULSE_MIN_INTERVAL_MINUTES } from "./constants";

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
