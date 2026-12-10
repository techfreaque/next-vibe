/**
 * Payment accounting capture retry - Cron Task
 * Every 10 minutes on production: due captures (Whop, Stripe, NOWPayments)
 * are re-run with backoff until the provider ledger has the payment.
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

const captureRetryTask = createCronTask(definitions.POST, tools.POST, {
  id: "payment-accounting-capture-retry",
  name: "task.name",
  description: "task.description",
  schedule: CRON_SCHEDULE_HELPERS.everyMinutesFrom(10, 7),
  category: TaskCategory.MAINTENANCE,
  enabled: isFinanceProductionInstance,
  hidden: true,
  priority: CronTaskPriority.LOW,
  timeout: TASK_TIMEOUTS.MEDIUM,
  taskInput: { limit: 50, dryRun: false },
});

export const tasks: Task[] = [captureRetryTask];
export default tasks;
