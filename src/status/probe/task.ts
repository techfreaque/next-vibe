/**
 * Status probe cron: every 5 minutes. Database reads and one insert only, no
 * external calls.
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

import definitions from "./definition";
import { tools } from "./route";

const statusProbeTask = createCronTask(definitions.POST, tools.POST, {
  id: "status-probe",
  name: "probe.title",
  description: "probe.taskDescription",
  schedule: CRON_SCHEDULE_HELPERS.everyMinutesFrom(5, 2),
  category: TaskCategory.MONITORING,
  enabled: true,
  hidden: true,
  priority: CronTaskPriority.MEDIUM,
  timeout: TASK_TIMEOUTS.SHORT,
  taskInput: { dryRun: false },
});

export const tasks: Task[] = [statusProbeTask];
export default tasks;
