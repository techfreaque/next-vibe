import "server-only";

import { CRON_SCHEDULES, TASK_TIMEOUTS } from "next-vibe/tasks/constants";
import { CronTaskPriority, TaskCategory } from "next-vibe/tasks/enum";
import {
  createCronTask,
  type Task,
} from "next-vibe/tasks/unified-runner/types";

import endpoint from "./definition";
import { tools } from "./route";

export const tasks: Task[] = [
  createCronTask(endpoint.POST, tools.POST, {
    id: "finance-supplier-costs",
    name: "title",
    description: "description",
    schedule: CRON_SCHEDULES.DAILY_6AM,
    category: TaskCategory.SYSTEM,
    enabled: false,
    hidden: true,
    priority: CronTaskPriority.LOW,
    timeout: TASK_TIMEOUTS.LONG,
    taskInput: { dryRun: true, scanMailbox: true, limit: 25 },
  }),
];
export default tasks;
