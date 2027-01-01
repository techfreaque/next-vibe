import "server-only";

import { setTimeout } from "node:timers/promises";

import { coreEnv } from "next-vibe/core/env";
import { parseError } from "next-vibe/core/utils/parse-error";
import { Environment } from "next-vibe/env/env-util";
import { CronTaskPriority, TaskCategory } from "next-vibe/tasks/enum";
import type { TaskRunner } from "next-vibe/tasks/unified-runner/types";

const ROUND_MS = 15_000;

const waitingAppMailRunner: TaskRunner<string> = {
  type: "task-runner",
  name: "messenger-waiting-app-mails",
  description: "messenger-waiting-app-mails",
  category: TaskCategory.SYSTEM,
  // Wherever a mail can be refused it also has to go out later.
  enabled: coreEnv.NODE_ENV !== Environment.TEST,
  priority: CronTaskPriority.HIGH,
  async run({ logger, signal, cronUser }) {
    const { sendDueMails } = await import("./repository");
    const { submitWaiting } = await import("./submit");
    while (!signal.aborted) {
      try {
        await sendDueMails(
          (mail) => submitWaiting(mail, cronUser, logger),
          logger,
          signal,
        );
      } catch (error) {
        logger.error("Waiting app mails could not be sent", parseError(error));
      }
      try {
        await setTimeout(ROUND_MS, undefined, { signal });
      } catch {
        return;
      }
    }
  },
};

export const taskRunners: TaskRunner<string>[] = [waitingAppMailRunner];
export default taskRunners;
