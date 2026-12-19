/**
 * Idempotency claim cleanup cron task: hourly, so each run deletes about an
 * hour of expired claims in small batches.
 */

import "server-only";

import {
  CRON_SCHEDULE_HELPERS,
  TASK_TIMEOUTS,
} from "next-vibe/tasks/constants";
import { CronTaskPriority, TaskCategory } from "next-vibe/tasks/enum";
import {
  createCronTask,
  type Task,
} from "next-vibe/tasks/unified-runner/types";

import definitions from "./definition";
import { tools } from "./route";

const idempotencyCleanupTask = createCronTask(definitions.POST, tools.POST, {
  id: "idempotency-cleanup",
  name: "cleanup.name",
  description: "cleanup.description",
  schedule: CRON_SCHEDULE_HELPERS.hourlyAt(37),
  category: TaskCategory.MAINTENANCE,
  enabled: true,
  hidden: true,
  priority: CronTaskPriority.LOW,
  timeout: TASK_TIMEOUTS.MEDIUM,
  taskInput: undefined,
});

export const tasks: Task[] = [idempotencyCleanupTask];
export default tasks;
