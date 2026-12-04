/**
 * /v1 outcome cleanup cron: daily retention sweep of v1_request_outcomes.
 */

import "server-only";

import { CRON_SCHEDULES, TASK_TIMEOUTS } from "next-vibe/tasks/constants";
import { CronTaskPriority, TaskCategory } from "next-vibe/tasks/enum";
import {
  createCronTask,
  type Task,
} from "next-vibe/tasks/unified-runner/types";

import definitions from "./definition";
import { tools } from "./route";

const apiReliabilityCleanupTask = createCronTask(definitions.POST, tools.POST, {
  id: "api-reliability-cleanup",
  name: "cleanup.taskName",
  description: "cleanup.taskDescription",
  schedule: CRON_SCHEDULES.DAILY_MIDNIGHT,
  category: TaskCategory.MAINTENANCE,
  enabled: true,
  hidden: true,
  priority: CronTaskPriority.LOW,
  timeout: TASK_TIMEOUTS.MEDIUM,
  taskInput: undefined,
});

export const tasks: Task[] = [apiReliabilityCleanupTask];
export default tasks;
