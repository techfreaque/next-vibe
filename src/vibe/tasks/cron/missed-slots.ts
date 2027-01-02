import "server-only";

import { and, eq, gte, isNull, lt, or } from "drizzle-orm";

import { isSparseSchedule, upcomingRuns } from "../cron-formatter";
import { CronTaskStatus } from "../enum";
import { scheduleOf, scheduleZone } from "../schedule/stored";
import { type CronTaskExecution, cronTaskExecutions, cronTasks } from "./db";
import type { TaskTransaction } from "./scheduled-history";

type SlotOutcome = Pick<CronTaskExecution, "status" | "result">;

export function scheduledWorkMissed(
  outcome: SlotOutcome | undefined,
  scheduledAt: string,
): boolean {
  if (outcome?.status === CronTaskStatus.SKIPPED) {
    return false;
  }
  if (outcome?.status !== CronTaskStatus.COMPLETED) {
    return true;
  }
  if (outcome.result?.skipped !== true) {
    return false;
  }
  const scan = outcome.result.scan;
  // The catalog can reuse a snapshot already produced for this UTC day.
  return !(
    typeof scan === "object" &&
    scan !== null &&
    "scannedAt" in scan &&
    typeof scan.scannedAt === "string" &&
    scan.scannedAt.slice(0, 10) === scheduledAt.slice(0, 10)
  );
}

export async function findMissedScheduledSlots(
  tx: TaskTransaction,
  instanceId: string,
  since: Date,
  until: Date,
): Promise<{ taskId: string; routeId: string; scheduledAt: string }[]> {
  const tasks = await tx
    .select({
      id: cronTasks.id,
      routeId: cronTasks.routeId,
      schedule: cronTasks.schedule,
      repeatRule: cronTasks.repeatRule,
      timezone: cronTasks.timezone,
      validFrom: cronTasks.scheduleValidFrom,
    })
    .from(cronTasks)
    .where(
      and(
        eq(cronTasks.enabled, true),
        eq(cronTasks.runOnce, false),
        lt(cronTasks.scheduleValidFrom, until),
        or(
          isNull(cronTasks.targetInstance),
          eq(cronTasks.targetInstance, instanceId),
        ),
      ),
    );
  const receipts = await tx
    .select({
      taskId: cronTaskExecutions.taskId,
      scheduledAt: cronTaskExecutions.scheduledAt,
      status: cronTaskExecutions.status,
      result: cronTaskExecutions.result,
    })
    .from(cronTaskExecutions)
    .where(
      and(
        gte(cronTaskExecutions.scheduledAt, since),
        lt(cronTaskExecutions.scheduledAt, until),
        eq(cronTaskExecutions.isDryRun, false),
        eq(cronTaskExecutions.isManual, false),
      ),
    );
  const outcomes = new Map(
    receipts.map(({ taskId, scheduledAt, status, result }) => [
      JSON.stringify([taskId, scheduledAt?.toISOString()]),
      { status, result },
    ]),
  );
  const misses = new Map<
    string,
    { taskId: string; routeId: string; scheduledAt: string }
  >();
  for (const task of tasks) {
    const schedule = scheduleOf(task);
    const timezone = scheduleZone(task);
    if (!isSparseSchedule(schedule, timezone)) {
      continue;
    }
    const start = Math.max(since.getTime(), task.validFrom.getTime());
    // At most one run a day, so this many cover the whole span.
    const days = Math.ceil((until.getTime() - start) / 86_400_000) + 1;
    const slots = upcomingRuns(schedule, days, timezone, new Date(start - 1));
    for (const slot of slots) {
      if (slot >= until) {
        break;
      }
      const scheduledAt = slot.toISOString();
      const outcome = outcomes.get(JSON.stringify([task.id, scheduledAt]));
      if (scheduledWorkMissed(outcome, scheduledAt)) {
        const dayKey = JSON.stringify([task.id, scheduledAt.slice(0, 10)]);
        misses.set(dayKey, {
          taskId: task.id,
          routeId: task.routeId,
          scheduledAt,
        });
      }
    }
  }
  return [...misses.values()];
}
