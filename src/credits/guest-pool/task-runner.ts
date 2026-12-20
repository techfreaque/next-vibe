import "server-only";

import { setTimeout } from "node:timers/promises";

import { parseError } from "next-vibe/core/utils/parse-error";
import { CronTaskPriority, TaskCategory } from "next-vibe/tasks/enum";
import type { TaskRunner } from "next-vibe/tasks/unified-runner/types";

const INTERVAL_MS = 60_000;

const guestPoolMaintenanceRunner: TaskRunner<string> = {
  type: "task-runner",
  name: "guest-pool-maintenance",
  description: "Guest credit pool maintenance",
  category: TaskCategory.MAINTENANCE,
  enabled: true,
  priority: CronTaskPriority.LOW,
  async run({ logger, signal }) {
    const { maintainGuestPools } = await import("./repository");
    while (!signal.aborted) {
      const started = Date.now();
      try {
        await maintainGuestPools(signal);
      } catch (error) {
        logger.error("Guest pool maintenance failed", parseError(error));
      }
      try {
        await setTimeout(
          Math.max(0, INTERVAL_MS - (Date.now() - started)),
          undefined,
          { signal },
        );
      } catch (error) {
        if (!signal.aborted) {
          logger.error(
            "Guest pool maintenance timer failed",
            parseError(error),
          );
        }
        return;
      }
    }
  },
};

export const taskRunners: TaskRunner<string>[] = [guestPoolMaintenanceRunner];
export default taskRunners;
