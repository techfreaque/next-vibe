import "server-only";

import { tasksEnv } from "../env";

/**
 * Second within the minute at which pulses fire. Host CPU steal on our VMs
 * comes in bursts in the first seconds of every minute (measured 2026-12-18
 * per second on both nodes: 12-47% steal at :00-:07, 1-8% in between), and
 * the steal-driven event-loop lag rows cluster there (PFr4sU7LMmsyfvlB at
 * 15:00:03, mHYMrlsI6zWIBITU at 15:00:02). A pulse that drifted onto the
 * minute mark ran every due task inside that burst. Cron schedules have
 * minute resolution, so firing mid-minute changes no due time.
 */
export const PULSE_SECOND_OFFSET_MS = 30_000;

export const MINUTE_MS = 60_000;

/** Several tasks are due every minute, so five minutes without one is a stop. */
export const TASK_SILENCE_MS = 5 * MINUTE_MS;

/** Time between two pulses of the main node. */
export function mainPulseIntervalMs(): number {
  return (tasksEnv.PULSE_INTERVAL_MINUTES ?? 1) * MINUTE_MS;
}

/**
 * How long a task must be overdue before the standby node runs it: the main
 * node's whole pulse interval, plus the time its pulse needs to claim.
 */
export function standbyOverdueMs(mainIntervalMs: number): number {
  return mainIntervalMs + PULSE_SECOND_OFFSET_MS;
}

/**
 * A task this much overdue was left by both nodes: the standby had its turn
 * after the main node, and then the main node had another one.
 */
export function leftByBothNodesMs(mainIntervalMs: number): number {
  return standbyOverdueMs(mainIntervalMs) + mainIntervalMs;
}
