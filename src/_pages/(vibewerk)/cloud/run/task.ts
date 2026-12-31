import "server-only";

import { TASK_TIMEOUTS } from "next-vibe/tasks/constants";
import { CronTaskPriority, TaskCategory } from "next-vibe/tasks/enum";
import {
  createCronTask,
  type Task,
} from "next-vibe/tasks/unified-runner/types";

import definition from "./definition";
import { tools } from "./route";

export const tasks: Task[] = [
  createCronTask(definition.POST, tools.POST, {
    id: "vibewerk-cloud-payments",
    name: "run.cronName",
    description: "run.description",
    category: TaskCategory.SYSTEM,
    schedule: "*/5 * * * *",
    enabled: true,
    hidden: false,
    priority: CronTaskPriority.MEDIUM,
    timeout: TASK_TIMEOUTS.MEDIUM,
    taskInput: undefined,
  }),
];

export default tasks;
