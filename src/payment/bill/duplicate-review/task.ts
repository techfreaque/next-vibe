import "server-only";

import {
  CRON_SCHEDULES,
  HISTORY_INTERVALS,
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
    id: "supplier-bill-duplicate-review",
    name: "duplicates.scheduled",
    description: "duplicates.scheduleDescription",
    schedule: CRON_SCHEDULES.EVERY_5_MINUTES,
    category: TaskCategory.SYSTEM,
    enabled: true,
    hidden: true,
    historyInterval: HISTORY_INTERVALS.EVERY_HOUR,
    priority: CronTaskPriority.LOW,
    timeout: TASK_TIMEOUTS.MEDIUM,
    taskInput: undefined,
  }),
];

export default tasks;
