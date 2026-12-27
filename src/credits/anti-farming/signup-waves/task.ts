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

import definitions from "./definition";
import { tools } from "./route";

/** Older waves are only pooled by hand, with a longer look-back. */
const signupWavesTask = createCronTask(definitions.POST, tools.POST, {
  id: "signup-waves",
  name: "title",
  description: "description",
  schedule: CRON_SCHEDULE_HELPERS.everyMinutesFrom(15, 7),
  category: TaskCategory.MAINTENANCE,
  enabled: true,
  hidden: true,
  priority: CronTaskPriority.LOW,
  timeout: TASK_TIMEOUTS.SHORT,
  historyInterval: HISTORY_INTERVALS.EVERY_HOUR,
  taskInput: { dryRun: false, lookbackDays: 2 },
});

export const tasks: Task[] = [signupWavesTask];
export default tasks;
