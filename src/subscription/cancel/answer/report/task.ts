/** Every five minutes: operator mails for cancellations whose answer is in. */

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
    id: "subscription-cancellation-report",
    name: "report.title",
    description: "report.description",
    schedule: CRON_SCHEDULE_HELPERS.everyMinutesFrom(5, 1),
    category: TaskCategory.MAINTENANCE,
    enabled: true,
    hidden: true,
    priority: CronTaskPriority.MEDIUM,
    timeout: TASK_TIMEOUTS.MEDIUM,
    taskInput: undefined,
  }),
];
export default tasks;
