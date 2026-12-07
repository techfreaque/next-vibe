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
 * Daily cron task for automated invoice payment reminders (dunning).
 * Safe to run globally because `runDueInvoiceReminders` strictly skips every
 * company whose default reminder policy has `enabled = false` (default false).
 */
export const tasks: Task[] = [
  createCronTask(definition.POST, tools.POST, {
    id: "invoice-reminders-runner",
    name: "cron.name",
    description: "cron.description",
    category: TaskCategory.SYSTEM,
    schedule: CRON_SCHEDULE_HELPERS.dailyAt(7, 17),
    enabled: true,
    hidden: false,
    priority: CronTaskPriority.MEDIUM,
    timeout: TASK_TIMEOUTS.LONG,
    taskInput: { dryRun: false },
  }),
];

export default tasks;
