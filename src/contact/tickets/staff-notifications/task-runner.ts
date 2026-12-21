import "server-only";

import { setTimeout } from "node:timers/promises";

import { coreEnv } from "next-vibe/core/env";
import { parseError } from "next-vibe/core/utils/parse-error";
import { Environment } from "next-vibe/env/env-util";
import { CronTaskPriority, TaskCategory } from "next-vibe/tasks/enum";
import type { TaskRunner } from "next-vibe/tasks/unified-runner/types";

const staffNotificationRunner: TaskRunner<string> = {
  type: "task-runner",
  name: "support-staff-notifications",
  description: "support-staff-notifications",
  category: TaskCategory.SYSTEM,
  enabled:
    coreEnv.NODE_ENV === Environment.PRODUCTION && !coreEnv.IS_PREVIEW_MODE,
  priority: CronTaskPriority.MEDIUM,
  async run({ logger, signal, cronUser }) {
    const { processStaffNotifications } = await import("./repository");
    while (!signal.aborted) {
      try {
        await processStaffNotifications(cronUser, logger, signal);
      } catch (error) {
        logger.error(
          "Staff notification outbox processing failed",
          parseError(error),
        );
      }
      try {
        await setTimeout(60_000, undefined, { signal });
      } catch (error) {
        if (!signal.aborted) {
          logger.error(
            "Staff notification outbox timer failed",
            parseError(error),
          );
        }
        return;
      }
    }
  },
};

export const taskRunners: TaskRunner<string>[] = [staffNotificationRunner];
export default taskRunners;
