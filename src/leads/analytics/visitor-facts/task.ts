/**
 * Keeps the visitor facts current: a refresh every ten minutes, and a nightly
 * rebuild for everything that leaves no trace in a timestamp.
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
import { REFRESH_MINUTES } from "./repository";
import { tools } from "./route";

const shared = {
  description: "description",
  category: TaskCategory.MAINTENANCE,
  enabled: true,
  hidden: true,
  priority: CronTaskPriority.LOW,
  timeout: TASK_TIMEOUTS.EXTENDED,
} as const;

export const tasks: Task[] = [
  createCronTask(definitions.POST, tools.POST, {
    ...shared,
    id: "visitor-facts-refresh",
    name: "title",
    schedule: CRON_SCHEDULE_HELPERS.everyMinutesFrom(REFRESH_MINUTES, 4),
    taskInput: { rebuild: false },
  }),
  createCronTask(definitions.POST, tools.POST, {
    ...shared,
    id: "visitor-facts-rebuild",
    name: "rebuild",
    schedule: CRON_SCHEDULE_HELPERS.dailyAt(2, 37),
    taskInput: { rebuild: true },
  }),
];
export default tasks;
