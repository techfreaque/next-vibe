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

import definitions from "./definition";
import { tools } from "./route";

/**
 * Five minutes after each hourly slot opens (off the :00..:04 window every
 * hourly job avoids): mail who asked to be told.
 */
const freeTierCapacityNotifyTask = createCronTask(
  definitions.POST,
  tools.POST,
  {
    id: "free-tier-capacity-notify",
    name: "title",
    description: "description",
    schedule: CRON_SCHEDULE_HELPERS.hourlyAt(5),
    category: TaskCategory.MAINTENANCE,
    enabled: true,
    hidden: true,
    priority: CronTaskPriority.LOW,
    timeout: TASK_TIMEOUTS.SHORT,
    historyInterval: HISTORY_INTERVALS.EVERY_HOUR,
    taskInput: undefined,
  },
);

export const tasks: Task[] = [freeTierCapacityNotifyTask];
export default tasks;
