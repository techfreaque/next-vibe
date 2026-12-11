/**
 * Platform catalog sync - Cron task
 * Daily: the product catalog follows the plan and pack pricing config, so a
 * price change or a retired pack reaches Products, Sales, POS and invoices
 * without anyone typing it in. Idempotent by SKU.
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

import platformSyncDefinition from "./definition";
import { tools } from "./route";

const platformCatalogSyncTask = createCronTask(
  platformSyncDefinition.POST,
  tools.POST,
  {
    id: "products-platform-catalog-sync",
    name: "post.title",
    description: "task.description",
    schedule: CRON_SCHEDULE_HELPERS.dailyAt(5, 23),
    category: TaskCategory.MAINTENANCE,
    enabled: true,
    hidden: true,
    priority: CronTaskPriority.LOW,
    timeout: TASK_TIMEOUTS.SHORT,
    taskInput: undefined,
  },
);

export const tasks: Task[] = [platformCatalogSyncTask];
export default tasks;
