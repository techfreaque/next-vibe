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

import definition from "./definition";
import { tools } from "./route";

/**
 * Daily cron task for accruals, deferrals, and recurring journal schedules.
 * Safe opt-in: strictly processes ONLY ACTIVE schedules with `autoPost = true`
 * on active companies.
 */
export const tasks: Task[] = [
  createCronTask(definition.POST, tools.POST, {
    id: "journal-accruals-runner",
    name: "cron.name",
    description: "cron.description",
    category: TaskCategory.SYSTEM,
    schedule: CRON_SCHEDULE_HELPERS.dailyAt(6, 43),
    enabled: true,
    hidden: false,
    priority: CronTaskPriority.MEDIUM,
    timeout: TASK_TIMEOUTS.LONG,
    taskInput: { dryRun: false },
  }),
];

export default tasks;
