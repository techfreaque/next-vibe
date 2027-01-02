/**
 * Pulse schedule frequency floor (server-side write check).
 *
 * Separate from ./constants so readers of the pulse defaults (the settings
 * client repository, the threads page) do not load cron-parser and luxon.
 */

import { shortestGapMinutes } from "next-vibe/tasks/cron-formatter";

import { PULSE_MIN_INTERVAL_MINUTES } from "./constants";

/** True when a pulse schedule would start AI sessions more often than allowed. */
export function isPulseScheduleTooFrequent(schedule: string): boolean {
  const gap = shortestGapMinutes(schedule);
  return gap !== null && gap < PULSE_MIN_INTERVAL_MINUTES;
}
