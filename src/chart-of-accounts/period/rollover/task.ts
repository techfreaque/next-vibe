/**
 * Accounting period rollover - Cron Task
 * Daily on every instance that keeps books: the next period is open before the
 * latest one ends.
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

export const tasks: Task[] = [
  createCronTask(definitions.POST, tools.POST, {
    id: "accounting-period-rollover",
    name: "task.name",
    description: "task.description",
    schedule: CRON_SCHEDULE_HELPERS.dailyAt(0, 11),
    category: TaskCategory.MAINTENANCE,
    enabled: true,
    hidden: false,
    priority: CronTaskPriority.MEDIUM,
    timeout: TASK_TIMEOUTS.MEDIUM,
    taskInput: { dryRun: false },
  }),
];

export default tasks;
