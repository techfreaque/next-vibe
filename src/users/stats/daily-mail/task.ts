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

/** After the last run of the wave check over the day (signup-waves, :07). */
const signupDailyMailTask = createCronTask(definitions.POST, tools.POST, {
  id: "signup-daily-mail",
  name: "title",
  description: "description",
  schedule: CRON_SCHEDULE_HELPERS.dailyAt(0, 12),
  category: TaskCategory.MAINTENANCE,
  enabled: true,
  hidden: true,
  priority: CronTaskPriority.LOW,
  timeout: TASK_TIMEOUTS.SHORT,
  historyInterval: HISTORY_INTERVALS.EVERY_HOUR,
  taskInput: { send: true },
});

export const tasks: Task[] = [signupDailyMailTask];
export default tasks;
