import "server-only";

import { and, eq, inArray } from "drizzle-orm";

import type { db } from "../../database";
import { isSparseSchedule } from "../cron-formatter";
import { CronTaskStatus } from "../enum";
import { scheduleOf } from "../schedule/stored";
import {
  cronTaskExecutions,
  type CronTaskRow,
  type NewCronTaskExecution,
} from "./db";
import { STANDBY_TRIGGER } from "./history/constants";

export type TaskTransaction = Parameters<
  Parameters<typeof db.transaction>[0]
>[0];

export function scheduledExecutionId(
  task: CronTaskRow,
  slot: Date | null,
  timezone = "UTC",
): string {
  if (!slot) {
    return crypto.randomUUID();
  }
  return JSON.stringify([
    "scheduled",
    task.id,
    isSparseSchedule(scheduleOf(task), timezone)
      ? slot.toISOString()
      : "latest",
  ]);
}

export async function writeScheduledExecution(
  tx: TaskTransaction,
  execution: NewCronTaskExecution,
): Promise<void> {
  const { executionId, ...fields } = execution;
  await tx
    .insert(cronTaskExecutions)
    .values({ ...fields, executionId })
    .onConflictDoUpdate({
      target: cronTaskExecutions.executionId,
      set: fields,
    });
}

export async function finishAbandonedExecution(
  tx: TaskTransaction,
  execution: NewCronTaskExecution,
  appendLegacy = true,
): Promise<void> {
  const updated = await tx
    .update(cronTaskExecutions)
    .set({
      status: execution.status,
      completedAt: execution.completedAt,
      durationMs: execution.durationMs,
      error: execution.error,
    })
    .where(
      and(
        eq(cronTaskExecutions.taskId, execution.taskId),
        eq(cronTaskExecutions.startedAt, execution.startedAt),
        eq(cronTaskExecutions.status, CronTaskStatus.RUNNING),
        inArray(cronTaskExecutions.triggeredBy, ["pulse", STANDBY_TRIGGER]),
      ),
    )
    .returning({ id: cronTaskExecutions.id });
  if (updated.length === 0 && appendLegacy) {
    await tx.insert(cronTaskExecutions).values(execution);
  }
}
