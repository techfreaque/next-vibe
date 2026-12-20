/**
 * Storage Purge Cron Task
 * Every 15 minutes, delete files in queued thread namespaces and files named
 * by the owner index. The off-peak audit checks the completed owner batches
 * together for files that were missed. Jobs only exist after the DB deletion
 * commits, so these tasks can run on every instance.
 */

import "server-only";

import {
  CRON_SCHEDULE_HELPERS,
  HISTORY_INTERVALS,
  TASK_TIMEOUTS,
} from "next-vibe/tasks/constants";
import { CronTaskPriority, TaskCategory } from "next-vibe/tasks/enum";
import {
  createCronTask,
  type Task,
} from "next-vibe/tasks/unified-runner/types";

import {
  STORAGE_PURGE_OWNER_AUDIT_HOUR_UTC,
  STORAGE_PURGE_OWNER_AUDIT_MINUTE,
  STORAGE_PURGE_OWNER_AUDIT_TASK_ID,
  STORAGE_PURGE_TASK_ID,
} from "./constants";
import definitions from "./definition";
import { tools } from "./route";

const storagePurgeTask = createCronTask(definitions.POST, tools.POST, {
  id: STORAGE_PURGE_TASK_ID,
  name: "task.name",
  description: "task.description",
  schedule: CRON_SCHEDULE_HELPERS.everyMinutesFrom(15, 12),
  category: TaskCategory.MAINTENANCE,
  enabled: true,
  hidden: true,
  priority: CronTaskPriority.LOW,
  timeout: TASK_TIMEOUTS.LONG,
  // Mostly empty-queue runs; failures are always recorded.
  historyInterval: HISTORY_INTERVALS.EVERY_HOUR,
  taskInput: {
    dryRun: false,
  },
});

// 2026-12-20: The orchestrator decides when to retire this audit after
// seven consecutive days with zero owner-index misses from this date.
const storagePurgeOwnerAuditTask = createCronTask(
  definitions.POST,
  tools.POST,
  {
    id: STORAGE_PURGE_OWNER_AUDIT_TASK_ID,
    name: "task.auditName",
    description: "task.auditDescription",
    schedule: CRON_SCHEDULE_HELPERS.dailyAt(
      STORAGE_PURGE_OWNER_AUDIT_HOUR_UTC,
      STORAGE_PURGE_OWNER_AUDIT_MINUTE,
    ),
    category: TaskCategory.MAINTENANCE,
    enabled: true,
    hidden: true,
    priority: CronTaskPriority.LOW,
    timeout: TASK_TIMEOUTS.LONG,
    taskInput: {
      dryRun: false,
      auditOwnerIndex: true,
    },
  },
);

export const tasks: Task[] = [storagePurgeTask, storagePurgeOwnerAuditTask];
export default tasks;
