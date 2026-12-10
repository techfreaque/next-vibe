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

import { isBillMailboxConfigured } from "../configured";
import definitions from "./definition";
import { tools } from "./route";

export const tasks: Task[] = [
  createCronTask(definitions.POST, tools.POST, {
    id: "system-mailbox-bills-intake",
    name: "syncTitle",
    description: "syncDescription",
    schedule: CRON_SCHEDULE_HELPERS.hourlyAt(53),
    category: TaskCategory.SYSTEM,
    // On when the server is set up for intake; scheduled runs only save drafts
    // with THEA_MAIL_BILLS_UNATTENDED_APPLY=true, otherwise they preview.
    enabled: isBillMailboxConfigured(),
    hidden: true,
    priority: CronTaskPriority.LOW,
    timeout: TASK_TIMEOUTS.MEDIUM,
    taskInput: { dryRun: false, limit: 25 },
  }),
];
export default tasks;
