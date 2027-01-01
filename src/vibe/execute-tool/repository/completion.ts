/**
 * Task completion — backfill/emit/revival policy, wakeUp-confirm race,
 * escalation task row, stream-model resolution.
 *
 * TaskCompletion.handle is called after any tool task finishes (local
 * goroutine, remote HTTP/WS, self-escalated tool, or complete-task endpoint):
 * 1. Backfill result into the originating tool call message in DB (cache-stable
 *    via sortObjectKeys)
 * 2. Emit TASK_COMPLETED WS event (UI notification only)
 * 3. For callbackMode=wakeUp or wait: always schedule a resume-stream one-shot
 *    cron task. resume-stream checks isStreaming:
 *      true  → result already in DB from step 1; live loop picks it up naturally
 *      false → runs runHeadlessAiStream(threadMode:"append") to continue the thread
 */

import "server-only";

import { and, eq, gt, like, ne, sql } from "drizzle-orm";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import { z } from "zod";

import { NotificationType } from "@/notifications/enum";
import { NotificationsRepository } from "@/notifications/repository";

import type { ChatModelId } from "../../agent/ai-stream/models";
import {
  logToolCallFailure,
  parseToolFailureOutput,
  toolCallTarget,
} from "../../agent/ai-stream/repository/tools/tool-failure-log";
import { getEnvAvailability } from "../../agent/availability/env-availability";
import type { MessageMetadata, ToolCall } from "../../agent/chat/db";
import { chatMessages, chatThreads } from "../../agent/chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../agent/chat/enum";
import { createMessagesEmitter } from "../../agent/chat/threads/[threadId]/messages/emitter";
import { isCompletedMediaToolResult } from "../../agent/chat/threads/media/items";
import { publishMediaChangeByThread } from "../../agent/chat/threads/media/list-invalidation";
import {
  openMediaCalls,
  stillBeingMade,
} from "../../agent/media/shared/media-call-scope";
import type { CountryLanguage } from "../../core/i18n/core/config";
import type { ErrorResponseType } from "../../core/route/response.schema";
import {
  ErrorResponseTypes,
  failInline,
} from "../../core/route/response.schema";
import { RUN_HEARTBEAT_INTERVAL_MS } from "../../core/run-liveness";
import { type WidgetData, WidgetDataSchema } from "../../core/utils/json";
import { parseError } from "../../core/utils/parse-error";
import { db } from "../../database";
import type { DbTransaction } from "../../database/utils/repository-helpers";
import type {
  JwtPayloadType,
  JwtPrivatePayloadType,
} from "../../identity/auth/types";
import { copyHttpFailureSource } from "../../logger/security-event";
import type { EndpointLogger } from "../../logger/types";
import { cronTasks, dbUserIdToOwner } from "../../tasks/cron/db";
import { createTaskEmitters } from "../../tasks/cron/emitter";
import { publishTaskListChanges } from "../../tasks/cron/list-invalidation";
import { CronTasksRepository } from "../../tasks/cron/repository";
import { resolveTaskOwnerUser } from "../../tasks/cron/resolve-task-user";
import { TASK_RUN_OWNER } from "../../tasks/cron/run-owner";
import {
  CronTaskPriority,
  CronTaskStatus,
  TaskCategory,
  TaskOutputMode,
} from "../../tasks/enum";
import { CallbackMode, type CallbackModeValue } from "../constants";
import {
  endpoints as revivalEndpoints,
  REVIVAL_ALIAS as RESUME_STREAM_ALIAS,
  type RevivalRequestOutput,
} from "../revival/definition";
import { scopedTranslation as revivalScopedTranslation } from "../revival/i18n";
import { withPeerFailure } from "./remote-failure";
import { announceAnswered } from "./remote-wake-ups";
import { PARKED_RESUME_TASK_PREFIX } from "./task-id";
import type { WakeUpConfirmRaceResult } from "./types-dispatch";

export class TaskCompletion {
  /** Tells the owner that a background run waits in its chat for a yes or no. */
  static async notifyWaitsForApproval(
    run: {
      userId: string;
      runId: string;
      threadId: string;
      rootFolderId: string;
      name: string;
    },
    logger: EndpointLogger,
  ): Promise<void> {
    await NotificationsRepository.notify(
      {
        userId: run.userId,
        type: NotificationType.WAITS_FOR_APPROVAL,
        params: { name: run.name },
        link: `/threads/${run.rootFolderId}/${run.threadId}`,
        dedupeKey: `approval:${run.runId}`,
        metadata: { threadId: run.threadId },
      },
      logger,
    );
  }

  /**
   * Serialize a handler's fail() response into the stored task output,
   * preserving the EXACT ErrorResponseType shape ({ success:false, message,
   * errorType, cause? }). The dispatch tool message backfill,
   * the execution-history row, the wakeUp deferred result and the relay wire
   * all read this object — nulling it surfaced failed tasks as a bare
   * { success:false, status:"failed" } with the real cause (e.g. an
   * insufficient-credits 403 from a media-gen sub-stream) lost.
   */
  static failedOutput(error: ErrorResponseType): Record<string, WidgetData> {
    const output: Record<string, WidgetData> = {
      success: false,
      message: error.message,
      errorType: {
        errorKey: error.errorType.errorKey,
        errorCode: error.errorType.errorCode,
      },
      ...(error.cause
        ? { cause: TaskCompletion.failedOutput(error.cause) }
        : {}),
    };
    // The refusal's denial code stays with it, in process only.
    copyHttpFailureSource(error, output);
    return output;
  }

  /**
   * Same ErrorResponseType shape for failures that never produced a fail()
   * response (thrown exception, goroutine timeout) — the raw message with an
   * internal-error type, so consumers see one uniform failed-output contract.
   */
  static failedOutputFromMessage(
    errorMessage: string,
    errorType: ErrorResponseType["errorType"] = ErrorResponseTypes.INTERNAL_ERROR,
  ): Record<string, WidgetData> {
    return {
      success: false,
      message: errorMessage,
      errorType: {
        errorKey: errorType.errorKey,
        errorCode: errorType.errorCode,
      },
    };
  }

  /**
   * The error row of a call that failed after its turn moved on (DETACH,
   * WAKE_UP, a parked WAIT, an escalated or remote call). The loop only saw
   * the dispatch succeed, so its result layer never logs these; every settle
   * path below does, once, through the shared tool-failure log.
   */
  static async logFailedOutcome(params: {
    /** Names the tool, model and mode; null when no message anchors the call. */
    toolMessageId: string | null;
    output: WidgetData | null | undefined;
    taskId: string;
    toolName?: string;
    callbackMode?: CallbackModeValue | null;
    /** Log only when the message was dispatched in this mode. */
    onlyMode?: CallbackModeValue;
    logger: EndpointLogger;
  }): Promise<void> {
    const { output, logger } = params;
    let message:
      | { metadata: MessageMetadata | null; model: ChatModelId | null }
      | undefined;
    if (params.toolMessageId) {
      try {
        [message] = await db
          .select({
            metadata: chatMessages.metadata,
            model: chatMessages.model,
          })
          .from(chatMessages)
          .where(eq(chatMessages.id, params.toolMessageId))
          .limit(1);
      } catch (error) {
        // The failure below is still logged, without the message's facts.
        logger.warn("[TaskCompletion] Failed call's message was not readable", {
          taskId: params.taskId,
          error: parseError(error).message,
        });
      }
    }
    const toolCall = message?.metadata?.toolCall;
    if (params.onlyMode && toolCall?.callbackMode !== params.onlyMode) {
      return;
    }
    const toolName = toolCall?.toolName ?? params.toolName ?? "";
    logToolCallFailure({
      logger,
      toolCallId: toolCall?.toolCallId ?? params.taskId,
      toolName,
      targetToolName: toolCall
        ? toolCallTarget(toolName, toolCall.args)
        : undefined,
      error: TaskCompletion.failedOutputError(
        output,
        (toolCall && toolCallTarget(toolName, toolCall.args)) ?? toolName,
      ),
      model: message?.model ?? "",
      callbackMode: params.callbackMode ?? toolCall?.callbackMode,
      args: toolCall?.args,
    });
  }

  /** The failure inside a stored or relayed output, whatever wrote it. */
  static failedOutputError(
    output: WidgetData | null | undefined,
    toolName: string | undefined,
  ): ErrorResponseType {
    const stored =
      output !== null && typeof output === "object"
        ? parseToolFailureOutput(output)
        : undefined;
    if (stored) {
      return stored;
    }
    const relayed = z
      .object({
        message: z.string().optional(),
        error: z.string().optional(),
        errorKey: z.string().optional(),
      })
      .safeParse(output).data;
    const error = failInline({
      // Only its digest is logged.
      message: relayed?.message ?? relayed?.error ?? "Tool execution failed",
      errorType:
        Object.values(ErrorResponseTypes).find(
          (type) => type.errorKey === relayed?.errorKey,
        ) ?? ErrorResponseTypes.INTERNAL_ERROR,
    });
    // A flat errorKey is the wire shape of a connected instance's failure.
    return relayed?.errorKey === undefined
      ? error
      : withPeerFailure(error, output, { toolName });
  }

  static async handle(params: {
    /** Typed revival context - read from cron_tasks wakeUp* columns (not from taskInput JSON) */
    toolMessageId: string;
    threadId: string | null;
    callbackMode: CallbackModeValue | null;
    status: string;
    output: WidgetData | null;
    taskId: string;
    /** Revival routing - typed columns from the cron task row */
    modelId?: ChatModelId | null;
    skillId?: string | null;
    favoriteId?: string | null;
    /** Branch leaf message ID at tool-call time - typed column wakeUpLeafMessageId */
    leafMessageId?: string | null;
    /** The resolved task owner - must come from resolveTaskOwnerUser(), never fabricated */
    ownerUser: JwtPrivatePayloadType;
    logger: EndpointLogger;
    /**
     * When provided, fire resume-stream directly instead of waiting for the cron pulse.
     * Always provided for local wakeUp/wait flows. Falls back to the cron task as a
     * safety net (no-op if already claimed by direct fire).
     * The ownerUser is always used as the identity - this is only the locale signal.
     */
    directResumeLocale?: CountryLanguage;
    /**
     * When provided, pin the resume-stream cron task to this instance via targetInstance.
     * Used by the /report endpoint so the task only runs on the instance that originated
     * the thread (Thea), not on Hermes which also polls the cron table.
     */
    selfInstanceId?: string | null;
    /** Abort signal from the originating route/task handler - propagated to revival headless stream */
    abortSignal: AbortSignal;
    /** Sub-agent nesting depth from the original stream - preserved across task completion/revival */
    subAgentDepth: number;
    /** Stopped on purpose (watchdog, admin): the call did not fail. */
    stopped?: boolean;
  }): Promise<void> {
    const {
      toolMessageId,
      threadId,
      callbackMode,
      status,
      output,
      taskId,
      modelId,
      skillId,
      favoriteId,
      leafMessageId,
      ownerUser,
      logger,
      directResumeLocale,
      selfInstanceId,
      abortSignal,
      subAgentDepth,
    } = params;

    // `status` reaches this method in TWO shapes depending on the caller:
    //   • the CronTaskStatus enum value ("status.completed") — cron/task paths
    //   • the raw wire literal ("completed") — reviveFromToolMessage, which
    //     forwards the tool-execute-result event's { status: "completed" }.
    // Treat BOTH success spellings as success; anything else is a failure.
    // (Missing this equated a successful direct-http wakeUp result with "failed"
    // — the deferred tool message rendered a red Error badge despite a valid
    // result payload.)
    const toolStatus =
      status === CronTaskStatus.COMPLETED || status === "completed"
        ? "completed"
        : "failed";

    if (
      toolStatus === "failed" &&
      status !== CronTaskStatus.CANCELLED &&
      !params.stopped
    ) {
      await TaskCompletion.logFailedOutcome({
        toolMessageId: toolMessageId || null,
        output,
        taskId,
        callbackMode,
        logger,
      });
    }

    // 1. Backfill result into the originating tool call message (cache-stable).
    //    The tool message is the canonical result store for every callback mode
    //    and every execution location. wakeUp defers the write to resume-stream
    //    (sequenceId check); all other modes backfill here.
    if (toolMessageId) {
      try {
        const [existing] = await db
          .select({
            metadata: chatMessages.metadata,
            threadId: chatMessages.threadId,
            authorId: chatMessages.authorId,
          })
          .from(chatMessages)
          .where(eq(chatMessages.id, toolMessageId));

        if (existing) {
          const toolCall = existing.metadata?.toolCall;
          // Apply sortObjectKeys to result for cache-stable serialization - same as ToolResultHandler
          const parsedOutput =
            output !== null && output !== undefined
              ? WidgetDataSchema.safeParse(JSON.parse(JSON.stringify(output)))
              : null;
          const stableResult =
            output !== null && output !== undefined
              ? TaskCompletion.sortObjectKeys(
                  parsedOutput?.success ? parsedOutput.data : output,
                )
              : undefined;

          // DETACH: fire-and-forget — NEVER backfills the dispatch tool message.
          // The result lives only in task execution history; await-task retrieves
          // it (and cleans the task up). wakeUp: resume-stream owns the backfill
          // (sequenceId check). All other modes (wait, endLoop, approve) backfill
          // the original tool message here — it is their canonical result store.
          // (When await-task registers a waiter it upgrades the mode to WAIT, so
          // the awaited detach DOES backfill via that path.)
          if (
            callbackMode !== CallbackMode.WAKE_UP &&
            callbackMode !== CallbackMode.DETACH
          ) {
            const settledToolCall: ToolCall | undefined = toolCall
              ? {
                  ...toolCall,
                  status: toolStatus,
                  result: stableResult,
                  // A stopped call that went on has its result now.
                  ...(toolCall.status === "pending" && { isStopped: false }),
                  isPartial: false,
                  // Keep the task discoverable after replacing its placeholder.
                  remoteTaskId: taskId,
                }
              : undefined;
            const [written] = await db
              .update(chatMessages)
              .set({
                metadata: {
                  ...existing.metadata,
                  toolCall: settledToolCall,
                },
                updatedAt: new Date(),
              })
              .where(eq(chatMessages.id, toolMessageId))
              .returning({ threadId: chatMessages.threadId });
            if (written && isCompletedMediaToolResult(settledToolCall)) {
              await publishMediaChangeByThread(written.threadId, logger);
            }

            logger.debug(
              "[TaskCompletion] Backfilled tool message with result",
              {
                toolMessageId,
                toolStatus,
                taskId,
              },
            );

            // Mirror the backfill to peers when this thread is a REMOTE-folder
            // mirror. The live relay stream has already closed by the time a
            // detach/endLoop task completes, so the only way the result reaches
            // the caller's mirror is the sync channel (push-pull on connect +
            // live event push). pushThreadSync no-ops for non-mirrored threads.
            if (existing.threadId) {
              const { pushThreadSync } =
                await import("../../agent/chat/threads/sync-provider");
              await pushThreadSync(existing.threadId, ownerUser.id, logger);
            }
          } else {
            logger.debug(
              "[TaskCompletion] wakeUp - backfill deferred to resume-stream (sequenceId check)",
              { toolMessageId, taskId },
            );
          }
        } else {
          logger.warn("[TaskCompletion] Tool message not found for backfill", {
            toolMessageId,
            taskId,
          });
        }
      } catch (err) {
        logger.error("[TaskCompletion] Failed to backfill tool message", {
          toolMessageId,
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }

    // Fetch rootFolderId once for all WS emits that need it.
    const [threadRow] = threadId
      ? await db
          .select({ rootFolderId: chatThreads.rootFolderId })
          .from(chatThreads)
          .where(eq(chatThreads.id, threadId))
          .limit(1)
      : [];

    // 2. Emit TASK_COMPLETED WS event (UI notification only)
    if (threadId && threadRow) {
      createMessagesEmitter(logger, ownerUser, {
        threadId,
        rootFolderId: threadRow.rootFolderId,
      })("task-completed", {
        responseData: { backgroundTasks: [{ id: taskId }] },
      });

      logger.debug("[TaskCompletion] Emitted TASK_COMPLETED WS event", {
        threadId,
        taskId,
        toolMessageId,
      });
    }

    // 2a. Emit task-updated to task list/queue WS channels
    {
      publishTaskListChanges([{ userId: ownerUser.id }], logger);
      const { emitTaskList, emitTaskQueue } = createTaskEmitters(
        logger,
        ownerUser,
      );
      const taskPayload = {
        tasks: [
          {
            id: taskId,
            lastExecutionStatus:
              toolStatus === "completed"
                ? CronTaskStatus.COMPLETED
                : CronTaskStatus.FAILED,
          },
        ],
      };
      emitTaskList("task-updated", { responseData: taskPayload });
      emitTaskQueue("task-updated", { responseData: taskPayload });
    }

    // 2a'. Persist a notification for the owner so finished background work
    //    surfaces in the bell even if they are offline. WAIT/APPROVE are skipped:
    //    the user is live in the stream that is waiting on this result.
    if (
      callbackMode !== CallbackMode.WAIT &&
      callbackMode !== CallbackMode.APPROVE
    ) {
      try {
        const [taskRow] = await db
          .select({ displayName: cronTasks.displayName })
          .from(cronTasks)
          .where(eq(cronTasks.id, taskId))
          .limit(1);
        await NotificationsRepository.notify(
          {
            userId: ownerUser.id,
            type:
              toolStatus === "completed"
                ? NotificationType.TASK_COMPLETE
                : NotificationType.TASK_FAILED,
            params: { name: taskRow?.displayName },
            link:
              threadId && threadRow
                ? `/threads/${threadRow.rootFolderId}/${threadId}`
                : null,
            dedupeKey: `task:${taskId}`,
            metadata: {
              taskId,
              threadId: threadId ?? null,
              status: toolStatus,
            },
          },
          logger,
        );
      } catch (notifyErr) {
        logger.warn("[TaskCompletion] Failed to create notification", {
          taskId,
          error:
            notifyErr instanceof Error ? notifyErr.message : String(notifyErr),
        });
      }
    }

    // 2b. No-revival modes (endLoop, detach): the task is done and no AI
    //    continuation follows — reconcile the thread state. A stream that died
    //    into 'waiting' on this task returns to 'idle' unless OTHER work is
    //    still pending (clearStreamingState re-evaluates tasks, scheduled
    //    revivals and in-flight remote calls).
    if (
      (callbackMode === CallbackMode.END_LOOP ||
        callbackMode === CallbackMode.DETACH) &&
      threadId
    ) {
      try {
        const { clearStreamingState } =
          await import("../../agent/ai-stream/repository/run-state/stream");

        // Skip if the parent stream is still active: a fast-completing detach
        // goroutine must not set the thread idle while the AI is still in its
        // tool-call loop (e.g. about to call await-task). Check via DB since
        // StreamRegistry may be a different module instance in the same process.
        const [currentThread] = await db
          .select({
            streamingState: chatThreads.streamingState,
            rootFolderId: chatThreads.rootFolderId,
          })
          .from(chatThreads)
          .where(eq(chatThreads.id, threadId))
          .limit(1);
        if (currentThread?.streamingState === ThreadStreamingState.STREAMING) {
          // The designed outcome for a fast detach (the live stream owns the
          // state and clears it itself) - info, not a warning.
          logger.info(
            "[TaskCompletion] no-revival completion - stream still active, skipping clearStreamingState",
            { threadId, taskId, callbackMode },
          );
        } else if (currentThread) {
          const cleared = await clearStreamingState(
            threadId,
            logger,
            ownerUser,
            undefined,
          );
          createMessagesEmitter(logger, ownerUser, {
            threadId,
            rootFolderId: currentThread.rootFolderId,
          })("streaming-state-changed", {
            responseData: { streamingState: cleared.state },
          });
          // Also update the thread LIST so sidebar badges reflect the new state.
          const { createThreadsGetEmitter } =
            await import("../../agent/chat/threads/emitter");
          createThreadsGetEmitter(logger, ownerUser, {
            rootFolderId: currentThread.rootFolderId,
            subFolderId: null,
          })("streaming-state-changed", {
            responseData: {
              threads: [{ id: threadId, streamingState: cleared.state }],
            },
          });
          logger.debug(
            "[TaskCompletion] no-revival completion - thread state reconciled",
            { threadId, taskId, callbackMode, state: cleared.state },
          );
        }
      } catch (clearErr) {
        logger.warn("[TaskCompletion] Failed to reconcile thread state", {
          threadId,
          error:
            clearErr instanceof Error ? clearErr.message : String(clearErr),
        });
      }
    }

    // 3. Schedule a resume-stream one-shot cron task for wakeUp or wait modes.
    //    resume-stream checks isStreaming:
    //      isStreaming=true  → emit TOOL_RESULT WS, live loop picks up result naturally
    //      isStreaming=false → insert deferred msg pair + fire headless revival stream
    const end =
      (callbackMode === CallbackMode.WAKE_UP ||
        callbackMode === CallbackMode.WAIT) &&
      threadId
        ? await TaskCompletion.closePark(taskId, toolStatus)
        : undefined;
    if (threadId && end && !end.stopped) {
      try {
        const resumeTaskId = `resume-stream-${taskId}-${Date.now()}`;
        const nonNullThreadId = threadId;

        logger.debug("[TaskCompletion] Scheduling resume-stream task", {
          threadId,
          toolMessageId,
          taskId,
          callbackMode,
          resumeTaskId,
        });

        const wakeUpResult: Record<string, WidgetData> | undefined =
          callbackMode === CallbackMode.WAKE_UP || end.turnStopped
            ? output !== undefined &&
              output !== null &&
              typeof output === "object" &&
              !Array.isArray(output) &&
              !(output instanceof Date)
              ? output
              : toolStatus === "failed"
                ? { success: false, status: "failed" }
                : undefined
            : undefined;

        const resumeInput = await CronTasksRepository.insertTyped(
          revivalEndpoints.POST,
          {
            id: resumeTaskId,
            shortId: resumeTaskId,
            routeId: RESUME_STREAM_ALIAS,
            displayName: `Resume stream for ${taskId}`,
            category: TaskCategory.SYSTEM,
            schedule: "* * * * *",
            priority: CronTaskPriority.HIGH,
            enabled: true,
            runOnce: true,
            taskInput: {
              threadId: nonNullThreadId,
              callbackMode: callbackMode ?? undefined,
              ...(modelId ? { modelId } : {}),
              ...(skillId ? { skillId } : {}),
              ...(favoriteId ? { favoriteId } : {}),
              ...(toolMessageId ? { wakeUpToolMessageId: toolMessageId } : {}),
              ...(leafMessageId ? { leafMessageId } : {}),
              subAgentDepth,
              ...(callbackMode === CallbackMode.WAKE_UP || end.turnStopped
                ? { wakeUpStatus: toolStatus, wakeUpResult }
                : {}),
              ...(end.turnStopped && { turnStopped: true }),
              wakeUpTaskId: taskId,
              resumeTaskId,
            },
            outputMode: TaskOutputMode.STORE_ONLY,
            notificationTargets: [],
            tags: [RESUME_STREAM_ALIAS, taskId],
            hidden: true,
            userId: ownerUser.id,
            ...(selfInstanceId ? { targetInstance: selfInstanceId } : {}),
          },
        );

        logger.debug("[TaskCompletion] resume-stream task scheduled", {
          resumeTaskId,
          threadId,
          taskId,
        });

        // Direct fire: when directResumeLocale is provided (local flows), fire
        // resume-stream immediately instead of waiting for the cron pulse. The cron
        // task above serves as a safety net - resume-stream's atomic isStreaming
        // claim prevents double-firing. Use the task owner's user (built from
        // task.userId) so the revival headless stream runs with the correct leadId
        // for credit validation - not the complete-task caller's identity.
        if (directResumeLocale) {
          // Claim the one-shot row before firing — the same enabled→false claim
          // the pulse uses — so exactly one of direct-fire / pulse executes this
          // revival, and stream-exit verdicts never count an in-flight revival
          // as still scheduled.
          const claimedRows = await db
            .update(cronTasks)
            .set({ enabled: false, updatedAt: new Date() })
            .where(
              and(eq(cronTasks.id, resumeTaskId), eq(cronTasks.enabled, true)),
            )
            .returning({ id: cronTasks.id });
          if (claimedRows.length > 0) {
            await TaskCompletion.fireClaimedRevival({
              taskId: resumeTaskId,
              input: resumeInput,
              ownerUser,
              locale: directResumeLocale,
              logger,
              abortSignal,
              subAgentDepth,
            });
            logger.debug("[TaskCompletion] Fired resume-stream directly", {
              resumeTaskId,
              threadId,
            });
          } else {
            logger.debug(
              "[TaskCompletion] resume-stream row already claimed - skipping direct fire",
              { resumeTaskId, threadId },
            );
          }
        }
      } catch (err) {
        logger.error("[TaskCompletion] Failed to schedule resume-stream task", {
          threadId,
          taskId,
          callbackMode,
          error: err instanceof Error ? err.message : String(err),
          stack: err instanceof Error ? err.stack : undefined,
          detail: JSON.stringify(
            err,
            Object.getOwnPropertyNames(err instanceof Error ? err : {}),
          ),
        });
      }
    }
  }

  /**
   * wakeUp confirmation race detection.
   *
   * When a tool with callbackMode=wakeUp also requiresConfirmation, confirmation
   * may arrive before OR after the background goroutine finishes. This lives
   * here because it queries cronTasks — execute-tool's internal state.
   *
   * Case A — wakeUp completed BEFORE confirm: a newer sequence already exists
   * in the thread (the revival AI turn wrote it). The confirm handler should
   * insert a deferred message as a leaf child.
   *
   * Case B — confirm fires BEFORE wakeUp completes (goroutine still running):
   * no newer sequence yet. DO NOT set isDeferred — that would race with
   * resume-stream's idempotency check and cause it to skip the revival. Clear
   * waitingForConfirmation on the tool message, backfill wakeUpToolMessageId
   * on the task row, then return wakeUpPending=true so the confirm flow defers
   * to resume-stream for the actual revival.
   *
   * Only call this when isWakeUpConfirm is true, the execution returned
   * { status: "pending", taskId }, and isIncognito is false.
   */
  static async detectWakeUpConfirmRace(params: {
    toolMessage: {
      id: string;
      threadId: string;
      parentId: string | null;
      model: ChatModelId | null;
      skill: string | null;
      sequenceId: string | null;
      createdAt: Date;
      metadata: { toolCall?: ToolCall } | null;
    };
    toolCall: ToolCall;
    toolMessageId: string;
    pendingTaskId: string | undefined;
    user: JwtPayloadType;
    logger: EndpointLogger;
  }): Promise<WakeUpConfirmRaceResult> {
    const {
      toolMessage,
      toolCall,
      toolMessageId,
      pendingTaskId,
      user,
      logger,
    } = params;

    // Check whether the wakeUp result already landed (newer sequence present).
    // Exclude error messages — they belong to prior sequences and should not be
    // counted as evidence that a new sequence has started.
    const newerSequenceMessage = toolMessage.sequenceId
      ? await db
          .select({ id: chatMessages.id })
          .from(chatMessages)
          .where(
            and(
              eq(chatMessages.threadId, toolMessage.threadId),
              gt(chatMessages.createdAt, toolMessage.createdAt),
              ne(chatMessages.sequenceId, toolMessage.sequenceId),
              ne(chatMessages.role, ChatMessageRole.ERROR),
            ),
          )
          .limit(1)
      : [];

    if (newerSequenceMessage.length > 0) {
      // Case A: wakeUp already completed — fall through to deferred insertion.
      logger.debug(
        "[wakeup-confirm] Case A — wakeUp already landed, inserting confirm deferred after revival",
        { toolMessageId },
      );
      return { kind: "case-a" };
    }

    // Case B: goroutine still running.
    // Clear waitingForConfirmation so the UI badge switches to "Running - result
    // will wake up AI" instead of the stale "Pending Confirmation".
    const clearedToolCall: ToolCall = {
      ...toolCall,
      waitingForConfirmation: false,
      isConfirmed: true,
    };
    // Preserve sibling metadata keys - only replace the toolCall object.
    await db
      .update(chatMessages)
      .set({
        metadata: { ...toolMessage.metadata, toolCall: clearedToolCall },
        updatedAt: new Date(),
      })
      .where(eq(chatMessages.id, toolMessageId));

    // Re-emit message-created so the client refreshes the bubble badge immediately.
    const [threadRow] = await db
      .select({ rootFolderId: chatThreads.rootFolderId })
      .from(chatThreads)
      .where(eq(chatThreads.id, toolMessage.threadId))
      .limit(1);
    if (!threadRow) {
      return { kind: "case-b", wakeUpPending: true };
    }
    const emitter = createMessagesEmitter(logger, user, {
      threadId: toolMessage.threadId,
      rootFolderId: threadRow.rootFolderId,
    });
    emitter("message-created", {
      responseData: {
        messages: [
          {
            id: toolMessageId,
            threadId: toolMessage.threadId,
            role: ChatMessageRole.TOOL,
            parentId: toolMessage.parentId ?? null,
            content: null,
            model: toolMessage.model,
            skill: toolMessage.skill,
            sequenceId: toolMessage.sequenceId ?? null,
            metadata: { toolCall: clearedToolCall },
            createdAt: new Date(),
            updatedAt: new Date(),
            isAI: true,
            authorId: null,
            authorName: null,
            errorType: null,
            errorCode: null,
            errorMessage: null,
            upvotes: 0,
            downvotes: 0,
          },
        ],
        streamingState: ThreadStreamingState.STREAMING,
      },
    });

    // Backfill wakeUpToolMessageId into the parked resume-stream task's taskInput jsonb.
    if (pendingTaskId) {
      const parkedId = `${PARKED_RESUME_TASK_PREFIX}${pendingTaskId}`;
      try {
        await db
          .update(cronTasks)
          .set({
            taskInput: sql`${cronTasks.taskInput} || ${JSON.stringify({ wakeUpToolMessageId: toolMessageId })}::jsonb`,
            updatedAt: new Date(),
          })
          .where(eq(cronTasks.id, parkedId));
      } catch (updateErr) {
        logger.warn(
          "[wakeup-confirm] Failed to backfill wakeUpToolMessageId (non-fatal)",
          {
            pendingTaskId,
            parkedId,
            toolMessageId,
            error:
              updateErr instanceof Error
                ? updateErr.message
                : String(updateErr),
          },
        );
      }
    }

    logger.debug(
      "[wakeup-confirm] Case B — goroutine running, resume-stream handles revival",
      { toolMessageId, pendingTaskId },
    );
    return { kind: "case-b", wakeUpPending: true };
  }

  /**
   * Creates a cronTask row for self-escalating tools (SSH, coding agent, etc.)
   * that discover during execution they need more time than the stream timeout.
   *
   * This is intentionally NOT an execute-tool DETACH/WAKE_UP goroutine — it is
   * a revival-context carrier for a tool already running in its own goroutine.
   * The task row lives only long enough for TaskCompletion.handle to read the
   * wakeUp context and schedule resume-stream.
   *
   * Stream-state wiring (waitingForRemoteResult, pendingTimeoutMs, WS events,
   * cancel handler) remains in ai-stream/repository/setup/escalation-handler.ts.
   */
  static async createEscalationTask(
    opts: {
      callbackMode: CallbackModeValue;
      displayName?: string;
      threadId: string;
      toolMessageId: string | null;
      leafMessageId: string | null;
      modelId: ChatModelId | null;
      skillId: string | null;
      favoriteId: string | null;
      subAgentDepth: number;
      userId: string;
    },
    logger: EndpointLogger,
  ): Promise<string> {
    const taskId = `escalated-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    await db.insert(cronTasks).values({
      id: taskId,
      shortId: taskId,
      routeId: "escalated-tool",
      displayName: opts.displayName ?? `Escalated: ${taskId}`,
      category: TaskCategory.SYSTEM,
      schedule: "* * * * *",
      priority: CronTaskPriority.HIGH,
      enabled: false,
      runOnce: true,
      lastExecutionStatus: CronTaskStatus.RUNNING,
      runOwner: TASK_RUN_OWNER,
      taskInput: {},
      outputMode: TaskOutputMode.STORE_ONLY,
      notificationTargets: [],
      tags: ["escalated", "local"],
      userId: opts.userId,
    });
    publishTaskListChanges([{ userId: opts.userId }], logger);

    // Park the revival context as a typed resume-stream task (no wakeUp columns on the task row).
    await TaskCompletion.parkResumeStreamTask({
      taskId,
      callbackMode: opts.callbackMode,
      threadId: opts.threadId,
      toolMessageId: opts.toolMessageId,
      leafMessageId: opts.leafMessageId,
      modelId: opts.modelId,
      skillId: opts.skillId,
      favoriteId: opts.favoriteId,
      subAgentDepth: opts.subAgentDepth,
      ownerUserId: opts.userId,
      selfInstanceId: null,
      logger,
    });

    return taskId;
  }

  /**
   * Pre-create a disabled resume-stream task with the full revival context in
   * its taskInput (typed to resume-stream's schema). Called by await-task when
   * parking a thread. Callers enable it via enableAndFireParkedResumeTask.
   */
  static async parkResumeStreamTask(opts: {
    taskId: string;
    callbackMode: CallbackModeValue;
    threadId: string;
    toolMessageId: string | null;
    leafMessageId: string | null;
    modelId: ChatModelId | null;
    skillId: string | null;
    favoriteId: string | null;
    subAgentDepth: number;
    ownerUserId: string | null;
    selfInstanceId: string | null;
    logger: EndpointLogger;
    transaction?: DbTransaction;
    mediaPeer?: RevivalRequestOutput["mediaPeer"];
  }): Promise<string> {
    const {
      taskId,
      callbackMode,
      threadId,
      toolMessageId,
      leafMessageId,
      modelId,
      skillId,
      favoriteId,
      subAgentDepth,
      ownerUserId,
      selfInstanceId,
      logger,
      transaction,
      mediaPeer,
    } = opts;

    const resumeTaskId = `${PARKED_RESUME_TASK_PREFIX}${taskId}`;

    if (callbackMode === CallbackMode.WAIT && ownerUserId) {
      // Await-task can attach to a detached media receipt before it arrives.
      // Replace its destination under the same parked-call settlement lock.
      await (transaction ?? db)
        .update(cronTasks)
        .set({
          taskInput: sql`${cronTasks.taskInput} || ${JSON.stringify({
            threadId,
            callbackMode,
            ...(modelId ? { modelId } : {}),
            ...(skillId ? { skillId } : {}),
            ...(favoriteId ? { favoriteId } : {}),
            ...(toolMessageId ? { wakeUpToolMessageId: toolMessageId } : {}),
            ...(leafMessageId ? { leafMessageId } : {}),
            subAgentDepth,
          })}::jsonb`,
        })
        .where(
          and(
            eq(cronTasks.id, resumeTaskId),
            eq(cronTasks.userId, ownerUserId),
            sql`${cronTasks.taskInput}->>'callbackMode' = ${CallbackMode.DETACH}`,
            sql`${cronTasks.taskInput}->>'wakeUpStatus' IS NULL`,
          ),
        );
    }

    await CronTasksRepository.insertTypedOrIgnore(
      revivalEndpoints.POST,
      {
        id: resumeTaskId,
        shortId: resumeTaskId,
        routeId: RESUME_STREAM_ALIAS,
        displayName: `Parked revival for ${taskId}`,
        category: TaskCategory.SYSTEM,
        schedule: "* * * * *",
        priority: CronTaskPriority.HIGH,
        enabled: false,
        runOnce: true,
        taskInput: {
          threadId,
          callbackMode,
          ...(modelId ? { modelId } : {}),
          ...(skillId ? { skillId } : {}),
          ...(favoriteId ? { favoriteId } : {}),
          ...(toolMessageId ? { wakeUpToolMessageId: toolMessageId } : {}),
          ...(leafMessageId ? { leafMessageId } : {}),
          subAgentDepth,
          wakeUpTaskId: taskId,
          ...(mediaPeer ? { mediaPeer } : {}),
          resumeTaskId,
        },
        outputMode: TaskOutputMode.STORE_ONLY,
        notificationTargets: [],
        tags: [RESUME_STREAM_ALIAS, taskId],
        hidden: true,
        userId: ownerUserId,
        ...(selfInstanceId ? { targetInstance: selfInstanceId } : {}),
      },
      transaction,
    );

    logger.debug("[TaskCompletion] Parked disabled resume-stream task", {
      resumeTaskId,
      taskId,
      threadId,
      toolMessageId,
    });

    return resumeTaskId;
  }

  /**
   * Merge wakeUpStatus/wakeUpResult into the parked task's taskInput, enable
   * it, then direct-fire via RevivalRepository.resume (same atomic claim+fire
   * as handle()'s directResumeLocale path). Falls back to the cron pulse if
   * direct-fire fails. No-op if no parked task exists (detach/inline WAIT).
   */
  static async enableAndFireParkedResumeTask(params: {
    taskId: string;
    status: "completed" | "failed";
    output: Record<string, WidgetData> | null;
    locale: CountryLanguage;
    logger: EndpointLogger;
    abortSignal: AbortSignal;
    /** Wire-driven callers (remote tool-execute-result): only fire a parked
     *  task owned by this user — the peer chooses taskId, and the task fires
     *  as its owner. Checked BEFORE enabling/merging the result. */
    expectedUserId?: string;
    /** Stopped on purpose (watchdog, admin, user): the call did not fail. */
    stopped?: boolean;
  }): Promise<boolean> {
    const { taskId, status, output, logger } = params;
    const parkedId = `${PARKED_RESUME_TASK_PREFIX}${taskId}`;
    if (params.expectedUserId !== undefined) {
      const [ownerRow] = await db
        .select({ userId: cronTasks.userId })
        .from(cronTasks)
        .where(eq(cronTasks.id, parkedId))
        .limit(1);
      if (!ownerRow) {
        return false;
      }
      if (ownerRow.userId !== params.expectedUserId) {
        logger.warn(
          "[TaskCompletion] parked resume-stream belongs to another user — not fired",
          { parkedId, expectedUserId: params.expectedUserId },
        );
        return false;
      }
    }
    const wakeUpStatus = status === "completed" ? "completed" : "failed";
    const wakeUpResult: Record<string, WidgetData> | undefined =
      output !== null && output !== undefined ? output : undefined;

    const extraInput: Record<string, WidgetData> = { wakeUpStatus };
    if (wakeUpResult !== undefined) {
      extraInput["wakeUpResult"] = wakeUpResult;
    }
    // A parked task stands for ONE pending result and fires once. A second
    // settle (a late peer result after the call was failed for a lost peer,
    // or a deadline in another process) finds wakeUpStatus already merged
    // and leaves the revival that already ran alone. `true`: a parked task
    // owns this call, so callers must not fall back to another revival.
    const settle = await CronTasksRepository.enableWithTaskInputMergeOnce(
      parkedId,
      extraInput,
      "wakeUpStatus",
      sql`${cronTasks.taskInput}#>>'{mediaPeer,offerPending}' IS DISTINCT FROM 'true'`,
    );
    if (settle === "missing") {
      return false;
    }
    if (settle === "already-settled") {
      logger.debug(
        "[TaskCompletion] parked resume-stream already settled - not fired again",
        { parkedId, taskId, wakeUpStatus },
      );
      return true;
    }
    logger.debug(
      "[TaskCompletion] Enabled parked resume-stream task for fire",
      {
        parkedId,
        taskId,
        wakeUpStatus,
      },
    );

    await TaskCompletion.fireSettledParkedResumeTask(params);
    return true;
  }

  /** Fire a parked result that was already committed and enabled. */
  static async fireSettledParkedResumeTask(params: {
    taskId: string;
    status: "completed" | "failed";
    output: Record<string, WidgetData> | null;
    locale: CountryLanguage;
    logger: EndpointLogger;
    abortSignal: AbortSignal;
    stopped?: boolean;
  }): Promise<void> {
    const { taskId, status, output, locale, logger, abortSignal } = params;
    const parkedId = `${PARKED_RESUME_TASK_PREFIX}${taskId}`;
    // Read typed taskInput to fire directly.
    const parkedTask = await CronTasksRepository.findByIdTyped(
      revivalEndpoints.POST,
      parkedId,
    );
    if (status === "failed" && !params.stopped) {
      await TaskCompletion.logFailedOutcome({
        toolMessageId: parkedTask?.taskInput.wakeUpToolMessageId ?? null,
        output,
        taskId,
        callbackMode: Object.values(CallbackMode).find(
          (mode) => mode === parkedTask?.taskInput.callbackMode,
        ),
        logger,
      });
    }
    if (!parkedTask) {
      return; // enabled but claimed by concurrent pulse already
    }
    const ownerCtx = await resolveTaskOwnerUser(
      dbUserIdToOwner(parkedTask.userId),
      locale,
      logger,
    );
    if (!ownerCtx) {
      return;
    }

    // Atomic claim — same as handle()'s direct-fire block.
    const claimedRows = await db
      .update(cronTasks)
      .set({ enabled: false, updatedAt: new Date() })
      .where(and(eq(cronTasks.id, parkedId), eq(cronTasks.enabled, true)))
      .returning({ id: cronTasks.id });

    if (claimedRows.length === 0) {
      logger.debug(
        "[TaskCompletion] parked resume-stream already claimed by pulse",
        { parkedId },
      );
      return;
    }

    await TaskCompletion.fireClaimedRevival({
      taskId: parkedId,
      input: parkedTask.taskInput,
      ownerUser: ownerCtx.user,
      locale,
      logger,
      abortSignal,
      subAgentDepth: parkedTask.taskInput.subAgentDepth ?? 0,
    });

    // A media task is recoverable while its direct invocation is in flight.
    if (parkedTask.taskInput.mediaRevivalAt) {
      await db
        .update(cronTasks)
        .set({
          taskInput: sql`${cronTasks.taskInput} || '{"mediaRevivalReturned":true}'::jsonb`,
        })
        .where(
          and(
            eq(cronTasks.id, parkedId),
            eq(cronTasks.enabled, false),
            sql`${cronTasks.taskInput}->>'mediaRevivalAt' IS NOT NULL`,
          ),
        );
    }
  }

  /** Return abandoned media revivals to the normal resume-stream queue. */
  static async recoverMediaRevivals(logger: EndpointLogger): Promise<void> {
    const cutoff = new Date(Date.now() - 3 * RUN_HEARTBEAT_INTERVAL_MS);
    const parked = await db
      .select({
        id: cronTasks.id,
        input: cronTasks.taskInput,
        threadId: chatThreads.id,
      })
      .from(cronTasks)
      .innerJoin(
        chatThreads,
        sql`${chatThreads.id}::text = ${cronTasks.taskInput}->>'threadId'`,
      )
      .where(
        and(
          like(cronTasks.id, `${PARKED_RESUME_TASK_PREFIX}%`),
          eq(cronTasks.enabled, false),
          sql`${cronTasks.taskInput}->>'mediaRevivalReturned' IS NULL`,
          sql`${cronTasks.taskInput}->>'mediaRevivalAt' < ${cutoff.toISOString()}`,
          sql`${chatThreads.streamingRunId} IS NULL`,
          sql`${chatThreads.streamingState} IN (${ThreadStreamingState.IDLE}, ${ThreadStreamingState.WAITING})`,
        ),
      )
      .limit(50);
    const { walkToLeafMessage } =
      await import("../../agent/ai-stream/repository/context/tree-walk");
    for (const row of parked) {
      const anchor = row.input["wakeUpToolMessageId"];
      const at = row.input["mediaRevivalAt"];
      if (typeof anchor !== "string" || typeof at !== "string") {
        continue;
      }
      const leaf = await walkToLeafMessage(row.threadId, anchor, anchor);
      const [answer] = await db
        .select({ role: chatMessages.role, createdAt: chatMessages.createdAt })
        .from(chatMessages)
        .where(eq(chatMessages.id, leaf));
      const answered =
        row.input["turnStopped"] === true
          ? !(await TaskCompletion.storedToolCall(anchor))?.isStopped
          : answer?.role === ChatMessageRole.ASSISTANT &&
            answer.createdAt >= new Date(at);
      await db
        .update(cronTasks)
        .set(
          answered
            ? {
                taskInput: sql`${cronTasks.taskInput} || '{"mediaRevivalReturned":true}'::jsonb`,
              }
            : {
                enabled: true,
                lastExecutedAt: null,
                lastExecutionStatus: CronTaskStatus.PENDING,
                taskInput: sql`${cronTasks.taskInput} || ${JSON.stringify({ mediaRevivalAt: new Date().toISOString() })}::jsonb`,
              },
        )
        .where(
          and(
            eq(cronTasks.id, row.id),
            eq(cronTasks.enabled, false),
            sql`${cronTasks.taskInput}->>'mediaRevivalReturned' IS NULL`,
            sql`${cronTasks.taskInput}->>'mediaRevivalAt' = ${at}`,
          ),
        );
      logger.info("[Media] Reconciled an abandoned revival", {
        taskId: row.id,
        answered,
      });
    }
  }

  private static async storedToolCall(
    messageId: string,
  ): Promise<ToolCall | undefined> {
    const [message] = await db
      .select({ metadata: chatMessages.metadata })
      .from(chatMessages)
      .where(eq(chatMessages.id, messageId))
      .limit(1);
    return message?.metadata?.toolCall;
  }

  /**
   * Whether the provider of a parked call already works for money and cannot
   * be stopped any more: then the call goes on and ends on its message.
   */
  private static async goesOnAfterStop(
    toolMessageId: string,
    withoutReceipt: boolean,
  ): Promise<boolean> {
    const call = await TaskCompletion.storedToolCall(toolMessageId);
    const { MEDIA_TOOL_NAMES } =
      await import("../../agent/media/media-studio/call-jobs/park");
    const target = call && toolCallTarget(call.toolName, call.args);
    if (
      !call ||
      withoutReceipt ||
      !MEDIA_TOOL_NAMES.has(target ?? call.toolName)
    ) {
      return false;
    }
    const open = openMediaCalls().get(toolMessageId);
    if (open && !open.ordered) {
      open.callOff();
      return false;
    }
    return true;
  }

  /**
   * Ends every call a stopped thread still waits for. Settled, not only marked:
   * a result that arrives later, in whichever process, finds the call over.
   * A picture or video its provider already makes only leaves the turn.
   */
  static async stopParkedCalls(
    threadId: string,
    user: JwtPayloadType,
    logger: EndpointLogger,
  ): Promise<void> {
    const parked = await db
      .select({
        id: cronTasks.id,
        callId: sql<string | null>`${cronTasks.taskInput}->>'wakeUpTaskId'`,
        mediaPeer: sql<
          string | null
        >`${cronTasks.taskInput}#>>'{mediaPeer,instanceId}'`,
        mediaReceipt: sql<
          string | null
        >`${cronTasks.taskInput}#>>'{mediaPeer,receiptId}'`,
        toolMessageId: sql<
          string | null
        >`${cronTasks.taskInput}->>'wakeUpToolMessageId'`,
      })
      .from(cronTasks)
      .where(
        and(
          like(cronTasks.id, `${PARKED_RESUME_TASK_PREFIX}%`),
          sql`${cronTasks.taskInput}->>'threadId' = ${threadId}`,
          eq(cronTasks.enabled, false),
          sql`${cronTasks.taskInput}->>'callbackMode' IS DISTINCT FROM ${CallbackMode.DETACH}`,
          sql`${cronTasks.taskInput}->>'wakeUpStatus' IS NULL`,
        ),
      );
    for (const call of parked) {
      try {
        if (
          call.toolMessageId &&
          call.callId &&
          (await TaskCompletion.goesOnAfterStop(
            call.toolMessageId,
            call.mediaPeer !== null && call.mediaReceipt === null,
          ))
        ) {
          const { keepMediaCallAfterStop } =
            await import("../../agent/media/media-studio/call-jobs/park");
          if (await keepMediaCallAfterStop(call.callId)) {
            await TaskCompletion.showStoppedCall(
              { toolMessageId: call.toolMessageId, threadId, goesOn: true },
              user,
              logger,
            );
            announceAnswered(call.callId, [], user, logger);
          }
          continue;
        }
        const stopped = await CronTasksRepository.settleParkedWithoutFiring(
          call.id,
          { wakeUpStatus: "failed" },
          "wakeUpStatus",
          CronTaskStatus.CANCELLED,
        );
        if (!stopped) {
          continue;
        }
        if (call.toolMessageId) {
          await TaskCompletion.showStoppedCall(
            { toolMessageId: call.toolMessageId, threadId, goesOn: false },
            user,
            logger,
          );
        }
        if (call.callId && call.mediaPeer && call.mediaReceipt) {
          const { PeerMediaDelivery } = await import("./peer-media-delivery");
          PeerMediaDelivery.acknowledge({
            callId: call.callId,
            receiptId: call.mediaReceipt,
            instanceId: call.mediaPeer,
            accepted: false,
            user,
            logger,
          });
        }
        if (call.callId) {
          announceAnswered(call.callId, [], user, logger);
        }
      } catch (error) {
        logger.warn("[TaskCompletion] Failed to stop a parked call", {
          threadId,
          parkedTaskId: call.id,
          error: parseError(error).message,
        });
      }
    }
  }

  /**
   * Whether a Stop ended the parked call before this result came. Closes its
   * park otherwise, so that a later Stop cannot take the result away.
   */
  private static async closePark(
    taskId: string,
    wakeUpStatus: "completed" | "failed",
  ): Promise<{
    stopped: boolean;
    /** The turn was stopped, the call was not: show it, answer nothing. */
    turnStopped: boolean;
  }> {
    const parkedId = `${PARKED_RESUME_TASK_PREFIX}${taskId}`;
    const closed = await CronTasksRepository.settleParkedWithoutFiring(
      parkedId,
      { wakeUpStatus },
      "wakeUpStatus",
      wakeUpStatus === "completed"
        ? CronTaskStatus.COMPLETED
        : CronTaskStatus.FAILED,
    );
    const [parked] = await db
      .select({
        status: cronTasks.lastExecutionStatus,
        turnStopped: sql<string | null>`${cronTasks.taskInput}->>'turnStopped'`,
      })
      .from(cronTasks)
      .where(eq(cronTasks.id, parkedId))
      .limit(1);
    return {
      stopped: !closed && parked?.status === CronTaskStatus.CANCELLED,
      turnStopped: parked?.turnStopped === "true",
    };
  }

  static async showStoppedCall(
    {
      toolMessageId,
      threadId,
      goesOn,
    }: { toolMessageId: string; threadId: string; goesOn: boolean },
    user: JwtPayloadType,
    logger: EndpointLogger,
  ): Promise<void> {
    const [existing] = await db
      .select({
        metadata: chatMessages.metadata,
        rootFolderId: chatThreads.rootFolderId,
      })
      .from(chatMessages)
      .innerJoin(chatThreads, eq(chatThreads.id, chatMessages.threadId))
      .where(eq(chatMessages.id, toolMessageId));
    if (!existing?.metadata?.toolCall) {
      return;
    }
    const toolCall: ToolCall = goesOn
      ? stillBeingMade(existing.metadata.toolCall)
      : {
          ...existing.metadata.toolCall,
          status: "failed",
          isStopped: true,
          result: undefined,
        };
    const shown = await db
      .update(chatMessages)
      .set({
        metadata: { ...existing.metadata, toolCall },
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(chatMessages.id, toolMessageId),
          // The file can arrive in the same moment.
          goesOn
            ? sql`coalesce(${chatMessages.metadata}#>>'{toolCall,status}', 'pending') = 'pending'`
            : undefined,
        ),
      )
      .returning({ id: chatMessages.id });
    if (shown.length === 0) {
      return;
    }
    createMessagesEmitter(logger, user, {
      threadId,
      rootFolderId: existing.rootFolderId,
    })("tool-result", {
      responseData: {
        messages: [{ id: toolMessageId, metadata: { toolCall } }],
      },
    });
  }

  private static async fireClaimedRevival(params: {
    taskId: string;
    input: RevivalRequestOutput;
    ownerUser: JwtPrivatePayloadType;
    locale: CountryLanguage;
    logger: EndpointLogger;
    abortSignal: AbortSignal;
    subAgentDepth: number;
  }): Promise<void> {
    const {
      taskId,
      input,
      ownerUser,
      locale,
      logger,
      abortSignal,
      subAgentDepth,
    } = params;
    const { t } = revivalScopedTranslation.scopedT(locale);
    const { RevivalRepository } = await import("../revival/repository");
    const error = await RevivalRepository.resume(
      input,
      ownerUser,
      locale,
      logger,
      t,
      abortSignal,
      subAgentDepth,
    ).then(
      (result) => (result.success ? null : result.message),
      (failure: Error) =>
        failure instanceof Error ? failure.message : String(failure),
    );

    if (error !== null) {
      logger.warn(
        "[TaskCompletion] Direct resume-stream fire failed - re-enabling row for cron fallback",
        { resumeTaskId: taskId, error },
      );
      await db
        .update(cronTasks)
        .set({ enabled: true, updatedAt: new Date() })
        .where(eq(cronTasks.id, taskId));
    }
  }

  /**
   * Resolve the chat model ID from the current stream context's
   * favorite/skill cascade — the model-only fast path shared by the
   * execute-tool orchestrator and await-task.
   *
   * INTENTIONALLY NOT delegated to the canonical `resolveModelSkill`. The two
   * differ in ways that would change the resolved model, so merging is not
   * behavior-preserving:
   *   - Favorite/skill cascade: this uses resolveSkillFavoriteContext (a single
   *     combined lookup) and cascades favorite.modelSelection →
   *     skill.modelSelection ALWAYS trying BOTH the toolExecutionContext favorite AND
   *     its skillId. resolveModelSkill instead, when a favoriteId is present,
   *     resolves the model from the favorite (with the favorite's OWN skill
   *     variant as fallback) and never consults the separately-supplied skillId.
   *   - Availability: this uses getEnvAvailability() (static env); resolveModelSkill
   *     uses getEnvAvailability() (augmented with live remote-inference
   *     state). Same env can resolve to a different best model.
   *   - Shape: this returns model-only (the sole field every caller reads) with
   *     no locale/logger/t threading; resolveModelSkill returns the full
   *     model+skill+favoriteConfig triple and needs locale/logger/t.
   * Keeping this separate preserves the per-tool-call model-resolution behavior.
   */
  static async resolveStreamModelId(
    toolExecutionContext: ToolExecutionContext,
    user: JwtPayloadType,
  ): Promise<ChatModelId | null> {
    const userId = !user.isPublic ? user.id : undefined;
    const { resolveSkillFavoriteContext } =
      await import("../../agent/skills/resolve/resolver");
    const { resolveChatModelId } =
      await import("../../agent/ai-stream/repository/model-choice/modality-resolver");

    const { favorite: fav, skill } = await resolveSkillFavoriteContext({
      favoriteId: toolExecutionContext.favoriteId,
      skillId: toolExecutionContext.skillId,
      userId,
    });
    return resolveChatModelId(
      fav?.modelSelection ?? undefined,
      skill?.modelSelection ?? undefined,
      user,
      await getEnvAvailability(),
    );
  }

  /**
   * Recursively sort object keys for stable serialization (cache-friendly).
   * Matches the sortObjectKeys used in ToolResultHandler so the AI SDK sees
   * identical bytes whether the result came from a live tool call or /report.
   */
  private static sortObjectKeys(obj: WidgetData): WidgetData {
    if (obj === null || obj === undefined) {
      return obj;
    }
    if (typeof obj !== "object") {
      return obj;
    }
    if (Array.isArray(obj)) {
      return obj.map((item) => TaskCompletion.sortObjectKeys(item));
    }
    if (obj instanceof Date) {
      return obj;
    }
    const sorted: Record<string, WidgetData> = {};
    for (const key of Object.keys(obj).toSorted()) {
      const value = obj[key];
      if (value !== undefined) {
        sorted[key] = TaskCompletion.sortObjectKeys(value);
      }
    }
    return sorted;
  }
}
