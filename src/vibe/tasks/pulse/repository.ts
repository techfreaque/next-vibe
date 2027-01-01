/**
 * Pulse Health Repository
 * Database operations for pulse health monitoring
 * Following interface + implementation pattern
 */

import { and, desc, eq, gt, inArray, isNull, sql } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";

import { NotificationType } from "@/notifications/enum";
import { NotificationsRepository } from "@/notifications/repository";

import { CORTEX_DREAM_RUN_ALIAS } from "../../agent/cortex/dream/constants";
import { PUBLIC_RULES_VERSION } from "../../agent/models/uncensored-consent/constants";
import { getFullPath } from "../../core/core-utils/path";
import type { CountryLanguage } from "../../core/i18n/core/config";
import type { ResponseType } from "../../core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  failInline,
  isContentResponse,
  isFileResponse,
  isStreamingResponse,
  success,
} from "../../core/route/response.schema";
import { parseError } from "../../core/utils/parse-error";
import { db } from "../../database";
import { databaseFailureDiagnostics } from "../../database/error-diagnostics";
import { AuthRepository } from "../../identity/auth/repository";
import type { JwtPrivatePayloadType } from "../../identity/auth/types";
import { identityEnv } from "../../identity/env";
import type { EndpointLogger } from "../../logger/types";
import { Platform } from "../../platforms/platforms";
import { isDrainRequested } from "../../platforms/web/drain";
import { peerDrainedWithin } from "../../platforms/web/drain-referee";
import { realtimeEnv } from "../../realtime/server/env";
import { BACKGROUND_AGENT_PROMPT_ROUTE } from "../background-agent/constants";
import { splitTaskArgs } from "../cron/arg-splitter";
import {
  type CronTaskRow,
  cronTasks as cronTasksTable,
  dbUserIdToOwner,
  type NewCronTaskExecution,
} from "../cron/db";
import { createTaskEmitters } from "../cron/emitter";
import { isStuckTask } from "../cron/health-summary";
import { NOTHING_NEW, STANDBY_TRIGGER } from "../cron/history/constants";
import { publishTaskListChanges } from "../cron/list-invalidation";
import { resolveTaskOwnerUser } from "../cron/resolve-task-user";
import { TASK_RUN_OWNER } from "../cron/run-owner";
import {
  finishAbandonedExecution,
  scheduledExecutionId,
  writeScheduledExecution,
} from "../cron/scheduled-history";
import { translateTaskName } from "../cron/task-names";
import { isCronTaskDue, previousCronSlot } from "../cron-formatter";
import {
  CronTaskStatus,
  type CronTaskStatusValue,
  getPriorityWeight,
  PulseExecutionStatus,
  PulseHealthStatus,
  TaskOutputMode,
} from "../enum";
import {
  scopedTranslation,
  scopedTranslation as tasksScopedTranslation,
} from "../i18n";
import { TASK_WATCHDOG_SELF_ID } from "../watchdog/config";
import { TaskIncidentType } from "../watchdog/enum";
import { TaskGuard } from "../watchdog/guard";
import { PhaseProfiler } from "../watchdog/phase-profiler";
import {
  decideRetry,
  isHumanActionRequiredFailure,
  isInsufficientCreditsFailure,
  type RetryDecision,
} from "../watchdog/policy";
import { RunningTaskRegistry } from "../watchdog/registry";
import type { NewPulseExecution, PulseExecution, PulseHealth } from "./db";
import { pulseExecutions, pulseHealth } from "./db";
import type { PulseStatusResponseOutput } from "./status/definition";
import { leftByBothNodesMs, mainPulseIntervalMs } from "./timing";

/**
 * Implementation of Pulse Health Repository
 */
/** Placeholder for "no lag-probe phase open". */
function noPhase(): void {
  // nothing open
}

const PULSE_DISCOVERY_SLICE_MS = 8;

/**
 * Cap simultaneous cron tasks inside one pulse. On the first pulse after boot
 * (or at an hour/day boundary) 20+ tasks can be due at once; launching all of
 * them in one Promise.all saturates the single JS event loop with concurrent
 * route imports, Zod validation and DB queries and starves readiness probes
 * (prod Rn26w0nqfdaFIzbj / 7cQ2Lst7hvYYTbGX 2026-12-20 13:23Z, uptimeS 64-67).
 */
export const MAX_CONCURRENT_PULSE_TASKS = 3;

interface ClaimedTask {
  row: CronTaskRow;
  receipt: NewCronTaskExecution;
}

function yieldPulseDiscoveryTurn(): Promise<void> {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, 0);
  });
}

/**
 * A per-task bookkeeping phase (prep / post) for the lag probe, sampled by the
 * phase profiler so a stall in or right after it is named by function, not
 * only by phase. The run itself is not profiled (it can last 30 minutes).
 */
function beginProfiledTaskPhase(
  label: string,
  logger: EndpointLogger,
): () => void {
  const endPhase = RunningTaskRegistry.beginPhase(label);
  const endProfile = PhaseProfiler.hold(label, logger);
  return (): void => {
    endPhase();
    endProfile();
  };
}

function canClaimTask(task: CronTaskRow, now: Date): boolean {
  // The sweep reaps other tasks. The pulse has to recover an abandoned sweep
  // before another one can start.
  if (RunningTaskRegistry.has(task.id)) {
    return false;
  }
  return (
    task.lastExecutionStatus !== CronTaskStatus.RUNNING ||
    (task.id === TASK_WATCHDOG_SELF_ID &&
      // Both runners persist a start time when claiming a live run.
      (task.runStartedAt === null || isStuckTask(task, now)))
  );
}

export class PulseHealthRepository {
  private static async getCurrentHealth(
    locale: CountryLanguage,
    logger: EndpointLogger,
  ): Promise<ResponseType<PulseHealth | null>> {
    try {
      const health = await db
        .select()
        .from(pulseHealth)
        .orderBy(desc(pulseHealth.updatedAt))
        .limit(1);

      return success<PulseHealth | null>(health[0] ?? null);
    } catch (error) {
      logger.error(
        "Failed to read pulse health record",
        databaseFailureDiagnostics(parseError(error)),
      );
      const { t } = tasksScopedTranslation.scopedT(locale);
      return fail({
        message: t("errors.repositoryInternalError"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  private static async createExecution(
    execution: NewPulseExecution,
    locale: CountryLanguage,
    logger: EndpointLogger,
  ): Promise<ResponseType<PulseExecution>> {
    try {
      const [newExecution] = await db
        .insert(pulseExecutions)
        .values(execution)
        .returning();
      return success(newExecution);
    } catch (error) {
      logger.error(
        "Failed to persist pulse execution history",
        databaseFailureDiagnostics(parseError(error)),
      );
      const { t } = tasksScopedTranslation.scopedT(locale);
      return fail({
        message: t("errors.repositoryInternalError"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Execute a pulse cycle with the given options
   * Merged functionality from old system
   */
  static async executePulse(
    options: {
      dryRun?: boolean;
      taskNames?: string[];
      force?: boolean;
      /** Signals that the runner is draining and should stop taking new work. */
      drainSignal?: AbortSignal;
      /**
       * Set on the standby node: run only tasks the main node has left this
       * long overdue, or every due task while the main node drains.
       * Background agents stay with the main node.
       */
      overdueMs?: number;
      systemLocale: CountryLanguage;
    },
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<
    ResponseType<{
      success: boolean;
      summary: {
        pulseId: string;
        executedAt: string;
        totalTasksDiscovered: number;
        tasksDue: string[];
        tasksExecuted: string[];
        tasksSucceeded: string[];
        tasksFailed: string[];
        tasksSkipped: string[];
        totalExecutionTimeMs: number;
        errors?: Array<{
          message: string;
          errorType: string;
        }>;
      };
      isDryRun: boolean;
    }>
  > {
    // Attribute discovery and health bookkeeping to the pulse in the lag probe.
    const standby = options.overdueMs !== undefined;
    const isDraining = (): boolean =>
      options.drainSignal?.aborted === true || isDrainRequested();
    const shouldSkipClaims = (): boolean => !options.force && isDraining();
    const drainRequested = shouldSkipClaims();
    const role = standby ? "standby" : "main";
    const endPulsePhase = RunningTaskRegistry.beginPhase(
      `pulse:${role}:${drainRequested ? "draining" : "dispatch"}`,
    );
    const runs: Promise<void>[] = [];
    const waitingTasks: CronTaskRow[] = [];
    let activeWorkers = 0;
    let devBackgroundWork: Promise<void> | undefined;
    try {
      locale = options.systemLocale;
      const startTime = Date.now();
      const pulseId = crypto.randomUUID();
      const now = new Date();
      const triggeredBy = standby ? STANDBY_TRIGGER : "pulse";
      const { overdueMs } = options;
      const waitsForMain =
        overdueMs !== undefined && !(await peerDrainedWithin(overdueMs));
      const dueAt = new Date(now.getTime() - (waitsForMain ? overdueMs : 0));

      const tasksDue: string[] = [];
      const tasksExecuted: string[] = [];
      const tasksSucceeded: string[] = [];
      const tasksFailed: string[] = [];
      const tasksSkipped: string[] = [];
      if (drainRequested) {
        logger.info("Pulse: node is draining, not claiming new tasks");
      }

      // Resolve admin user for system tasks (cached for entire pulse cycle)
      const adminEmail = identityEnv.VIBE_ADMIN_USER_EMAIL;
      const adminAuthResult =
        adminEmail && !options.dryRun
          ? await AuthRepository.authenticateUserByEmail(
              adminEmail,
              options.systemLocale,
              logger,
            )
          : null;

      const { RemoteConnectionRepository } =
        await import("../../remote-connection/repository");
      const instanceId =
        await RemoteConnectionRepository.resolveSystemInstanceId(
          adminAuthResult?.success ? adminAuthResult.data.id : undefined,
        );
      // HA nodes share the application instance ID, so history uses the executing node.
      const executedByInstance = realtimeEnv.HA_NODE ?? instanceId;
      let backgroundInstanceId: string | undefined;

      // All tasks live in the DB (system tasks have no userId, user tasks have one)
      const whereConditions = [eq(cronTasksTable.enabled, true)];
      if (options.taskNames && options.taskNames.length > 0) {
        whereConditions.push(
          inArray(cronTasksTable.routeId, options.taskNames),
        );
      }
      const seenTaskIds = new Set<string>();
      const wasDueAt = (task: CronTaskRow, at: Date): boolean =>
        isCronTaskDue(
          logger,
          task.schedule,
          at,
          task.lastExecutedAt,
          // A run-once task waits for the next scheduled time after creation.
          task.runOnce ? task.createdAt : null,
        );
      const isDue = (task: CronTaskRow): boolean =>
        options.force === true ||
        (!(standby && task.createdAt > dueAt) && wasDueAt(task, dueAt));
      // During a release the two nodes run different builds, and the newer one
      // stores tasks whose route the older one does not have. Such a task stays
      // due for the other node. One that both nodes left has no route at all.
      const leftByBothAt = new Date(
        now.getTime() - leftByBothNodesMs(mainPulseIntervalMs()),
      );
      const belongsToOtherBuild = (task: CronTaskRow): boolean =>
        realtimeEnv.HA_NODE !== undefined &&
        !options.force &&
        getFullPath(task.routeId) === null &&
        (standby ||
          task.createdAt > leftByBothAt ||
          !wasDueAt(task, leftByBothAt));

      const adminUser = adminAuthResult?.success ? adminAuthResult.data : null;
      const runResults = {
        tasksExecuted,
        tasksSucceeded,
        tasksSkipped,
        tasksFailed,
      };
      // FOR UPDATE SKIP LOCKED: two instances never run the same task.
      const claimTask = async (
        dbTask: CronTaskRow,
      ): Promise<ClaimedTask | null> => {
        return db.transaction(async (tx) => {
          const [row] = await tx
            .select()
            .from(cronTasksTable)
            .where(
              and(
                eq(cronTasksTable.id, dbTask.id),
                eq(cronTasksTable.enabled, true),
              ),
            )
            .for("no key update", { skipLocked: true })
            .limit(1);

          // Discovery may predate another pulse's completion or a drain.
          if (
            !row ||
            !canClaimTask(row, now) ||
            !isDue(row) ||
            shouldSkipClaims()
          ) {
            return null;
          }

          const claimedAt = new Date();
          const recovered = row.lastExecutionStatus === CronTaskStatus.RUNNING;
          if (recovered) {
            const abandonedAt = row.runStartedAt ?? row.updatedAt;
            await finishAbandonedExecution(tx, {
              taskId: row.id,
              taskName: row.routeId,
              executionId: crypto.randomUUID(),
              status: CronTaskStatus.TIMEOUT,
              priority: row.priority,
              startedAt: abandonedAt,
              completedAt: claimedAt,
              config: row.taskInput,
              error: failInline({
                message: "Watchdog run expired before completion",
                errorType: ErrorResponseTypes.INTERNAL_ERROR,
              }),
              triggeredBy,
            });
          }

          await tx
            .update(cronTasksTable)
            .set({
              lastExecutionStatus: CronTaskStatus.RUNNING,
              runStartedAt: claimedAt,
              runOwner: TASK_RUN_OWNER,
              ...(row.runOnce ? { enabled: false } : {}),
              ...(recovered
                ? {
                    executionCount: sql`${cronTasksTable.executionCount} + 1`,
                    errorCount: sql`${cronTasksTable.errorCount} + 1`,
                  }
                : {}),
              updatedAt: claimedAt,
            })
            .where(eq(cronTasksTable.id, dbTask.id));

          const scheduledAt = options.force
            ? null
            : previousCronSlot(logger, row.schedule, dueAt);
          const receipt: NewCronTaskExecution = {
            taskId: row.id,
            taskName: row.routeId,
            executionId: scheduledExecutionId(row, scheduledAt),
            status: CronTaskStatus.RUNNING,
            priority: row.priority,
            startedAt: claimedAt,
            scheduledAt,
            completedAt: null,
            durationMs: null,
            config: row.taskInput,
            result: null,
            error: null,
            retryAttempt: 0,
            triggeredBy,
            executedByInstance,
          };
          await writeScheduledExecution(tx, receipt);
          return { row, receipt };
        });
      };
      const spawnWorkerIfNeeded = (): void => {
        if (
          activeWorkers >= MAX_CONCURRENT_PULSE_TASKS ||
          waitingTasks.length === 0
        ) {
          return;
        }
        activeWorkers += 1;
        const worker = (async (): Promise<void> => {
          try {
            while (waitingTasks.length > 0) {
              const next = waitingTasks.shift();
              if (!next) {
                break;
              }
              await yieldPulseDiscoveryTurn();
              let claimed: ClaimedTask | null;
              try {
                claimed = await claimTask(next);
              } catch (error) {
                // Unclaimed, so it stays due and the next pulse tries again.
                tasksFailed.push(next.id);
                logger.error("Pulse: could not claim a due task", {
                  taskId: next.id,
                  ...databaseFailureDiagnostics(
                    error instanceof Error ? error : parseError(error),
                  ),
                });
                continue;
              }
              if (!claimed) {
                tasksSkipped.push(next.id);
                logger.debug(
                  `Pulse: skipping task "${next.displayName}" - claim unavailable or task already dispatched`,
                );
                continue;
              }
              publishTaskListChanges([claimed.row], logger);
              await PulseHealthRepository.runClaimedTask(
                claimed,
                options.systemLocale,
                adminUser,
                runResults,
                logger,
              ).catch((error: Error) => {
                logger.error("Pulse: failed to finalize a claimed task", {
                  taskId: next.id,
                  error: parseError(error),
                });
              });
            }
          } finally {
            activeWorkers -= 1;
            if (waitingTasks.length > 0) {
              spawnWorkerIfNeeded();
            }
          }
        })();
        runs.push(worker);
      };

      // Discover scheduled rows first, then pick up rows created by their
      // executions. Each pass applies the same schedule and claim checks.
      const allTasks = await db
        .select()
        .from(cronTasksTable)
        .where(and(...whereConditions));

      for (let pass = 0; pass < 2; pass++) {
        let passTasks: (typeof cronTasksTable.$inferSelect)[];
        if (pass === 0) {
          passTasks = allTasks;
        } else {
          // Fetch tasks that appeared during this pulse cycle
          passTasks = await db
            .select()
            .from(cronTasksTable)
            .where(
              and(
                eq(cronTasksTable.enabled, true),
                isNull(cronTasksTable.lastExecutionStatus),
                gt(cronTasksTable.createdAt, now),
                ...(options.taskNames && options.taskNames.length > 0
                  ? [inArray(cronTasksTable.routeId, options.taskNames)]
                  : []),
              ),
            );
          if (passTasks.length > 0) {
            logger.debug(
              `Pulse pass 2: found ${passTasks.length} tasks inserted during this cycle`,
            );
          }
        }

        // Sort by priority: CRITICAL first, BACKGROUND last
        passTasks.sort(
          (a, b) =>
            getPriorityWeight(b.priority) - getPriorityWeight(a.priority),
        );

        // Discover which tasks are due. Yield a timer turn if synchronous
        // schedule evaluation stretches past one slice so pulse scans cannot
        // stall the event loop.
        let discoverySliceStartedAt = performance.now();
        for (const dbTask of passTasks) {
          if (
            performance.now() - discoverySliceStartedAt >=
            PULSE_DISCOVERY_SLICE_MS
          ) {
            await yieldPulseDiscoveryTurn();
            discoverySliceStartedAt = performance.now();
          }
          if (seenTaskIds.has(dbTask.id)) {
            continue;
          }
          seenTaskIds.add(dbTask.id);
          // Instance routing: null targetInstance = runs on any instance,
          // specific targetInstance = only on that named instance
          const taskTarget = dbTask.targetInstance ?? null;
          if (dbTask.routeId === BACKGROUND_AGENT_PROMPT_ROUTE) {
            if (standby) {
              tasksSkipped.push(dbTask.id);
              continue;
            }
            backgroundInstanceId ??=
              await RemoteConnectionRepository.resolveSystemInstanceId();
            const { enqueueBackgroundSchedule, isBackgroundScheduleDue } =
              await import("../background-agent/schedules");
            if (
              taskTarget !== backgroundInstanceId ||
              shouldSkipClaims() ||
              !isBackgroundScheduleDue(dbTask, now, logger)
            ) {
              tasksSkipped.push(dbTask.id);
              continue;
            }
            tasksDue.push(dbTask.id);
            if (!options.dryRun) {
              const status = await enqueueBackgroundSchedule(
                dbTask.id,
                backgroundInstanceId,
                now,
                logger,
                shouldSkipClaims,
              );
              if (status !== "skipped") {
                publishTaskListChanges([dbTask], logger);
              }
              if (status === "invalid") {
                tasksFailed.push(dbTask.id);
                logger.warn("Pulse: invalid background agent schedule", {
                  taskId: dbTask.id,
                });
              } else if (status === "enqueued") {
                tasksExecuted.push(dbTask.id);
                tasksSucceeded.push(dbTask.id);
              } else {
                tasksSkipped.push(dbTask.id);
              }
            }
            continue;
          }

          if (taskTarget !== null && taskTarget !== instanceId) {
            tasksSkipped.push(dbTask.id);
            continue;
          }

          if (!isDue(dbTask)) {
            tasksSkipped.push(dbTask.id);
            continue;
          }

          if (belongsToOtherBuild(dbTask)) {
            tasksSkipped.push(dbTask.id);
            logger.info("Pulse: this build has no such route, task left due", {
              taskId: dbTask.id,
              routeId: dbTask.routeId,
              role,
            });
            continue;
          }

          // Deploy drain / shutdown: claim nothing new. The task stays due
          // (lastExecutedAt unchanged), so the next node up runs it.
          if (shouldSkipClaims()) {
            tasksSkipped.push(dbTask.id);
            continue;
          }

          // Overlap prevention: skip if this task is still running from a previous pulse
          if (!canClaimTask(dbTask, now)) {
            tasksSkipped.push(dbTask.id);
            logger.debug(
              `Pulse: skipping task "${dbTask.displayName}" - still running from previous pulse`,
            );
            continue;
          }

          tasksDue.push(dbTask.id);

          if (options.dryRun) {
            continue;
          }

          // The worker claims it. A task that still waits stays due, for the
          // next pulse or, after a drain, for the next node.
          waitingTasks.push(dbTask);
          spawnWorkerIfNeeded();
        }
        if (
          pass === 0 &&
          !options.dryRun &&
          !standby &&
          !isDraining() &&
          !options.taskNames?.length
        ) {
          backgroundInstanceId ??=
            await RemoteConnectionRepository.resolveSystemInstanceId();
          const [deliveries, jobs] = await Promise.all([
            import("../background-agent/deliveries"),
            import("../background-agent/jobs"),
          ]);
          if (!isDraining()) {
            // A provider or local job can outlive this pulse. Its persisted claim
            // fences other workers, and subsequent pulses drive pending retries.
            const delivery = deliveries
              .runNextBackgroundDelivery(
                backgroundInstanceId,
                options.systemLocale,
                logger,
                undefined,
                isDraining,
              )
              .catch((error: Error) => {
                logger.error(
                  "Pulse: background agent delivery failed",
                  parseError(error),
                );
              });
            const job = jobs
              .runNextBackgroundJob(
                backgroundInstanceId,
                logger,
                undefined,
                isDraining,
              )
              .catch((error: Error) => {
                logger.error(
                  "Pulse: background agent job worker failed",
                  parseError(error),
                );
              });
            if (options.drainSignal) {
              devBackgroundWork = Promise.all([delivery, job]).then(
                () => undefined,
              );
            }
          }
        }

        // Every due task in this pass has been dispatched. Await outcomes for
        // the summary and for pass two, which discovers tasks they created.
        while (runs.length > 0) {
          const batch = runs.splice(0);
          await Promise.all(batch);
        }
      }

      const summary = {
        pulseId,
        executedAt: now.toISOString(),
        totalTasksDiscovered: allTasks.length,
        tasksDue,
        tasksExecuted,
        tasksSucceeded,
        tasksFailed,
        tasksSkipped,
        totalExecutionTimeMs: Date.now() - startTime,
      };

      // The recorded health is the main node's: a standby must not hide its stop.
      if (!options.dryRun && !standby) {
        await PulseHealthRepository.recordPulseExecution(
          tasksFailed.length === 0,
          summary.totalExecutionTimeMs,
          logger,
          options.systemLocale,
          summary,
        );
      }

      return success({
        success: true,
        summary,
        isDryRun: options.dryRun || false,
      });
    } catch (error) {
      logger.error("Scheduled task pulse failed", {
        ...databaseFailureDiagnostics(
          error instanceof Error ? error : parseError(error),
        ),
        role,
        drainRequested,
        dryRun: options.dryRun ?? false,
      });
      const { t } = tasksScopedTranslation.scopedT(locale);
      return fail({
        message: t("errors.repositoryInternalError"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    } finally {
      // A failed discovery query can leave tasks already dispatched. Keep
      // their work attached to the pulse so shutdown can still drain it.
      while (runs.length > 0) {
        const batch = runs.splice(0);
        await Promise.allSettled(batch);
      }
      if (devBackgroundWork) {
        await devBackgroundWork;
      }
      endPulsePhase();
    }
  }

  private static async runClaimedTask(
    claimed: ClaimedTask,
    systemLocale: CountryLanguage,
    cachedAdmin: JwtPrivatePayloadType | null,
    results: {
      tasksExecuted: string[];
      tasksSucceeded: string[];
      tasksSkipped: string[];
      tasksFailed: string[];
    },
    logger: EndpointLogger,
  ): Promise<void> {
    const dbTask = claimed.row;
    // A late completion cannot clear a newer claim.
    const claimFilter = and(
      eq(cronTasksTable.id, dbTask.id),
      eq(cronTasksTable.runStartedAt, claimed.receipt.startedAt),
    );

    const finish = async (
      status: typeof CronTaskStatusValue,
      completedAt: Date,
      fields: Partial<NewCronTaskExecution> = {},
      skipReason?: CronTaskRow["lastSkipReason"],
      disable = false,
    ): Promise<void> => {
      const startedAt = claimed.receipt.startedAt;
      const durationMs = completedAt.getTime() - startedAt.getTime();
      const completed = status === CronTaskStatus.COMPLETED;
      await db.transaction(async (tx) => {
        const [updated] = await tx
          .update(cronTasksTable)
          .set({
            lastExecutedAt: startedAt,
            lastExecutionStatus: status,
            lastExecutionDuration: durationMs,
            runStartedAt: null,
            lastHistoryLoggedAt: completedAt,
            updatedAt: completedAt,
            ...(disable ? { enabled: false } : {}),
            ...(skipReason
              ? {
                  lastSkippedAt: startedAt,
                  lastSkipReason: skipReason,
                  lastRanAt:
                    dbTask.lastRanAt ??
                    (dbTask.lastExecutionStatus === CronTaskStatus.SKIPPED
                      ? null
                      : dbTask.lastExecutedAt),
                }
              : {
                  lastRanAt: startedAt,
                  executionCount: sql`${cronTasksTable.executionCount} + 1`,
                  ...(completed
                    ? {
                        successCount: sql`${cronTasksTable.successCount} + 1`,
                        consecutiveFailures: 0,
                      }
                    : {
                        errorCount: sql`${cronTasksTable.errorCount} + 1`,
                        consecutiveFailures: sql`${cronTasksTable.consecutiveFailures} + 1`,
                      }),
                }),
          })
          .where(claimFilter)
          .returning({ id: cronTasksTable.id });
        if (updated) {
          await writeScheduledExecution(tx, {
            ...claimed.receipt,
            ...fields,
            status,
            completedAt,
            durationMs,
          });
        }
      });
      publishTaskListChanges([dbTask], logger);
    };

    const recordPreparationFailure = async (
      locale: CountryLanguage,
    ): Promise<void> => {
      const { t } = scopedTranslation.scopedT(locale);
      await finish(CronTaskStatus.FAILED, new Date(), {
        error: fail({
          message: t("errors.repositoryInternalError"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        }),
      });
    };

    const notifyOwner = async (
      status: typeof CronTaskStatusValue,
      name: string,
    ): Promise<void> => {
      const failed =
        status === CronTaskStatus.FAILED ||
        status === CronTaskStatus.TIMEOUT ||
        status === CronTaskStatus.ERROR;
      const enabled =
        dbTask.outputMode === TaskOutputMode.NOTIFY_ALWAYS ||
        (failed && dbTask.outputMode === TaskOutputMode.NOTIFY_ON_FAILURE);
      if (
        !dbTask.userId ||
        !enabled ||
        (!failed && status !== CronTaskStatus.COMPLETED)
      ) {
        return;
      }
      await NotificationsRepository.notify(
        {
          userId: dbTask.userId,
          type: failed
            ? NotificationType.TASK_FAILED
            : NotificationType.TASK_COMPLETE,
          params: { name },
          link: null,
          dedupeKey: `cron:${dbTask.id}:${claimed.receipt.startedAt.toISOString()}`,
          metadata: { taskId: dbTask.id, status },
        },
        logger,
      );
    };

    let endTaskPhase: () => void = noPhase;
    let taskUser: JwtPrivatePayloadType | undefined;
    let resolvedTaskName = dbTask.displayName;
    try {
      if (dbTask.runOnce) {
        logger.debug(
          `[run-once] Task "${dbTask.displayName}" disabled before execution`,
        );
      }

      results.tasksExecuted.push(dbTask.id);
      logger.debug(
        `Pulse executing task: ${dbTask.displayName} (routeId: ${dbTask.routeId})`,
      );
      // Owner lookup, route import and arg split run before the attempt
      // registers. A cold route import is sync module evaluation, so
      // name this stretch for the lag probe or its stall is anonymous.
      endTaskPhase();
      endTaskPhase = beginProfiledTaskPhase(
        `cron-prep:${dbTask.routeId}`,
        logger,
      );

      // Resolve user context with real roles from DB
      const taskUserContext = await resolveTaskOwnerUser(
        dbUserIdToOwner(dbTask.userId),
        systemLocale,
        logger,
        cachedAdmin,
      );

      if (!taskUserContext) {
        endTaskPhase();
        results.tasksFailed.push(dbTask.id);
        const failedOwner = dbUserIdToOwner(dbTask.userId);
        logger.error(
          `Pulse: failed to resolve user context for task "${dbTask.displayName}"${
            failedOwner.type === "user"
              ? ` (userId: ${failedOwner.userId})`
              : " (check VIBE_ADMIN_USER_EMAIL)"
          }`,
        );
        await recordPreparationFailure(systemLocale);
        await notifyOwner(CronTaskStatus.FAILED, dbTask.displayName);
        return;
      }

      const { user: cronUser, locale: userLocale } = taskUserContext;
      taskUser = cronUser;
      const { t: tTask } = scopedTranslation.scopedT(userLocale);
      resolvedTaskName = await translateTaskName(dbTask, userLocale);
      const startedAt = new Date();

      if (dbTask.routeId === CORTEX_DREAM_RUN_ALIAS) {
        const { hasNothingNew } =
          await import("../../agent/chat/settings/pulse/new-input");
        if (await hasNothingNew(dbTask, startedAt)) {
          await finish(
            CronTaskStatus.SKIPPED,
            new Date(),
            {
              result: { outcome: NOTHING_NEW },
            },
            "nothingNew",
          );
          results.tasksSkipped.push(dbTask.id);
          return;
        }
      }

      // Emit task-updated (RUNNING) to WS subscribers
      {
        const { emitTaskList, emitTaskQueue } = createTaskEmitters(
          logger,
          cronUser,
        );
        const runningPayload = {
          tasks: [
            {
              id: dbTask.id,
              lastExecutionStatus: CronTaskStatus.RUNNING,
              enabled: dbTask.runOnce ? false : dbTask.enabled,
            },
          ],
        };
        emitTaskList("task-updated", { responseData: runningPayload });
        emitTaskQueue("task-updated", { responseData: runningPayload });
      }

      // Resolve routeId → endpoint path → handler
      endTaskPhase();
      endTaskPhase = beginProfiledTaskPhase(
        `cron-route-import:${dbTask.routeId}`,
        logger,
      );
      const path = getFullPath(dbTask.routeId);
      const handler = path
        ? await import("@/generated/routes/handlers").then((m) =>
            m.getRouteHandler(path),
          )
        : null;
      let taskSucceeded = false;

      if (!path || !handler) {
        endTaskPhase();
        results.tasksFailed.push(dbTask.id);
        logger.error(
          `Pulse: ${!path ? "unknown routeId" : "no handler"} "${dbTask.routeId}" for task "${dbTask.displayName}"`,
          { taskId: dbTask.id, resolvedPath: path ?? "none" },
        );
        // The claim above set RUNNING. Release it, or overlap prevention
        // skips this task forever ("still running from previous pulse").
        // lastExecutedAt moves so it is not retried on every pulse.
        const unresolvedConsecutiveFailures =
          (dbTask.consecutiveFailures ?? 0) + 1;
        await recordPreparationFailure(userLocale);
        await notifyOwner(CronTaskStatus.FAILED, resolvedTaskName);
        const { emitTaskList, emitTaskQueue } = createTaskEmitters(
          logger,
          cronUser,
        );
        const unresolvedPayload = {
          tasks: [
            {
              id: dbTask.id,
              lastExecutionStatus: CronTaskStatus.FAILED,
              lastExecutedAt: startedAt.toISOString(),
              lastExecutionDuration: 0,
              consecutiveFailures: unresolvedConsecutiveFailures,
            },
          ],
        };
        emitTaskList("task-updated", { responseData: unresolvedPayload });
        emitTaskQueue("task-updated", { responseData: unresolvedPayload });
      } else {
        // Give timers and HTTP/readiness probes a full macrotask turn
        // between cold route handler import and arg splitting, and again
        // before invoking the task handler.
        await new Promise<void>((resolve) => {
          setTimeout(resolve, 0);
        });
        endTaskPhase();
        endTaskPhase = beginProfiledTaskPhase(
          `cron-args:${dbTask.routeId}`,
          logger,
        );
        const taskInput = dbTask.taskInput ?? {};
        const { urlPathParams, data } = await splitTaskArgs(path, taskInput);
        await new Promise<void>((resolve) => {
          setTimeout(resolve, 0);
        });
        const timeoutMs = dbTask.timeout ?? 300000;
        const maxRetries = dbTask.retries ?? 0;
        const retryDelayMs = dbTask.retryDelay ?? 30000;

        let finalStatus: typeof CronTaskStatusValue = CronTaskStatus.FAILED;
        let finalMessage: string | null = null;
        let finalReceipt: Partial<NewCronTaskExecution> = {};
        // Owner's wallet cannot pay for the run: SKIPPED, not FAILED.
        let skippedForCredits = false;
        // Blocked on something only a human can give (e.g. the owner's
        // uncensored-model consent): the task gets disabled after this
        // run so it stops failing on every schedule tick.
        let disabledForHumanAction = false;
        // Keep repeat credit skips quiet in logs.
        const wasSkippedBefore =
          dbTask.lastExecutionStatus === CronTaskStatus.SKIPPED;

        for (let attempt = 0; ; attempt++) {
          // Ends the prep phase (first attempt) or the previous
          // attempt's post phase (retry): the run itself is registered.
          endTaskPhase();
          const taskAbortController = new AbortController();
          // The watchdog / an admin cancels a run through this entry.
          RunningTaskRegistry.register(
            dbTask.id,
            taskAbortController,
            // routeId, not the display name: display names are i18n
            // keys of the task's own module and resolve to bare keys
            // here ("ingest.title", "cleanup.name"), so lag rows
            // could not tell which cron run stalled the loop.
            `cron:${dbTask.routeId}`,
          );
          let timedOut = false;
          let timeoutHandle: ReturnType<typeof setTimeout> | undefined;
          let typedResult: ResponseType<
            Record<string, string | number | boolean>
          >;

          try {
            // Execute with timeout
            const result = await Promise.race([
              RunningTaskRegistry.trackProgress(dbTask.id, () =>
                handler({
                  data,
                  urlPathParams,
                  user: cronUser,
                  locale: userLocale,
                  logger,
                  platform: Platform.CRON,
                  cronTaskId: dbTask.id,
                  toolExecutionContext: {
                    // Cron tasks never carry the context explicitly — a
                    // revival adopts the THREAD anchor at stream setup.
                    rootFolderId: DefaultFolderId.BACKGROUND,
                    threadId: undefined,
                    // no user context — UTC (dates not user-facing here)
                    timezone: "UTC",
                    aiMessageId: undefined,
                    currentToolMessageId: undefined,
                    callerToolCallId: undefined,
                    pendingToolMessages: undefined,
                    duplicateToolCallKeys: undefined,
                    executeClaimCount: undefined,
                    pendingTimeoutMs: undefined,
                    leafMessageId: undefined,
                    skillId: undefined,
                    favoriteId: undefined,
                    headless: undefined,
                    subAgentDepth: 0,
                    isRevival: undefined,
                    waitingForRemoteResult: undefined,
                    voiceEnabled: false,
                    // Spend / turn / budget accounting is keyed on this
                    cronTaskId: dbTask.id,
                    abortSignal: taskAbortController.signal,
                    callerCallbackMode: undefined,
                    escalateToTask: undefined,
                    onEscalatedTaskCancel: undefined,
                  },
                }),
              ),
              new Promise<never>((...[, reject]) => {
                timeoutHandle = setTimeout(() => {
                  // Abort the run itself: rejecting alone leaves the
                  // handler (an AI loop) running and billing forever.
                  timedOut = true;
                  taskAbortController.abort(new Error("TASK_TIMEOUT"));
                  reject(new Error("TASK_TIMEOUT"));
                }, timeoutMs);
              }),
            ]);

            // Normalize non-standard responses
            typedResult =
              isStreamingResponse(result) ||
              isFileResponse(result) ||
              isContentResponse(result)
                ? fail({
                    message: tTask("errors.repositoryInternalError"),
                    errorType: ErrorResponseTypes.INTERNAL_ERROR,
                  })
                : result;
          } catch (err) {
            typedResult = fail({
              message: tTask("errors.repositoryInternalError"),
              errorType: ErrorResponseTypes.INTERNAL_ERROR,
            });
            finalStatus =
              timedOut ||
              (err instanceof Error && err.message === "TASK_TIMEOUT")
                ? CronTaskStatus.TIMEOUT
                : CronTaskStatus.FAILED;
          } finally {
            if (timeoutHandle !== undefined) {
              clearTimeout(timeoutHandle);
            }
          }

          // Cancelled by the watchdog / an admin: finish as CANCELLED and
          // never retry - the run was stopped on purpose.
          const cancelReason = RunningTaskRegistry.unregister(
            dbTask.id,
            taskAbortController,
          );
          // Retry decision, history, stats and emits after
          // the run: named for the lag probe like the prep phase.
          endTaskPhase();
          endTaskPhase = beginProfiledTaskPhase(
            `cron-post:${dbTask.routeId}`,
            logger,
          );
          if (cancelReason !== null) {
            typedResult = failInline({
              message: cancelReason,
              errorType: ErrorResponseTypes.INTERNAL_ERROR,
            });
            finalStatus = CronTaskStatus.CANCELLED;
          }

          const creditSkip =
            !typedResult.success &&
            cancelReason === null &&
            isInsufficientCreditsFailure(typedResult.errorType.errorKey);
          const attemptStatus: typeof CronTaskStatusValue = typedResult.success
            ? CronTaskStatus.COMPLETED
            : creditSkip
              ? CronTaskStatus.SKIPPED
              : finalStatus === CronTaskStatus.TIMEOUT
                ? CronTaskStatus.TIMEOUT
                : finalStatus === CronTaskStatus.CANCELLED
                  ? CronTaskStatus.CANCELLED
                  : CronTaskStatus.FAILED;

          finalReceipt = {
            config: taskInput,
            result: typedResult.success ? (typedResult.data ?? null) : null,
            error: typedResult.success ? null : typedResult,
            retryAttempt: attempt,
          };

          if (typedResult.success) {
            taskSucceeded = true;
            finalStatus = CronTaskStatus.COMPLETED;
            finalMessage = null;
            break;
          }

          finalStatus = attemptStatus;
          finalMessage = typedResult.message ?? null;

          // Already fully interpolated by the failing handler's `t()` call,
          // so there are no `{{param}}` placeholders left to substitute.
          const logMessage = finalMessage;

          if (creditSkip) {
            skippedForCredits = true;
            const creditSkipMessage = `Pulse: task "${resolvedTaskName}" skipped - insufficient credits or budget cap reached`;
            const creditSkipDetails = {
              message: logMessage,
              taskId: dbTask.id,
              routeId: dbTask.routeId,
            };
            if (wasSkippedBefore) {
              logger.debug(creditSkipMessage, creditSkipDetails);
            } else {
              logger.info(creditSkipMessage, creditSkipDetails);
            }
            break;
          }

          if (
            cancelReason === null &&
            isHumanActionRequiredFailure(typedResult.errorType.errorKey)
          ) {
            // Retrying or running on schedule can never fix this: one
            // incident (error log = alert) with the fix, then disabled.
            disabledForHumanAction = true;
            const favoriteId =
              typeof taskInput.favoriteId === "string"
                ? taskInput.favoriteId
                : null;
            await TaskGuard.recordIncident(
              {
                taskId: dbTask.id,
                taskName: dbTask.routeId,
                type: TaskIncidentType.HUMAN_ACTION_REQUIRED,
                reason: `Task "${resolvedTaskName}" disabled: it needs a human before it can run again. ${logMessage ?? ""} Fix: sign in as the task owner (user ${dbTask.userId ?? "system admin"}) and give it (for uncensored-model consent: confirm the 18+ dialog in the chat, or run "vibe uncensored-consent-agree --confirm=true" as that user; for the public community rules: accept them at /threads/public, or run "vibe uncensored-consent-agree --confirm=true --acceptPublicRulesVersion=${PUBLIC_RULES_VERSION}" as that user), or point the task${favoriteId ? ` / favorite "${favoriteId}"` : ""} at another model. Then re-enable the task.`,
                metadata: {
                  routeId: dbTask.routeId,
                  errorKey: typedResult.errorType.errorKey,
                  ownerUserId: dbTask.userId,
                  favoriteId,
                  disabled: true,
                },
              },
              logger,
            );
            break;
          }

          // Retry only TRANSIENT failures (provider 5xx / rate limit /
          // network), with capped exponential backoff. Validation,
          // permission and credit failures, timeouts and watchdog
          // cancels fail immediately.
          const decision: RetryDecision =
            cancelReason !== null
              ? { retry: false, exhausted: false }
              : decideRetry({
                  attempt,
                  taskMaxRetries: maxRetries,
                  baseDelayMs: retryDelayMs,
                  failure: {
                    errorKey: typedResult.errorType.errorKey,
                    message: logMessage ?? "",
                    timedOut: finalStatus === CronTaskStatus.TIMEOUT,
                  },
                });

          if (decision.retry) {
            logger.warn(
              `Pulse: task "${resolvedTaskName}" failed transiently, retrying`,
              {
                message: logMessage,
                taskId: dbTask.id,
                routeId: dbTask.routeId,
                attempt: attempt + 1,
                retryDelayMs: decision.delayMs,
              },
            );
            await new Promise<void>((resolve) => {
              setTimeout(resolve, decision.delayMs);
            });
            continue;
          }

          logger.error(
            `Pulse: task "${resolvedTaskName}" failed after ${attempt + 1} attempt(s)`,
            {
              message: logMessage,
              taskId: dbTask.id,
              routeId: dbTask.routeId,
              errorKey: typedResult.errorType.errorKey,
              causeErrorKey: typedResult.cause?.errorType.errorKey,
              status: finalStatus,
              durationMs: Date.now() - claimed.receipt.startedAt.getTime(),
              timeoutMs,
              cancelReason,
              retriesExhausted: decision.exhausted,
              refusalDetail: {
                attempts: attempt + 1,
                resultHasCause: typedResult.cause !== undefined,
                timedOut: finalStatus === CronTaskStatus.TIMEOUT,
                cancelled: cancelReason !== null,
              },
            },
          );
          if (cancelReason === null && finalStatus === CronTaskStatus.TIMEOUT) {
            await TaskGuard.recordIncident(
              {
                taskId: dbTask.id,
                taskName: dbTask.routeId,
                type: TaskIncidentType.TIMEOUT,
                reason: `Run exceeded its ${timeoutMs}ms timeout and was aborted`,
                metadata: { timeoutMs, attempt: attempt + 1 },
              },
              logger,
            );
          } else if (cancelReason === null && decision.exhausted) {
            await TaskGuard.recordIncident(
              {
                taskId: dbTask.id,
                taskName: dbTask.routeId,
                type: TaskIncidentType.TRANSIENT_RETRY_EXHAUSTED,
                reason: `Transient failure persisted through ${attempt + 1} attempts: ${logMessage ?? ""}`,
                metadata: { attempts: attempt + 1 },
              },
              logger,
            );
          }
          break;
        }

        if (taskSucceeded) {
          results.tasksSucceeded.push(dbTask.id);
        } else if (skippedForCredits) {
          results.tasksSkipped.push(dbTask.id);
        } else {
          results.tasksFailed.push(dbTask.id);
        }

        const completedAt = new Date();
        await finish(
          finalStatus,
          completedAt,
          finalReceipt,
          skippedForCredits ? "credits" : undefined,
          disabledForHumanAction,
        );
        const finalDurationMs =
          completedAt.getTime() - claimed.receipt.startedAt.getTime();
        const newConsecutiveFailures = taskSucceeded
          ? 0
          : (dbTask.consecutiveFailures ?? 0) + (skippedForCredits ? 0 : 1);
        await notifyOwner(finalStatus, resolvedTaskName);

        // Emit task-updated (final status) to WS subscribers
        {
          const { emitTaskList, emitTaskQueue } = createTaskEmitters(
            logger,
            cronUser,
          );
          const completedPayload = {
            tasks: [
              {
                id: dbTask.id,
                lastExecutionStatus: finalStatus,
                lastExecutedAt: startedAt.toISOString(),
                lastExecutionDuration: finalDurationMs,
                consecutiveFailures: newConsecutiveFailures,
              },
            ],
          };
          emitTaskList("task-updated", {
            responseData: completedPayload,
          });
          emitTaskQueue("task-updated", {
            responseData: completedPayload,
          });
        }
      }
    } catch (unexpectedError) {
      // Catch-all: if something goes wrong outside the retry loop,
      // ensure the task doesn't stay stuck in RUNNING state forever
      logger.error(
        `Pulse: unexpected error for task "${dbTask.displayName}"`,
        parseError(unexpectedError),
      );
      results.tasksFailed.push(dbTask.id);
      const catchConsecutiveFailures = (dbTask.consecutiveFailures ?? 0) + 1;

      await recordPreparationFailure(systemLocale);
      await notifyOwner(CronTaskStatus.FAILED, resolvedTaskName);

      // Emit task-updated (FAILED) to WS subscribers
      if (taskUser) {
        const { emitTaskList, emitTaskQueue } = createTaskEmitters(
          logger,
          taskUser,
        );
        const failedPayload = {
          tasks: [
            {
              id: dbTask.id,
              lastExecutionStatus: CronTaskStatus.FAILED,
              consecutiveFailures: catchConsecutiveFailures,
            },
          ],
        };
        emitTaskList("task-updated", { responseData: failedPayload });
        emitTaskQueue("task-updated", { responseData: failedPayload });
      }
    } finally {
      endTaskPhase();
    }
  }

  /**
   * Record a pulse execution for health tracking and persist to pulseExecutions
   */
  private static async recordPulseExecution(
    isSuccessful: boolean,
    executionTimeMs: number,
    logger: EndpointLogger,
    locale: CountryLanguage,
    summary?: {
      pulseId: string;
      executedAt: string;
      totalTasksDiscovered: number;
      tasksDue: string[];
      tasksExecuted: string[];
      tasksSucceeded: string[];
      tasksFailed: string[];
      tasksSkipped: string[];
      totalExecutionTimeMs: number;
    },
  ): Promise<ResponseType<void>> {
    try {
      // Only persist failures - successful pulses are silent going forward
      if (isSuccessful) {
        return success(undefined);
      }

      // Persist to pulseExecutions table if summary is available
      if (summary) {
        await PulseHealthRepository.createExecution(
          {
            pulseId: summary.pulseId,
            executionId: crypto.randomUUID(),
            status: PulseExecutionStatus.FAILURE,
            healthStatus: PulseHealthStatus.WARNING,
            startedAt: new Date(summary.executedAt),
            completedAt: new Date(),
            durationMs: summary.totalExecutionTimeMs,
            totalTasksDiscovered: summary.totalTasksDiscovered,
            tasksDue: summary.tasksDue,
            tasksExecuted: summary.tasksExecuted,
            tasksSucceeded: summary.tasksSucceeded,
            tasksFailed: summary.tasksFailed,
            tasksSkipped: summary.tasksSkipped,
            totalExecutionTimeMs: summary.totalExecutionTimeMs,
            triggeredBy: "schedule",
          },
          locale,
          logger,
        );
      }

      // Pulses may report failures out of order. Serialize only the short
      // health-counter update, including initialization on an empty database.
      let failureMessage = "Failed to read pulse health record";
      try {
        await db.transaction(async (tx) => {
          await tx.execute(
            sql`select pg_advisory_xact_lock(hashtextextended('tasks:pulse-health', 0))`,
          );
          const [health] = await tx
            .select()
            .from(pulseHealth)
            .orderBy(desc(pulseHealth.updatedAt))
            .limit(1);
          const reportedAt = new Date();
          if (!health) {
            failureMessage = "Failed to create health record";
            await tx.insert(pulseHealth).values({
              status: PulseHealthStatus.WARNING,
              lastPulseAt: reportedAt,
              consecutiveFailures: 1,
              avgExecutionTimeMs: executionTimeMs,
              successRate: 0,
              totalExecutions: 1,
              totalSuccesses: 0,
              totalFailures: 1,
              metadata: {},
              alertsSent: 0,
              lastAlertAt: null,
              isMaintenanceMode: false,
            });
            return;
          }
          failureMessage = "Failed to update pulse health record";
          const totalExecutions = health.totalExecutions + 1;
          await tx
            .update(pulseHealth)
            .set({
              lastPulseAt: reportedAt,
              consecutiveFailures: health.consecutiveFailures + 1,
              avgExecutionTimeMs: Math.round(
                ((health.avgExecutionTimeMs || 0) + executionTimeMs) / 2,
              ),
              successRate: Math.round(
                (health.totalSuccesses / totalExecutions) * 10000,
              ),
              totalExecutions,
              totalFailures: health.totalFailures + 1,
              status: PulseHealthStatus.WARNING,
              updatedAt: reportedAt,
            })
            .where(eq(pulseHealth.id, health.id));
        });
      } catch (error) {
        logger.error(
          failureMessage,
          databaseFailureDiagnostics(parseError(error)),
        );
      }

      return success();
    } catch {
      const { t } = tasksScopedTranslation.scopedT(locale);
      return fail({
        message: t("errors.repositoryInternalError"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Get the current pulse health status for the status endpoint
   */
  static async getHealthStatus(
    locale: CountryLanguage,
    logger: EndpointLogger,
  ): Promise<ResponseType<PulseStatusResponseOutput>> {
    const healthResponse = await PulseHealthRepository.getCurrentHealth(
      locale,
      logger,
    );

    if (!healthResponse.success || !healthResponse.data) {
      return success<PulseStatusResponseOutput>({
        status: "UNKNOWN",
        lastPulseAt: null,
        successRate: null,
        totalExecutions: 0,
      });
    }

    const health = healthResponse.data;
    return success<PulseStatusResponseOutput>({
      status: health.status,
      lastPulseAt: health.lastPulseAt?.toISOString() ?? null,
      successRate: health.successRate,
      totalExecutions: health.totalExecutions,
    });
  }
}
