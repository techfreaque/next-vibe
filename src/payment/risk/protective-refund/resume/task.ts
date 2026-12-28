/**
 * Protective refund resume - Cron Task
 * Every 30 minutes on production: unused-plan pack candidates are decided
 * 24 h after the pack, refunds the provider refused for lack of merchant
 * balance (Whop not_enough_balance) are sent again, and interrupted cases are
 * carried on.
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

import { isFinanceProductionInstance } from "@/finance/env";

import definitions from "./definition";
import { tools } from "./route";

const resumeTask = createCronTask(definitions.POST, tools.POST, {
  id: "payment-protective-refund-resume",
  name: "task.name",
  description: "task.description",
  schedule: CRON_SCHEDULE_HELPERS.everyMinutesFrom(30, 11),
  category: TaskCategory.MAINTENANCE,
  enabled: isFinanceProductionInstance,
  hidden: true,
  priority: CronTaskPriority.MEDIUM,
  timeout: TASK_TIMEOUTS.MEDIUM,
  taskInput: { limit: 20 },
});

export const tasks: Task[] = [resumeTask];
export default tasks;
