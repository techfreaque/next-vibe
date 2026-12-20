/** Schedule the next bounded batch of historical Whop payment assessments. */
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

import { isFinanceProductionInstance } from "@/finance/env";

import definitions from "./definition";
import { tools } from "./route";

const backfillTask = createCronTask(definitions.POST, tools.POST, {
  id: "payment-risk-backfill",
  name: "task.name",
  description: "task.description",
  schedule: CRON_SCHEDULE_HELPERS.everyMinutesFrom(5, 2),
  category: TaskCategory.MAINTENANCE,
  enabled: isFinanceProductionInstance,
  hidden: true,
  priority: CronTaskPriority.MEDIUM,
  timeout: TASK_TIMEOUTS.MEDIUM,
  historyInterval: HISTORY_INTERVALS.EVERY_HOUR,
  taskInput: { limit: 20 },
});

export const tasks: Task[] = [backfillTask];
export default tasks;
