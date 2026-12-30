import "server-only";

import { setTimeout } from "node:timers/promises";

import { coreEnv } from "next-vibe/core/env";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { parseError } from "next-vibe/core/utils/parse-error";
import { Environment } from "next-vibe/env/env-util";
import { CronTaskPriority, TaskCategory } from "next-vibe/tasks/enum";
import type { TaskRunner } from "next-vibe/tasks/unified-runner/types";

const waitingMailRunner: TaskRunner<string> = {
  type: "task-runner",
  name: "system-mailbox-waiting-mails",
  description: "system-mailbox-waiting-mails",
  category: TaskCategory.SYSTEM,
  enabled:
    coreEnv.NODE_ENV === Environment.PRODUCTION && !coreEnv.IS_PREVIEW_MODE,
  priority: CronTaskPriority.MEDIUM,
  async run({ logger, signal }) {
    const { SystemMailboxRepository } = await import("../repository");
    const { scopedTranslation } = await import("../i18n");
    const { t } = scopedTranslation.scopedT(defaultLocale);
    while (!signal.aborted) {
      try {
        await SystemMailboxRepository.sendWaiting(logger, t, signal);
      } catch (error) {
        logger.error("Waiting mails could not be sent", parseError(error));
      }
      try {
        await setTimeout(60_000, undefined, { signal });
      } catch {
        return;
      }
    }
  },
};

export const taskRunners: TaskRunner<string>[] = [waitingMailRunner];
export default taskRunners;
