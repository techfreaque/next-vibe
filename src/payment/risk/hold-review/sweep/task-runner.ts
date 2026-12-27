import "server-only";

import { setTimeout } from "node:timers/promises";

import { parseError } from "next-vibe/core/utils/parse-error";
import { CronTaskPriority, TaskCategory } from "next-vibe/tasks/enum";
import type { TaskRunner } from "next-vibe/tasks/unified-runner/types";

import { isFinanceProductionInstance } from "@/finance/env";

import { isWhopConfigured } from "../../../providers/whop/config";
import { scopedTranslation } from "./i18n";

const INTERVAL_MS = 60_000;

const whopHoldSweep: TaskRunner<string> = {
  type: "task-runner",
  name: "whop-hold-sweep",
  description: "whop-hold-sweep",
  category: TaskCategory.MAINTENANCE,
  enabled: isFinanceProductionInstance && isWhopConfigured(),
  priority: CronTaskPriority.HIGH,
  async run({ logger, signal, systemLocale }) {
    const { sweepWhopHolds } = await import("./repository");
    const { t } = scopedTranslation.scopedT(systemLocale);
    // The main cron pulse is slower than the authorization recovery target.
    while (!signal.aborted) {
      const started = Date.now();
      try {
        await sweepWhopHolds(
          false,
          logger,
          systemLocale,
          t,
          new Date(started),
          signal,
        );
      } catch (error) {
        logger.error("Whop hold sweep failed", parseError(error));
      }
      try {
        await setTimeout(
          Math.max(0, INTERVAL_MS - (Date.now() - started)),
          undefined,
          {
            signal,
          },
        );
      } catch (error) {
        if (!signal.aborted) {
          logger.error("Whop hold sweep timer failed", parseError(error));
        }
        return;
      }
    }
  },
};

export const taskRunners: TaskRunner<string>[] = [whopHoldSweep];
export default taskRunners;
