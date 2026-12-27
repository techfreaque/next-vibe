/**
 * Renewal reminder cron: hourly. Each Whop plan is mailed once per period,
 * RENEWAL_REMINDER_DAYS before it renews (claim in repository.ts), so the
 * hourly cadence only bounds how late inside that day the mail goes out.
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

const renewalReminderTask = createCronTask(definitions.POST, tools.POST, {
  id: "payment-renewal-reminder",
  name: "run.title",
  description: "run.taskDescription",
  schedule: CRON_SCHEDULE_HELPERS.hourlyAt(29),
  category: TaskCategory.MAINTENANCE,
  enabled: true,
  hidden: true,
  priority: CronTaskPriority.MEDIUM,
  timeout: TASK_TIMEOUTS.MEDIUM,
  // Mails for plans paid once (UPI) are ready but wait for the owner's OK.
  taskInput: { dryRun: false, endingPlans: false },
});

export const tasks: Task[] = [renewalReminderTask];
export default tasks;
