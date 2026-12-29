/**
 * AI Stream Cancel Repository
 * Handles cancellation of active AI streams with ownership verification.
 */

import "server-only";

import { and, desc, eq, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { REVIVAL_ALIAS as RESUME_STREAM_ALIAS } from "next-vibe/execute-tool/revival/definition";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";
import { recordStoppedRun } from "next-vibe/realtime/server/request-receipts";
import { cronTasks } from "next-vibe/tasks/cron/db";
import { CronTaskStatus } from "next-vibe/tasks/enum";

import type { DefaultFolderId } from "../../../core/execution-context";
import { chatMessages, chatThreads } from "../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../chat/enum";
import { createMessagesEmitter } from "../../chat/threads/[threadId]/messages/emitter";
import { cancelNativeChat } from "../providers/native-agent/chat-lifecycle/cancel";
import {
  nativeChatFence,
  nativeChatTargets,
  nativeClaimFields,
} from "../providers/native-agent/chat-lifecycle/claim";
import { scopedTranslation as nativeLifecycleTranslation } from "../providers/native-agent/chat-lifecycle/i18n";
import { attachNativeChat } from "../providers/native-agent/chat-lifecycle/recovery";
import {
  type LocalCancelResult,
  LocalStreamRuns,
} from "../repository/run-state/local-stream-runs";
import {
  clearStreamingState,
  setStreamingStateAborting,
} from "../repository/run-state/stream";
import { stopMessage, turnStoppedAt } from "../repository/setup/early-stop";
import { withdrawMessage } from "../stream/withdraw-message";
import {
  cancelRowlessStream,
  deliverStreamCancel,
  localCancelEvidence,
  ORPHAN_REAP_DELAY_MS,
} from "./cancel-signal";
import type {
  AiStreamCancelPostRequestOutput,
  AiStreamCancelPostResponseOutput,
} from "./definition";
import type { AiStreamCancelT } from "./i18n";

export class cancelRepository {
  private static readonly SLOW_ACKNOWLEDGEMENT_MS = 5000;

  /**
   * Check if the user is the owner of the thread.
   * Supports both authenticated users (userId match) and public users (leadId match).
   */
  private static isThreadOwner(
    user: JwtPayloadType,
    thread: { userId: string | null; leadId: string | null },
  ): boolean {
    // Authenticated user: match userId
    if (!user.isPublic && "id" in user && user.id && thread.userId) {
      return user.id === thread.userId;
    }
    // Guest: only guest threads. An account's thread also carries a lead id.
    if (user.isPublic && !thread.userId && user.leadId && thread.leadId) {
      return user.leadId === thread.leadId;
    }
    return false;
  }

  /**
   * Whether the answer a Stop names is over (or never began) and the thread is
   * writing another one. A Stop can arrive minutes late over a bad line: it
   * ends the answer the person saw, never one that was started since.
   */
  private static async meansAnotherAnswer(
    user: JwtPayloadType,
    threadId: string,
    currentRunId: string | null,
    { runId, messageId }: { runId?: string; messageId?: string },
  ): Promise<boolean> {
    if (!currentRunId || (!runId && !messageId) || runId === currentRunId) {
      return false;
    }
    if (!messageId) {
      return true;
    }
    // A message is dated when its turn starts, also one that waited.
    const [newest] = await db
      .select({ id: chatMessages.id, createdAt: chatMessages.createdAt })
      .from(chatMessages)
      .where(
        and(
          eq(chatMessages.threadId, threadId),
          eq(chatMessages.role, ChatMessageRole.USER),
          sql`${chatMessages.metadata}->>'isQueued' IS DISTINCT FROM 'true'`,
        ),
      )
      .orderBy(desc(chatMessages.createdAt))
      .limit(1);
    if (newest?.id !== messageId) {
      return true;
    }
    // Stopped before it was stored: it never got an answer, so the one that
    // runs is not its own. The page sends such a Stop again.
    const stoppedAt = await turnStoppedAt(user, [messageId]);
    return stoppedAt !== null && stoppedAt < newest.createdAt;
  }

  /**
   * After a cancel was delivered to a 'streaming' thread, verify a live stream
   * actually finalized it. Still ABORTING with the SAME run claim after
   * ORPHAN_REAP_DELAY_MS means no process owns the stream any more: clear the
   * state (owner-guarded, so a newer stream's claim is never clobbered) and
   * emit stream-finished so every client unlocks.
   */
  private static scheduleOrphanReap(params: {
    threadId: string;
    rootFolderId: DefaultFolderId;
    runId: string | null;
    localCancel: LocalCancelResult | undefined;
    cancelledAt: number;
    user: JwtPayloadType;
    logger: EndpointLogger;
  }): void {
    const {
      threadId,
      rootFolderId,
      runId,
      localCancel,
      cancelledAt,
      user,
      logger,
    } = params;
    setTimeout(() => {
      void (async (): Promise<void> => {
        try {
          const [current] = await db
            .select(nativeClaimFields)
            .from(chatThreads)
            .where(eq(chatThreads.id, threadId))
            .limit(1);
          if (
            !current ||
            current.streamingState !== ThreadStreamingState.ABORTING ||
            current.streamingRunId !== runId
          ) {
            // Finalized normally (or a newer stream took over) - nothing to do.
            return;
          }
          const nativeFence = nativeChatFence(current);
          if (nativeFence && nativeChatTargets(nativeFence).length > 0) {
            return;
          }
          const localAtReap = LocalStreamRuns.get(threadId);
          const matchingAtCancel =
            localCancel?.run?.runId === runId ? localCancel : undefined;
          logger.warn(
            "[Cancel] No live stream finalized the cancel - clearing orphaned streaming state",
            {
              threadId,
              runId,
              streamFailureEvidence: localCancelEvidence(
                matchingAtCancel ?? { run: null, abortedNow: false },
                localAtReap?.runId === runId ? localAtReap : null,
                cancelledAt,
              ),
              elapsedMs: Date.now() - cancelledAt,
              reapDelayMs: ORPHAN_REAP_DELAY_MS,
            },
          );
          const cleared = await clearStreamingState(
            threadId,
            logger,
            user,
            runId ?? undefined,
          );
          if (cleared.superseded) {
            return;
          }
          const delivery = createMessagesEmitter(logger, user, {
            threadId,
            rootFolderId,
          })("stream-finished", {
            responseData: { streamingState: cleared.state },
          });
          await recordStoppedRun(threadId, {
            by: "orphan-reap",
            finalState: cleared.state,
            superseded: false,
            messagesPublishScheduled: delivery.delivered,
            messagesRelayed: delivery.relayed,
            at: Date.now(),
          });
        } catch (error) {
          logger.error("[Cancel] Orphaned-stream reap failed", {
            threadId,
            runId,
            error: parseError(error).message,
          });
        }
      })();
    }, ORPHAN_REAP_DELAY_MS);
  }

  static async cancelStream(
    data: AiStreamCancelPostRequestOutput,
    user: JwtPayloadType,
    t: AiStreamCancelT,
    logger: EndpointLogger,
    locale?: CountryLanguage,
    allowNativeControl = true,
  ): Promise<ResponseType<AiStreamCancelPostResponseOutput>> {
    const startedAt = performance.now();
    let threadLookupMs: number | null = null;
    let markAbortingMs: number | null = null;
    let initialState: ThreadStreamingState | "rowless" | null = null;
    try {
      const { threadId, messageId, runId } = data;
      if (messageId && data.withdraw) {
        return success({
          cancelled: await withdrawMessage(
            user,
            { threadId, messageId },
            logger,
          ),
        });
      }
      if (messageId) {
        // Before the lookup: a run that is not found yet finds this (early-stop).
        await stopMessage(user, messageId);
      }

      // Look up the thread to verify ownership + read its streaming state (the
      // cross-process truth of whether a stream is live, replacing the old
      // in-process registry lookup).
      const [thread] = await db
        .select(nativeClaimFields)
        .from(chatThreads)
        .where(eq(chatThreads.id, threadId))
        .limit(1);
      threadLookupMs = Math.round(performance.now() - startedAt);
      initialState = thread?.streamingState ?? "rowless";

      if (!thread) {
        // A stored thread can also be pending creation or already deleted.
        // Only an owned local run can supply its original messages channel.
        cancelRowlessStream({
          threadId,
          user,
          logger,
          emitFinished: (rootFolderId) => {
            const delivery = createMessagesEmitter(
              logger,
              user,
              { threadId, rootFolderId },
              { fanOut: false },
            )("stream-finished", {
              responseData: { streamingState: ThreadStreamingState.IDLE },
            });
            void recordStoppedRun(threadId, {
              by: "rowless-cancel",
              finalState: ThreadStreamingState.IDLE,
              superseded: false,
              messagesPublishScheduled: delivery.delivered,
              messagesRelayed: delivery.relayed,
              at: Date.now(),
            });
          },
        });
        return success({ cancelled: true });
      }

      // Check ownership: only the thread owner (or admin) can cancel
      const isAdmin =
        !user.isPublic &&
        "roles" in user &&
        Array.isArray(user.roles) &&
        user.roles.includes(UserPermissionRole.ADMIN);

      if (!isAdmin && !cancelRepository.isThreadOwner(user, thread)) {
        logger.warn("[Cancel] User is not the thread owner", {
          threadId,
          isPublic: user.isPublic,
        });
        return fail({
          message: t("post.errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      if (
        await cancelRepository.meansAnotherAnswer(
          user,
          threadId,
          thread.streamingRunId,
          { runId, messageId },
        )
      ) {
        logger.info("[Cancel] The answer this Stop means is already over", {
          threadId,
          runId,
          messageId,
          currentRunId: thread.streamingRunId,
        });
        return success({ cancelled: false });
      }

      // STREAMING: deliver abort signal immediately — before any DB writes — so
      // the stream loop stops as fast as possible. DB bookkeeping follows.
      // ABORTING = an earlier cancel is still being finalized by the run (or
      // its orphan reap is pending). A repeat cancel (double click, or the
      // client re-sending after an in-flight stream POST) must re-signal the
      // run, not declare the thread idle under a run that is still saving its
      // partial answer. Local loops only: the orphan reap below guarantees a
      // stream-finished; a remote loop keeps the old reset-to-idle unlock.
      const isRepeatCancel =
        thread.streamingState === ThreadStreamingState.ABORTING &&
        thread.loopInstanceId === null;
      const isStreaming =
        thread.streamingState === ThreadStreamingState.STREAMING ||
        isRepeatCancel;
      // WAITING: the stream already exited (parked an escalated task or a remote
      // WAIT call). No live stream subscriber — StreamControl.deliver() fires into
      // a vacuum. Must run the parked-task cancellation path instead.
      const isWaiting = thread.streamingState === ThreadStreamingState.WAITING;

      let localCancel: LocalCancelResult | undefined;
      let cancelledAt = Date.now();
      if (isStreaming) {
        const native = await cancelNativeChat(
          thread,
          user,
          logger,
          allowNativeControl,
        );
        if (native !== null && locale && allowNativeControl) {
          attachNativeChat(thread, locale, logger);
        }
        if (native === "accepted" || native === "not-running") {
          return success({ cancelled: native === "accepted" });
        }
        if (native !== null) {
          const nativeT = locale
            ? nativeLifecycleTranslation.scopedT(locale).t
            : null;
          return fail({
            message:
              nativeT?.(
                native === "indeterminate"
                  ? "cancelUnknown"
                  : "cancelUnavailable",
              ) ?? t("post.errors.server.description"),
            errorType:
              native === "indeterminate"
                ? ErrorResponseTypes.CONFLICT
                : ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          });
        }
        if (thread.streamingRunId) {
          // Before the signal: a run that does not listen yet finds this.
          await stopMessage(user, thread.streamingRunId);
        }
        cancelledAt = Date.now();
        localCancel = deliverStreamCancel(threadId, user, logger, {
          runId: thread.streamingRunId ?? undefined,
        });
      }

      // Mark as aborting in DB (gives cross-process visibility + frontend feedback)
      if (!isRepeatCancel) {
        const transitionStartedAt = performance.now();
        const markedAborting = await setStreamingStateAborting(
          threadId,
          logger,
          user,
          {
            state: thread.streamingState,
            runId: thread.streamingRunId,
          },
        ).finally(() => {
          markAbortingMs = Math.round(performance.now() - transitionStartedAt);
        });
        // A peer may have claimed a parked turn since this read. Only the
        // winner of the waiting-state transition may clear the parked claim.
        if (isWaiting && !markedAborting) {
          return success({ cancelled: false });
        }
      }

      if (isStreaming) {
        logger.info("[Cancel] Stream cancelled via control channel", {
          threadId,
          repeatCancel: isRepeatCancel,
        });
        // The control signal is fire-and-forget: if the process that owned
        // the stream died (deploy/restart mid-turn) the DB still says
        // 'streaming' but nothing reacts, no stream-finished is ever emitted
        // and the stop button hangs until the client's 15s safety timeout.
        // Locally-looped threads only - a remote loop answers via the relay.
        if (thread.loopInstanceId === null) {
          cancelRepository.scheduleOrphanReap({
            threadId,
            rootFolderId: thread.rootFolderId,
            runId: thread.streamingRunId,
            localCancel,
            cancelledAt,
            user,
            logger,
          });
        }
        // The abort triggers AbortErrorHandler which handles:
        // - Credit deduction for partial results
        // - DB content save
        // - isStreaming = false (via clearStreamingState in abort handler)
        // - WS error/interruption event
        return success({ cancelled: true });
      }

      if (!isWaiting) {
        // Thread is IDLE (or ABORTING under a remote loop) — nothing to cancel.
        // Reset to IDLE so the frontend unlocks.
        await clearStreamingState(threadId, logger, user, undefined);
        createMessagesEmitter(logger, user, {
          threadId,
          rootFolderId: thread.rootFolderId,
        })("stream-finished", {
          responseData: { streamingState: ThreadStreamingState.IDLE },
        });
        logger.info("[Cancel] Thread not streaming - nothing to cancel", {
          threadId,
          state: thread.streamingState,
        });
        return success({ cancelled: false });
      }

      // WAITING state: stream died but a parked escalated task or in-flight remote
      // call is keeping the thread locked. Cancel the parked task and clear state.
      {
        // No active stream in registry - thread is in "waiting" state
        // (stream died, escalated task still in flight).
        // Find the waiting tracking task, write a cancelled result to its tool
        // message, then cancel the task and emit STREAM_FINISHED.

        // Find the parked resume-stream task for this thread via taskInput jsonb.
        const [parkedTask] = await db
          .select({
            id: cronTasks.id,
            taskInput: cronTasks.taskInput,
          })
          .from(cronTasks)
          .where(
            and(
              eq(cronTasks.routeId, RESUME_STREAM_ALIAS),
              sql`${cronTasks.taskInput}->>'threadId' = ${threadId}`,
              eq(cronTasks.enabled, false),
            ),
          )
          .limit(1);

        const wakeUpToolMessageId =
          (
            parkedTask?.taskInput as
              | { wakeUpToolMessageId?: string }
              | undefined
          )?.wakeUpToolMessageId ?? null;

        // Write cancelled result to the waiting tool message
        if (wakeUpToolMessageId) {
          try {
            const [existing] = await db
              .select({
                metadata: chatMessages.metadata,
              })
              .from(chatMessages)
              .where(eq(chatMessages.id, wakeUpToolMessageId));

            if (existing?.metadata?.toolCall) {
              const toolCall = existing.metadata.toolCall;
              await db
                .update(chatMessages)
                .set({
                  metadata: {
                    ...existing.metadata,
                    toolCall: {
                      ...toolCall,
                      status: "failed" as const,
                      isStopped: true,
                      result: undefined,
                    },
                  },
                  updatedAt: new Date(),
                })
                .where(eq(chatMessages.id, wakeUpToolMessageId));

              createMessagesEmitter(logger, user, {
                threadId,
                rootFolderId: thread.rootFolderId,
              })("tool-result", {
                responseData: {
                  messages: [
                    {
                      id: wakeUpToolMessageId,
                      metadata: {
                        toolCall: {
                          ...toolCall,
                          status: "failed" as const,
                          isStopped: true,
                          result: undefined,
                        },
                      },
                    },
                  ],
                },
              });

              logger.info(
                "[Cancel] Wrote cancelled result to waiting tool message",
                {
                  toolMessageId: wakeUpToolMessageId,
                  threadId,
                },
              );
            }
          } catch (writeErr) {
            logger.warn(
              "[Cancel] Failed to write cancelled result to tool message",
              {
                toolMessageId: wakeUpToolMessageId,
                error: parseError(writeErr).message,
              },
            );
          }
        }

        // Cancel any parked resume-stream tasks for this thread
        if (parkedTask) {
          try {
            await db
              .update(cronTasks)
              .set({
                lastExecutionStatus: CronTaskStatus.CANCELLED,
                enabled: false,
              })
              .where(eq(cronTasks.id, parkedTask.id));
          } catch (cancelErr) {
            logger.warn("[Cancel] Failed to cancel parked resume task", {
              threadId,
              parkedTaskId: parkedTask.id,
              error: parseError(cancelErr).message,
            });
          }
        }
        // Drain in-memory pending remote calls so clearStreamingState can set IDLE.
        // A remote call in PendingCalls.hasForThread() would pin the thread to WAITING.
        const { PendingCalls } =
          await import("next-vibe/execute-tool/repository/pending-calls");
        PendingCalls.cancelAllForThread(threadId);

        // Emit STREAM_FINISHED so the frontend stops showing the streaming
        // state - without this the client stays stuck in aborting/isStreaming.
        const cleared = await clearStreamingState(
          threadId,
          logger,
          user,
          thread.streamingRunId ?? undefined,
        );
        if (cleared.superseded) {
          return success({ cancelled: false });
        }

        const emit = createMessagesEmitter(logger, user, {
          threadId,
          rootFolderId: thread.rootFolderId,
        });
        const delivery = emit("stream-finished", {
          responseData: { streamingState: ThreadStreamingState.IDLE },
        });
        void recordStoppedRun(threadId, {
          by: "waiting-cancel",
          finalState: ThreadStreamingState.IDLE,
          superseded: false,
          messagesPublishScheduled: delivery.delivered,
          messagesRelayed: delivery.relayed,
          at: Date.now(),
        });
        logger.info(
          "[Cancel] WAITING thread cleared - cancelled parked tasks, emitted STREAM_FINISHED",
          { threadId },
        );
      }

      return success({ cancelled: true });
    } catch (error) {
      logger.error("Failed to cancel stream", parseError(error));
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    } finally {
      const elapsedMs = Math.round(performance.now() - startedAt);
      if (elapsedMs >= cancelRepository.SLOW_ACKNOWLEDGEMENT_MS) {
        logger.warn("[Cancel] Server processing delayed acknowledgement", {
          initialState,
          elapsedMs,
          streamFailureEvidence: { threadLookupMs, markAbortingMs },
        });
      }
    }
  }
}
