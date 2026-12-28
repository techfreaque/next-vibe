/**
 * Await Task Repository
 *
 * Delivers the outcome of an execute-tool dispatch. Tasks with a local row
 * settle inline; a remote dispatch without a local row may park the stream
 * until its owner reports the result.
 */

import "server-only";

import { and, desc, eq, inArray, sql } from "drizzle-orm";
import {
  isEnclosingTask,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";

import { chatMessages } from "../../agent/chat/db";
import { defaultLocale } from "../../core/i18n/core/config";
import type {
  ErrorResponseType,
  ResponseType,
} from "../../core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "../../core/route/response.schema";
import type { WidgetData } from "../../core/utils/json";
import { parseError } from "../../core/utils/parse-error";
import { db } from "../../database";
import type { JwtPayloadType } from "../../identity/auth/types";
import { UserPermissionRole } from "../../identity/roles/enum";
import type { EndpointLogger } from "../../logger/types";
import type { Platform } from "../../platforms/platforms";
import { cronTaskExecutions, cronTasks } from "../../tasks/cron/db";
import { CronTaskStatus, type CronTaskStatusValue } from "../../tasks/enum";
import { CallbackMode } from "../constants";
import { TaskCompletion } from "../repository/completion";
import { PendingCalls } from "../repository/pending-calls";
import { RemoteDispatch } from "../repository/remote";
import { REVIVAL_ALIAS as RESUME_STREAM_ALIAS } from "../revival/definition";
import type {
  AwaitTaskRequestOutput,
  AwaitTaskResponseOutput,
} from "./definition";
import type { AwaitTaskT } from "./i18n";

/** Id prefixes of the task rows a dispatch creates (task-id.ts, completion.ts). */
const DISPATCHED_TASK_ID =
  /^(?:local-bg|local-wu|remote-ws|remote-direct|escalated)-/;

export function isDispatchedTaskId(taskId: string): boolean {
  return DISPATCHED_TASK_ID.test(taskId);
}

export class AwaitTaskRepository {
  static async awaitTask(
    data: AwaitTaskRequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: AwaitTaskT,
    toolExecutionContext: ToolExecutionContext,
    platform: Platform,
  ): Promise<ResponseType<AwaitTaskResponseOutput>> {
    const { taskId } = data;
    const startedAt = performance.now();
    // Non-admins await only their own calls. A row without an owner (a system
    // cron job, a guest's call) is never theirs: await-task returns its last
    // result and then deletes the row.
    const isAdmin =
      !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN);
    const ownsCall = (ownerUserId: string | null): boolean =>
      isAdmin || (!user.isPublic && ownerUserId === user.id);
    const forbidden = (ownerUserId: string | null): ErrorResponseType => {
      logger.warn("[AwaitTask] User attempted to await a call they don't own", {
        taskId,
        taskUserId: ownerUserId,
        requestUserId: user.id,
      });
      return fail({
        message: t("post.errors.notOwner.title"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    };

    // The task a run works in ends when the run gives its answer. Waiting for it
    // from inside blocks both until the watchdog stops the task (prod 2026-12-24:
    // a sub-agent read its own task id in the parent chat and waited 10 min).
    if (isEnclosingTask(toolExecutionContext, taskId)) {
      return fail({
        message: t("post.errors.ownRun.title"),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }

    try {
      // ── Remote pending call (no DB task row — remote dispatch via execute-tool) ──
      // These live in the in-memory pending-calls registry, not in cronTasks.
      const pendingCall = await PendingCalls.getReconciled(taskId);
      if (pendingCall && !ownsCall(pendingCall.userId)) {
        return forbidden(pendingCall.userId);
      }
      if (pendingCall && !pendingCall.result && data.pollOnly) {
        return success<AwaitTaskResponseOutput>({
          status: CronTaskStatus.RUNNING,
          waiting: true,
          originalToolName: pendingCall.toolName,
          originalArgs: pendingCall.input ?? undefined,
        });
      }
      if (pendingCall) {
        // Suppress any wakeUp signal for the original dispatch tool message —
        // await-task is taking over delivery.
        AwaitTaskRepository.suppressWakeUp(
          toolExecutionContext,
          pendingCall.toolMessageId,
        );

        if (pendingCall.result) {
          PendingCalls.discard(taskId);
          logger.debug(
            "[AwaitTask] Pending remote call already completed - returning inline",
            { taskId, status: pendingCall.result.status },
          );
          return success<AwaitTaskResponseOutput>({
            status:
              pendingCall.result.status === "completed"
                ? CronTaskStatus.COMPLETED
                : CronTaskStatus.FAILED,
            result:
              pendingCall.result.status === "completed"
                ? (PendingCalls.peelReceiverEnvelope(
                    pendingCall.result.output,
                  ) ?? undefined)
                : (pendingCall.result.output ?? undefined),
            waiting: false,
            originalToolName: pendingCall.toolName,
            originalArgs: pendingCall.input ?? undefined,
          });
        }

        // Receiver-owns-task: for a remote dispatch the durable result lives in
        // the OWNER instance's task history. The local entry can be stale — a
        // detach dispatch message is never backfilled, and the result event may
        // have been consumed by ANOTHER process on this instance (its registry,
        // not ours). Ask the owner directly before parking this thread.
        if (pendingCall.instanceId) {
          const { runEndpointRemote } =
            await import("../repository/run-endpoint-remote");
          const { default: awaitTaskDefinition } = await import("./definition");
          const remote = await runEndpointRemote({
            definition: awaitTaskDefinition.POST,
            instanceId: pendingCall.instanceId,
            input: { taskId },
            user,
            locale: defaultLocale,
            logger,
            callbackMode: CallbackMode.WAIT,
            platform,
          });
          if (
            remote.success &&
            !remote.data.waiting &&
            AwaitTaskRepository.isTerminal(remote.data.status)
          ) {
            PendingCalls.discard(taskId);
            logger.debug(
              "[AwaitTask] Owner instance returned settled result — delivering inline",
              { taskId, instanceId: pendingCall.instanceId },
            );
            return success<AwaitTaskResponseOutput>({
              ...remote.data,
              originalToolName:
                remote.data.originalToolName ?? pendingCall.toolName,
              originalArgs:
                remote.data.originalArgs ?? pendingCall.input ?? undefined,
            });
          }
          logger.debug(
            "[AwaitTask] Owner instance has no settled result yet — parking locally",
            { taskId, instanceId: pendingCall.instanceId },
          );
        }

        const pendThreadId = toolExecutionContext.threadId;
        const pendToolMessageId =
          toolExecutionContext.currentToolMessageId ??
          toolExecutionContext.aiMessageId;
        if (pendThreadId && pendToolMessageId) {
          const pendModelId = await TaskCompletion.resolveStreamModelId(
            toolExecutionContext,
            user,
          );

          // Park a disabled resume-stream task with full revival context.
          // handleToolResult enables+fires it when the result event arrives.
          // restart/cross-process safety: reviveFromToolMessage reads the parked
          // task via pendingCallId stored below.
          await TaskCompletion.parkResumeStreamTask({
            taskId,
            callbackMode: CallbackMode.WAIT,
            threadId: pendThreadId,
            toolMessageId: pendToolMessageId,
            leafMessageId: toolExecutionContext.leafMessageId ?? null,
            modelId: pendModelId,
            skillId: toolExecutionContext.skillId ?? null,
            favoriteId: toolExecutionContext.favoriteId ?? null,
            subAgentDepth: toolExecutionContext.subAgentDepth ?? 0,
            ownerUserId: !user.isPublic ? user.id : null,
            selfInstanceId: null,
            logger,
          });

          // Persist callId on the await-task tool message so ANY process that
          // receives the result event can enable+fire the parked task.
          await RemoteDispatch.storePendingCallId(
            pendToolMessageId,
            taskId,
            logger,
          );

          // Close the park race: the result event may have landed in a sibling
          // process between the reconcile above and the anchor write — that
          // process saw no anchor and persisted to pending_call_results. One
          // final reconcile catches it; otherwise the park would never revive
          // (the event already fired).
          const settledLate = await PendingCalls.getReconciled(taskId);
          if (settledLate?.result) {
            PendingCalls.discard(taskId);
            logger.debug(
              "[AwaitTask] Result landed during park setup - returning inline",
              { taskId, status: settledLate.result.status },
            );
            return success<AwaitTaskResponseOutput>({
              status:
                settledLate.result.status === "completed"
                  ? CronTaskStatus.COMPLETED
                  : CronTaskStatus.FAILED,
              result:
                settledLate.result.status === "completed"
                  ? (PendingCalls.peelReceiverEnvelope(
                      settledLate.result.output,
                    ) ?? undefined)
                  : (settledLate.result.output ?? undefined),
              waiting: false,
              originalToolName: pendingCall.toolName,
              originalArgs: pendingCall.input ?? undefined,
            });
          }

          toolExecutionContext.waitingForRemoteResult = true;
          toolExecutionContext.pendingTimeoutMs = 90_000;
          logger.info(
            "[AwaitTask] Registered thread as waiter on pending remote call",
            {
              taskId,
              threadId: pendThreadId,
              toolMessageId: pendToolMessageId,
            },
          );
        } else {
          logger.warn(
            "[AwaitTask] No toolExecutionContext target - returning pending status",
            { taskId },
          );
        }

        return success<AwaitTaskResponseOutput>({
          status: CronTaskStatus.PENDING,
          waiting: true,
          originalToolName: pendingCall.toolName,
          originalArgs: pendingCall.input ?? undefined,
        });
      }

      // ── DB task row (DETACH or WAKE_UP dispatched by execute-tool) ──
      // Retry briefly to handle parallel-batch race: await-task and execute-tool
      // may run in the same parallel tool batch.
      const lookupStartedAt = performance.now();
      const maxLookupAttempts = 5;
      let task = null;
      // Only rows a dispatch created (execute-tool background/wakeUp, an
      // escalated tool): a scheduled job is never awaited, and never deleted.
      for (
        let attempt = 0;
        isDispatchedTaskId(taskId) && attempt < maxLookupAttempts;
        attempt++
      ) {
        const [found] = await db
          .select()
          .from(cronTasks)
          .where(eq(cronTasks.id, taskId))
          .limit(1);
        if (found) {
          task = found;
          break;
        }
        if (attempt + 1 < maxLookupAttempts) {
          await new Promise((resolve) => {
            setTimeout(resolve, 200);
          });
        }
      }

      if (!task) {
        logger.error("[AwaitTask] Task not found", {
          taskId,
          refusalDetail: {
            dispatchKind:
              /^(local-bg|local-wu|remote-ws|remote-direct)-/.exec(
                taskId,
              )?.[1] ?? "unknown",
            lookupAttempts: maxLookupAttempts,
            lookupElapsedMs: Math.round(performance.now() - lookupStartedAt),
            pendingDispatchFound: false,
            threadId: toolExecutionContext.threadId,
            streamRunId: toolExecutionContext.streamRunId,
            toolMessageId: toolExecutionContext.currentToolMessageId,
            platform,
            actor: user.isPublic ? "guest" : "authenticated",
          },
        });
        return fail({
          message: t("post.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      if (!ownsCall(task.userId)) {
        return forbidden(task.userId);
      }

      const originalToolName = task.routeId ?? undefined;
      const cleanTaskInput = task.taskInput ?? {};
      const originalArgs =
        Object.keys(cleanTaskInput).length > 0 ? cleanTaskInput : undefined;

      // Compute the tool message ID upfront — available from toolExecutionContext regardless of task state.
      const effectiveToolMessageId =
        toolExecutionContext.currentToolMessageId ??
        toolExecutionContext.aiMessageId;

      // Already terminal — return result inline.
      if (AwaitTaskRepository.isTerminal(task.lastExecutionStatus)) {
        logger.debug("[AwaitTask] Task already completed - returning result", {
          taskId,
          status: task.lastExecutionStatus,
        });

        // Task execution history is the canonical result store for EVERY mode
        // (detach never backfills the tool message). Read it first; only fall
        // back to the tool-message backfill (wakeUp/wait) if history is empty.
        const { result: historyResult, status: historyStatus } =
          await AwaitTaskRepository.readStoredResult(taskId);
        let storedResult = historyResult;
        if (storedResult === undefined && effectiveToolMessageId) {
          // Poll briefly: the DB row flips terminal before the tool message backfill lands.
          for (let attempt = 0; attempt < 15; attempt++) {
            const [toolMessage] = await db
              .select({ metadata: chatMessages.metadata })
              .from(chatMessages)
              .where(eq(chatMessages.id, effectiveToolMessageId))
              .limit(1);
            const toolCall = toolMessage?.metadata?.toolCall;
            const terminal =
              toolCall?.status === "completed" || toolCall?.status === "failed";
            if (terminal) {
              const backfilled = toolCall.result;
              if (backfilled !== null && backfilled !== undefined) {
                storedResult = backfilled;
              }
              break;
            }
            await new Promise<void>((resolve) => {
              setTimeout(resolve, 200);
            });
          }
        }

        // Suppress any pending wakeUp revival — we're delivering inline.
        AwaitTaskRepository.suppressWakeUp(
          toolExecutionContext,
          effectiveToolMessageId ?? null,
        );

        await AwaitTaskRepository.cleanupTask(taskId, logger);

        return success<AwaitTaskResponseOutput>({
          status: AwaitTaskRepository.resultStatus(
            task.lastExecutionStatus,
            historyStatus,
          ),
          result: storedResult !== undefined ? storedResult : undefined,
          waiting: false,
          originalToolName,
          originalArgs,
        });
      }

      if (data.pollOnly) {
        return success<AwaitTaskResponseOutput>({
          status: task.lastExecutionStatus ?? CronTaskStatus.PENDING,
          waiting: true,
          originalToolName,
          originalArgs,
        });
      }

      const effectiveThreadId = toolExecutionContext.threadId;
      // Await-task takes over delivery in the current call. A second wake-up
      // would revive the same stream and make it ask for the result again.
      if (effectiveThreadId && effectiveToolMessageId) {
        AwaitTaskRepository.suppressWakeUp(
          toolExecutionContext,
          effectiveToolMessageId,
        );
      }

      // The task runner decides when the task has timed out. Use completion
      // signals for local workers and recheck the indexed row for completions
      // written by another process, until the task settles or the caller leaves.
      const waitStartedAt = performance.now();
      const { abortSignal } = toolExecutionContext;
      let completedStatus: typeof CronTaskStatusValue | null = null;
      while (!abortSignal.aborted) {
        const [row] = await db
          .select({ status: cronTasks.lastExecutionStatus })
          .from(cronTasks)
          .where(eq(cronTasks.id, taskId))
          .limit(1);
        if (!row || AwaitTaskRepository.isTerminal(row.status)) {
          completedStatus = row?.status ?? null;
          break;
        }
        await PendingCalls.waitForTaskCompletion(taskId, 500);
      }
      if (completedStatus === null && abortSignal.aborted) {
        return success<AwaitTaskResponseOutput>({
          status: CronTaskStatus.CANCELLED,
          waiting: false,
          originalToolName,
          originalArgs,
        });
      }
      if (completedStatus !== null) {
        const completedAt = performance.now();
        const {
          result: inlineResult,
          durationMs: taskExecutionMs,
          status: historyStatus,
        } = await AwaitTaskRepository.readStoredResult(taskId);
        const status = AwaitTaskRepository.resultStatus(
          completedStatus,
          historyStatus,
        );
        await AwaitTaskRepository.cleanupTask(taskId, logger);
        logger.info(
          "[AwaitTask] Task completed during inline wait — delivering inline",
          {
            taskId,
            status,
            originalToolName,
            taskExecutionMs,
            lookupMs: Math.round(waitStartedAt - startedAt),
            completionWaitMs: Math.round(completedAt - waitStartedAt),
            resultReadMs: Math.round(performance.now() - completedAt),
          },
        );
        return success<AwaitTaskResponseOutput>({
          status,
          result: inlineResult,
          waiting: false,
          originalToolName,
          originalArgs,
        });
      }

      // The row vanished mid-wait. A sibling may have settled it, so read
      // execution history before reporting the missing result.
      logger.warn(
        "[AwaitTask] Inline wait ended without a terminal row — delivering best-effort",
        { taskId, threadId: effectiveThreadId },
      );
      const { result: fallbackResult, status: historyStatus } =
        await AwaitTaskRepository.readStoredResult(taskId);
      // Only clean up when a terminal history row already exists; if the task
      // is still running, deleting its parent cron_tasks row causes the
      // worker's final execution-history insert to fail on the FK constraint
      // (prod fEJXJUSZqFTKu487).
      if (historyStatus !== undefined) {
        await AwaitTaskRepository.cleanupTask(taskId, logger);
      }
      return success<AwaitTaskResponseOutput>({
        status: AwaitTaskRepository.resultStatus(undefined, historyStatus),
        result: fallbackResult,
        waiting: false,
        originalToolName,
        originalArgs,
      });
    } catch (error) {
      const msg = parseError(error).message;
      logger.error("[AwaitTask] Failed", { taskId, error: msg });
      return fail({
        message: t("post.errors.internal.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  private static readonly TERMINAL_STATUSES: ReadonlyArray<
    typeof CronTaskStatusValue
  > = [
    CronTaskStatus.COMPLETED,
    CronTaskStatus.FAILED,
    CronTaskStatus.ERROR,
    CronTaskStatus.TIMEOUT,
    CronTaskStatus.CANCELLED,
  ];

  /** Whether the task runner has recorded a final outcome. */
  private static isTerminal(
    status: typeof CronTaskStatusValue | null,
  ): status is typeof CronTaskStatusValue {
    return (
      status !== null && AwaitTaskRepository.TERMINAL_STATUSES.includes(status)
    );
  }

  /** Older workers recorded the actual failure in history but completed the task row. */
  private static resultStatus(
    taskStatus: typeof CronTaskStatusValue | null | undefined,
    historyStatus: typeof CronTaskStatusValue | undefined,
  ): typeof CronTaskStatusValue {
    if (
      taskStatus === CronTaskStatus.COMPLETED &&
      historyStatus === CronTaskStatus.FAILED
    ) {
      return historyStatus;
    }
    return taskStatus ?? historyStatus ?? CronTaskStatus.FAILED;
  }

  /** Latest execution-history result for a task, or undefined when empty. */
  private static async readStoredResult(taskId: string): Promise<{
    result: WidgetData | undefined;
    durationMs: number | null;
    status: typeof CronTaskStatusValue | undefined;
  }> {
    const [execRow] = await db
      .select({
        result: cronTaskExecutions.result,
        durationMs: cronTaskExecutions.durationMs,
        status: cronTaskExecutions.status,
      })
      .from(cronTaskExecutions)
      .where(eq(cronTaskExecutions.taskId, taskId))
      .orderBy(desc(cronTaskExecutions.startedAt))
      .limit(1);
    return {
      result: execRow?.result ?? undefined,
      durationMs: execRow?.durationMs ?? null,
      status:
        execRow && AwaitTaskRepository.isTerminal(execRow.status)
          ? execRow.status
          : undefined,
    };
  }

  /**
   * Suppress the pending wakeUp revival for a dispatch tool message —
   * await-task is taking over delivery of the result.
   */
  private static suppressWakeUp(
    toolExecutionContext: ToolExecutionContext,
    toolMessageId: string | null | undefined,
  ): void {
    if (!toolExecutionContext || !toolMessageId) {
      return;
    }
    if (!toolExecutionContext.suppressedWakeUpToolMessageIds) {
      toolExecutionContext.suppressedWakeUpToolMessageIds = new Set();
    }
    toolExecutionContext.suppressedWakeUpToolMessageIds.add(toolMessageId);
  }

  /**
   * Grace period before actually deleting a completed task row - see
   * RevivalRepository.CLEANUP_GRACE_PERIOD_MS (execute-tool/revival/repository.ts)
   * for why: a retry/duplicate report within this window needs the row to
   * still exist so the idempotency check catches it instead of a false 404.
   */
  private static readonly CLEANUP_GRACE_PERIOD_MS = 60_000;

  /**
   * Delete a completed task row and any pending resume-stream cron task.
   * Never deletes a task whose row is still running/pending so an in-flight
   * worker can still record its execution history.
   */
  static async deleteTerminalTaskRows(taskId: string): Promise<void> {
    await db
      .delete(cronTasks)
      .where(
        sql`${cronTasks.tags} @> ${JSON.stringify([taskId])}::jsonb AND ${cronTasks.routeId} = ${RESUME_STREAM_ALIAS}`,
      );
    await db
      .delete(cronTasks)
      .where(
        and(
          eq(cronTasks.id, taskId),
          inArray(
            cronTasks.lastExecutionStatus,
            AwaitTaskRepository.TERMINAL_STATUSES,
          ),
        ),
      );
  }

  /** Delete the task row and any pending resume-stream cron task (non-fatal, deferred). */
  private static async cleanupTask(
    taskId: string,
    logger: EndpointLogger,
  ): Promise<void> {
    setTimeout(() => {
      void (async (): Promise<void> => {
        try {
          await AwaitTaskRepository.deleteTerminalTaskRows(taskId);
        } catch (cleanupErr) {
          logger.warn("[AwaitTask] Cleanup failed (non-fatal)", {
            taskId,
            error:
              cleanupErr instanceof Error
                ? cleanupErr.message
                : String(cleanupErr),
          });
        }
      })();
    }, AwaitTaskRepository.CLEANUP_GRACE_PERIOD_MS);
  }
}
