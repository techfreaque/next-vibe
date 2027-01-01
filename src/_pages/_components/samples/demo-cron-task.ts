import type cronTasksDefinitions from "next-vibe/tasks/cron/tasks/definition";
import { CronTaskPriority, TaskOutputMode } from "next-vibe/tasks/enum";

type CronTaskRow =
  (typeof cronTasksDefinitions.GET)["types"]["ResponseOutput"]["tasks"][number];

/** One scheduled task as the task list returns it, for sample data. */
export function mkCronTaskRow(params: {
  id: string;
  routeId: string;
  displayName: string;
  schedule: string;
  category: CronTaskRow["category"];
  lastExecutedAt: string;
  nextExecutionAt: string;
  lastExecutionStatus: CronTaskRow["lastExecutionStatus"];
  lastExecutionError: string | null;
  executionCount: number;
  consecutiveFailures: number;
  errorCount: number;
}): CronTaskRow {
  const createdAt = new Date("2026-01-12T10:00:00Z");
  return {
    id: params.id,
    shortId: params.id,
    routeId: params.routeId,
    displayName: params.displayName,
    description: null,
    version: "1",
    category: params.category,
    schedule: params.schedule,
    timezone: "UTC",
    enabled: true,
    hidden: false,
    priority: CronTaskPriority.MEDIUM,
    timeout: 300000,
    retries: 3,
    retryDelay: 5000,
    outputMode: TaskOutputMode.NOTIFY_ON_FAILURE,
    owner: { type: "system" },
    lastExecutedAt: params.lastExecutedAt,
    lastExecutionStatus: params.lastExecutionStatus,
    lastExecutionError: params.lastExecutionError,
    lastExecutionDuration: 1200,
    nextExecutionAt: params.nextExecutionAt,
    executionCount: params.executionCount,
    consecutiveFailures: params.consecutiveFailures,
    successCount: params.executionCount - params.errorCount,
    errorCount: params.errorCount,
    averageExecutionTime: 1100,
    taskInput: {},
    runOnce: false,
    notificationTargets: [],
    targetInstance: null,
    tags: [],
    createdAt,
    updatedAt: createdAt,
  };
}
