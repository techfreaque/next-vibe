import "server-only";

import {
  CRON_SCHEDULE_HELPERS,
  HISTORY_INTERVALS,
  TASK_TIMEOUTS,
} from "next-vibe/tasks/constants";
import { CronTaskPriority, TaskCategory } from "next-vibe/tasks/enum";
import {
  createCronTask,
  type Task,
} from "next-vibe/tasks/unified-runner/types";

import { isProductionMailer } from "../../system-mailbox/platform-send";
import { warmAlertComposers } from "../kinds";
import definitions from "./definition";
import { tools } from "./route";

export const tasks: Task[] = [
  createCronTask(definitions.POST, tools.POST, {
    id: "alert-cases-check",
    name: "check.title",
    description: "check.description",
    schedule: CRON_SCHEDULE_HELPERS.everyMinutesFrom(5, 4),
    category: TaskCategory.MAINTENANCE,
    enabled: isProductionMailer(),
    hidden: true,
    priority: CronTaskPriority.MEDIUM,
    timeout: TASK_TIMEOUTS.SHORT,
    historyInterval: HISTORY_INTERVALS.EVERY_HOUR,
    taskInput: undefined,
    warmup: warmAlertComposers,
  }),
];
export default tasks;
