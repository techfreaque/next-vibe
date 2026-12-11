/**
 * Support ticket auto-resolve cron: daily sweep that resolves tickets
 * waiting for the customer without an answer for TICKET_AUTO_RESOLVE_DAYS.
 */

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

import { SUPPORT_TICKETS_AUTO_RESOLVE_TASK_ID } from "../constants";
import definitions from "./definition";
import { tools } from "./route";

const supportTicketsAutoResolveTask = createCronTask(
  definitions.POST,
  tools.POST,
  {
    id: SUPPORT_TICKETS_AUTO_RESOLVE_TASK_ID,
    name: "autoResolve.taskName",
    description: "autoResolve.taskDescription",
    schedule: CRON_SCHEDULE_HELPERS.dailyAt(5, 40),
    category: TaskCategory.MAINTENANCE,
    enabled: true,
    hidden: true,
    priority: CronTaskPriority.LOW,
    timeout: TASK_TIMEOUTS.MEDIUM,
    historyInterval: HISTORY_INTERVALS.EVERY_HOUR,
    taskInput: {
      dryRun: false,
    },
  },
);

export const tasks: Task[] = [supportTicketsAutoResolveTask];
export default tasks;
