/**
 * Storage Purge Cron Task
 * Every 15 minutes, delete files in queued thread namespaces and files named
 * by the owner index. Jobs only exist after the DB deletion commits, so
 * this task can run on every instance.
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

import { STORAGE_PURGE_TASK_ID } from "./constants";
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

export const tasks: Task[] = [storagePurgeTask];
export default tasks;
