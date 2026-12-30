import "server-only";

import { CRON_SCHEDULES, TASK_TIMEOUTS } from "next-vibe/tasks/constants";
import { CronTaskPriority, TaskCategory } from "next-vibe/tasks/enum";
import {
  createCronTask,
  type Task,
} from "next-vibe/tasks/unified-runner/types";

import definitions from "./definition";
import { tools } from "./route";

const newsletterSendTask = createCronTask(definitions.POST, tools.POST, {
  id: "newsletter-send",
  name: "title",
  description: "description",
  schedule: CRON_SCHEDULES.EVERY_MINUTE,
  category: TaskCategory.LEAD_MANAGEMENT,
  // Off until Max releases the first newsletter with it; the row in the
  // database is switched on in the task list. It sends only released ones.
  enabled: false,
  hidden: false,
  priority: CronTaskPriority.LOW,
  timeout: TASK_TIMEOUTS.MEDIUM,
  taskInput: {
    dryRun: false,
    maxPerHour: 600,
    firstHour: 200,
    checkAfter: 200,
    maxBouncePercent: 3,
    maxComplaintPercent: 0.1,
  },
});

export const tasks: Task[] = [newsletterSendTask];

export default tasks;
