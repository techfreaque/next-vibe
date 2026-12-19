/**
 * Studio Orphan Reaper Cron Task
 * Every 15 minutes: settles Studio generations left queued/running/saving by a
 * process that died mid-run (see repository.ts). The threshold sits past the
 * longest a live run can poll, so a live run is never touched.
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

import {
  STUDIO_ORPHAN_BATCH_SIZE,
  STUDIO_ORPHAN_PROVIDER_RUNNING_CAP_MINUTES,
  STUDIO_ORPHAN_SWEEP_INTERVAL_MINUTES,
  STUDIO_ORPHAN_THRESHOLD_MINUTES,
} from "./constants";
import definitions from "./definition";
import { tools } from "./route";

const studioOrphanReaperTask = createCronTask(definitions.POST, tools.POST, {
  id: "studio-orphan-reaper",
  name: "task.name",
  description: "task.description",
  schedule: CRON_SCHEDULE_HELPERS.everyMinutesFrom(
    STUDIO_ORPHAN_SWEEP_INTERVAL_MINUTES,
    7,
  ),
  category: TaskCategory.MAINTENANCE,
  enabled: true,
  hidden: true,
  priority: CronTaskPriority.MEDIUM,
  timeout: TASK_TIMEOUTS.MEDIUM,
  // A clean sweep is not news; every settled orphan logs its own row.
  historyInterval: 60 * 60 * 1000,
  taskInput: {
    thresholdMinutes: STUDIO_ORPHAN_THRESHOLD_MINUTES,
    providerRunningCapMinutes: STUDIO_ORPHAN_PROVIDER_RUNNING_CAP_MINUTES,
    batchSize: STUDIO_ORPHAN_BATCH_SIZE,
    dryRun: false,
  },
});

export const tasks: Task[] = [studioOrphanReaperTask];
export default tasks;
