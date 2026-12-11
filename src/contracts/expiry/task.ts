/**
 * Contract expiry cron: daily at 06:23 UTC. Reminds owners before the notice
 * deadline (in-app), renews auto-renewing contracts, expires the rest.
 * Database work only, no mails, no external calls.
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

const contractExpiryTask = createCronTask(definitions.POST, tools.POST, {
  id: "contracts-expiry",
  name: "expiry.title",
  description: "expiry.taskDescription",
  schedule: CRON_SCHEDULE_HELPERS.dailyAt(6, 23),
  category: TaskCategory.MAINTENANCE,
  enabled: true,
  hidden: true,
  priority: CronTaskPriority.MEDIUM,
  timeout: TASK_TIMEOUTS.SHORT,
  taskInput: { dryRun: false },
});

export const tasks: Task[] = [contractExpiryTask];
export default tasks;
