import "server-only";

import {
  CRON_SCHEDULES,
  HISTORY_INTERVALS,
  TASK_TIMEOUTS,
} from "next-vibe/tasks/constants";
import { CronTaskPriority, TaskCategory } from "next-vibe/tasks/enum";
import { createCronTask, type Task } from "next-vibe/tasks/unified-runner/types";

import definitions from "./definition";
import { isTheaQuotaAlertEnabled } from "./environment";
import { tools } from "./route";

const freeTierQuotaAlertTask = createCronTask(definitions.POST, tools.POST, {
  id: "free-tier-quota-alert",
  name: "quotaAlertTitle",
  description: "description",
  schedule: CRON_SCHEDULES.EVERY_5_MINUTES,
  category: TaskCategory.MAINTENANCE,
  enabled: isTheaQuotaAlertEnabled(),
  hidden: true,
  priority: CronTaskPriority.LOW,
  timeout: TASK_TIMEOUTS.SHORT,
  historyInterval: HISTORY_INTERVALS.EVERY_HOUR,
  taskInput: undefined,
});

export const tasks: Task[] = [freeTierQuotaAlertTask];
export default tasks;
