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

export const tasks: Task[] = [
  createCronTask(definition.POST, tools.POST, {
    id: "supplier-bill-vat-corrections",
    name: "overdue.title",
    description: "overdue.description",
    schedule: CRON_SCHEDULE_HELPERS.dailyAt(4, 23),
    category: TaskCategory.SYSTEM,
    enabled: true,
    hidden: false,
    priority: CronTaskPriority.MEDIUM,
    timeout: TASK_TIMEOUTS.MEDIUM,
    taskInput: undefined,
  }),
];

export default tasks;
