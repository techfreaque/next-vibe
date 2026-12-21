/**
 * Hourly geo refresh, including monthly ASN releases, current network feeds
 * and a bounded country backfill. The repository retains last-good snapshots.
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

import { GEO_UPDATE_CRON_ID } from "./constants";
import definitions from "./definition";
import { tools } from "./route";

const geoUpdateTask = createCronTask(definitions.POST, tools.POST, {
  id: GEO_UPDATE_CRON_ID,
  name: "update.post.title",
  description: "update.task.description",
  schedule: CRON_SCHEDULE_HELPERS.hourlyAt(17),
  category: TaskCategory.MAINTENANCE,
  enabled: true,
  hidden: true,
  priority: CronTaskPriority.LOW,
  timeout: TASK_TIMEOUTS.MEDIUM,
  historyInterval: 24 * 60 * 60 * 1000,
  taskInput: { force: false },
});

export const tasks: Task[] = [geoUpdateTask];
export default tasks;
