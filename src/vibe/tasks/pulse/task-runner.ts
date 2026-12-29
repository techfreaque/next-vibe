/**
 * Pulse Task Runner
 * Dedicated task runner that calls the pulse repository once per minute
 * Designed for environments like Vercel that don't support persistent runners
 */
import "server-only";

import { coreEnv } from "../../core/env";
import type { CountryLanguage } from "../../core/i18n/core/config";
import { parseError } from "../../core/utils/parse-error";
import { Environment } from "../../env/env-util";
import type { JwtPrivatePayloadType } from "../../identity/auth/types";
import { formatDuration, formatTask } from "../../logger/formatters";
import type { EndpointLogger } from "../../logger/types";
import { CronTaskPriority, TaskCategory } from "../enum";
import { tasksEnv } from "../env";
import type { TasksTranslationKey } from "../i18n";
import type { TaskRunner } from "../unified-runner/types";
import { TASK_WATCHDOG_SWEEP_ALIAS } from "../watchdog/constants";
import { RunningTaskRegistry } from "../watchdog/registry";

/**
 * Second within the minute at which pulses fire. Host CPU steal on our VMs
 * comes in bursts in the first seconds of every minute (measured 2026-12-18
 * per second on both nodes: 12-47% steal at :00-:07, 1-8% in between), and
 * the steal-driven event-loop lag rows cluster there (PFr4sU7LMmsyfvlB at
 * 15:00:03, mHYMrlsI6zWIBITU at 15:00:02). A pulse that drifted onto the
 * minute mark ran every due task inside that burst. Cron schedules have
 * minute resolution, so firing mid-minute changes no due time.
 */
export const PULSE_SECOND_OFFSET_MS = 30_000;

const MINUTE_MS = 60_000;

/**
 * How long a task must be overdue before the standby node runs it: the main
 * node's whole pulse interval, plus the time its pulse needs to claim.
 */
export function standbyOverdueMs(mainPulseIntervalMs: number): number {
  return mainPulseIntervalMs + PULSE_SECOND_OFFSET_MS;
}

/**
 * Wait from `nowMs` to the next pulse: at least `intervalMs - 1 minute` away,
 * landing on PULSE_SECOND_OFFSET_MS within its minute.
 */
export function msUntilNextPulse(nowMs: number, intervalMs: number): number {
  const earliest = nowMs + Math.max(0, intervalMs - MINUTE_MS);
  const intoMinute =
    (((earliest - PULSE_SECOND_OFFSET_MS) % MINUTE_MS) + MINUTE_MS) % MINUTE_MS;
  return earliest - nowMs + (MINUTE_MS - intoMinute);
}

function yieldToEventLoop(): Promise<void> {
  return new Promise<void>((resolve) => {
    setImmediate(resolve);
  });
}

/**
 * Warm PulseHealthRepository's heavier leaf modules in yielded slices before
 * evaluating `./repository`. Importing `./repository` cold in a single turn
 * evaluates auth, watchdog guard, cron emitter, and notifications
 * back to back (80+ ms locally, longer on cold container overlayfs - prod
 * [EventLoop] n2Mk2s). Splitting the graph across event-loop turns lets
 * incoming proxy/WS traffic and timers run in between.
 */
export async function warmPulseRepositoryModules(): Promise<void> {
  const steps = {
    "auth-repository": async (): Promise<void> => {
      await import("../../identity/auth/repository");
    },
    "watchdog-guard": async (): Promise<void> => {
      await import("../watchdog/guard");
    },
    "cron-emitter": async (): Promise<void> => {
      await import("../cron/emitter");
    },
    "notifications-repository": async (): Promise<void> => {
      await import("@/notifications/repository");
    },
    // The first due task on S1 stalled while evaluating the watchdog route,
    // even after PulseHealthRepository itself was warm. Give its definition,
    // repository, and shared route wiring independent turns as well.
    "watchdog-definition": async (): Promise<void> => {
      await import("../watchdog/sweep/definition");
    },
    "watchdog-repository": async (): Promise<void> => {
      await import("../watchdog/repository");
    },
    "route-wiring": async (): Promise<void> => {
      await import("../../core/route/multi");
    },
    "watchdog-handler": async (): Promise<void> => {
      const { getRouteHandler } = await import("@/generated/routes/handlers");
      await getRouteHandler(TASK_WATCHDOG_SWEEP_ALIAS);
    },
  };
  for (const [label, step] of Object.entries(steps)) {
    const finish = RunningTaskRegistry.beginPhase(`pulse-warmup:${label}`);
    try {
      await step();
    } finally {
      finish();
    }
    await yieldToEventLoop();
  }
}

/**
 * Pulse Task Runner Implementation
 * Calls the pulse repository every minute to trigger scheduled tasks
 */
const pulseTaskRunner: TaskRunner<TasksTranslationKey> = {
  type: "task-runner",
  name: "pulseRunner.name",
  description: "pulseRunner.description",
  category: TaskCategory.SYSTEM,
  enabled: true,
  priority: CronTaskPriority.HIGH,
  onStandby: true,

  async run(props: {
    signal: AbortSignal;
    standby: boolean;
    logger: EndpointLogger;
    systemLocale: CountryLanguage;
    userLocale: CountryLanguage;
    cronUser: JwtPrivatePayloadType;
  }): Promise<void> {
    const { signal, standby, logger, systemLocale } = props;
    const mainInterval = (tasksEnv.PULSE_INTERVAL_MINUTES ?? 1) * MINUTE_MS;
    const PULSE_INTERVAL = standby ? MINUTE_MS : mainInterval;
    const overdueMs = standby ? standbyOverdueMs(mainInterval) : undefined;
    logger.info(
      formatTask(
        overdueMs === undefined
          ? `Started task runner with a pulse every ${formatDuration(PULSE_INTERVAL)}`
          : `Started standby task runner: takes over tasks ${formatDuration(overdueMs)} overdue`,
        "💓",
      ),
    );

    // Import once outside the loop in yielded slices to avoid a single
    // synchronous cold-import stall on the first pulse.
    await warmPulseRepositoryModules();
    if (signal.aborted) {
      logger.info("Pulse task runner stopped");
      return;
    }
    const finishRepositoryImport = RunningTaskRegistry.beginPhase(
      "pulse-warmup:pulse-repository",
    );
    const { PulseHealthRepository } = await import("./repository").finally(
      finishRepositoryImport,
    );
    await yieldToEventLoop();

    const runPulse = async (pulseNumber: number): Promise<void> => {
      try {
        logger.debug(`Pulse #${pulseNumber} - Triggering task execution...`);
        const pulseResult = await PulseHealthRepository.executePulse(
          {
            dryRun: false,
            force: false,
            overdueMs,
            systemLocale,
          },
          logger,
          systemLocale,
        );

        if (!pulseResult.success) {
          logger.error(
            `Pulse #${pulseNumber} failed`,
            new Error(pulseResult.message),
          );
        } else if (coreEnv.NODE_ENV !== Environment.PRODUCTION) {
          const summary = pulseResult.data.summary;
          logger.info(
            formatTask(
              `Pulse #${pulseNumber}: ${summary.tasksSucceeded.length} tasks succeeded, ${summary.tasksFailed.length} tasks failed, ${summary.tasksSkipped.length} tasks skipped in ${formatDuration(summary.totalExecutionTimeMs)}`,
              "💓",
            ),
          );
        }
      } catch (error) {
        logger.error("Pulse runner error", parseError(error));
      }
    };

    let pulseCount = 0;
    const runningPulses = new Set<Promise<void>>();
    while (!signal.aborted) {
      // A pulse can finish reporting minutes after the next tick. Each task
      // has its own persisted claim, so the next tick can dispatch other work.
      const pulse = runPulse(++pulseCount);
      runningPulses.add(pulse);
      void pulse.finally(() => {
        runningPulses.delete(pulse);
      });

      if (signal.aborted) {
        break;
      }

      // Wait for next pulse or abort signal (non-blocking sleep, resolves exactly once)
      await new Promise<void>((resolve) => {
        const finish = (): void => {
          clearTimeout(timeout);
          signal.removeEventListener("abort", finish);
          resolve();
        };
        const timeout = setTimeout(
          finish,
          msUntilNextPulse(Date.now(), PULSE_INTERVAL),
        );
        signal.addEventListener("abort", finish, { once: true });
      });
    }

    // The server waits for this runner before closing the database pool.
    await Promise.all(runningPulses);
    logger.info("Pulse task runner stopped");
  },

  async onError(props: {
    error: Error;
    logger: EndpointLogger;
    systemLocale: CountryLanguage;
    userLocale: CountryLanguage;
    cronUser: JwtPrivatePayloadType;
  }): Promise<void> {
    const { error, logger } = props;
    logger.error("Pulse task runner error", parseError(error));
    // Could send alerts or notifications here
    await Promise.resolve();
  },

  async onShutdown(props: {
    logger: EndpointLogger;
    systemLocale: CountryLanguage;
    userLocale: CountryLanguage;
    cronUser: JwtPrivatePayloadType;
  }): Promise<void> {
    const { logger } = props;
    logger.info("Pulse task runner shutting down gracefully...");
    // Perform any cleanup if needed
    await Promise.resolve();
  },
};

/**
 * Export task runners for discovery
 */
export const taskRunners: TaskRunner<string>[] = [pulseTaskRunner];

export default taskRunners;
