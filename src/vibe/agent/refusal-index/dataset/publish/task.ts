/**
 * Daily release of the open dataset. A finished benchmark run publishes at
 * once; this run catches every other change and repairs a failed release.
 * Without HUGGINGFACE_DATASET_REPO and HUGGINGFACE_DATASET_TOKEN it does nothing.
 */

import "server-only";

import { coreEnv } from "next-vibe/core/env";
import { Environment } from "next-vibe/env/env-util";
import { HISTORY_INTERVALS, TASK_TIMEOUTS } from "next-vibe/tasks/constants";
import { CronTaskPriority, TaskCategory } from "next-vibe/tasks/enum";
import {
  createCronTask,
  type Task,
} from "next-vibe/tasks/unified-runner/types";

import {
  REFUSAL_DATASET_CRON_ID,
  REFUSAL_DATASET_CRON_SCHEDULE,
} from "../constants";
import definitions from "./definition";
import { tools } from "./route";

const refusalDatasetTask = createCronTask(definitions.POST, tools.POST, {
  id: REFUSAL_DATASET_CRON_ID,
  name: "dataset.publish.title" as const,
  description: "dataset.publish.description" as const,
  schedule: REFUSAL_DATASET_CRON_SCHEDULE,
  category: TaskCategory.MAINTENANCE,
  enabled:
    coreEnv.NODE_ENV === Environment.PRODUCTION && !coreEnv.IS_PREVIEW_MODE,
  priority: CronTaskPriority.LOW,
  timeout: TASK_TIMEOUTS.MEDIUM,
  historyInterval: HISTORY_INTERVALS.EVERY_RUN,
  taskInput: { dryRun: false },
});

export const tasks: Task[] = [refusalDatasetTask];
export default tasks;
