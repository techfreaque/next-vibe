import "server-only";

import { and, eq } from "drizzle-orm";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { recordStoppedRun } from "next-vibe/realtime/server/request-receipts";
import { z } from "zod";

import { remoteConnections } from "../../../../remote-connection/db";
import { ThreadStreamingState } from "../../../chat/enum";
import { waitsForMediaJob } from "../../../media/media-studio/call-jobs/park";
import { queueAfterTurn } from "../intake/queue-action";
import { passThread } from "../intake/turn-admission";
import { drainHandoffTaskId, parkDrainHandoff } from "../revival/drain-handoff";
import {
  announceDrainHandoff,
  takeBackDrainHandoff,
} from "../revival/drain-handoff-signal";
import {
  emitStreamFinished,
  handleWakeUpRevivalBatch,
} from "../revival/revival";
import type { ActiveRunPhase } from "../run-state/active-loops";
import { AbortReason } from "../run-state/constants";
import { LocalStreamRuns } from "../run-state/local-stream-runs";
import {
  type ClearStreamingResult,
  clearStreamingState,
  QueueRegistry,
} from "../run-state/stream";
import {
  clearSettledBackgroundHeartbeat,
  emitStreamingState,
} from "../run-state/streaming-state";
import { turnStoppedAt } from "../setup/early-stop";
import type { Turn } from "./turn";
import { announceWaitingForApproval } from "./waits-for-approval";

/**
 * Order matters: cancel the pending timer → clearStreamingState (must run
 * BEFORE stream-finished so a streaming-state-changed:waiting reaches
 * clients first) → stream-finished fan-out → wakeUp revival batch (the
 * dead-stream fallback for payloads prepareStep didn't inject) → queue
 * processing. Queue draining runs for EVERY turn regardless of how it was
 * invoked — processNextQueuedMessage is a no-op when nothing is queued, so
 * a message queued against an ai-run/revival thread is never dropped.
 */
async function endTurn(
  turn: Turn,
  thread: { released: boolean },
  setPhase: (phase: ActiveRunPhase) => void,
): Promise<void> {
  const {
    data,
    userId,
    lease,
    outcome,
    incognitoDelivery,
    resolvedRelayContext,
  } = turn;
  const {
    backgroundOccurrence,
    locale,
    logger,
    user,
    isRevival,
    t: aiStreamT,
    subAgentDepth,
  } = turn.asked;
  const { isIncognito, threadId, streamAbortController, toolExecutionContext } =
    turn.ready;

  setPhase("finalizing");
  // Cancel any pending stream timeout timer (e.g. wakeUp mode where AI
  // writes a "task fired" response and the loop ends naturally before the
  // 90s escalation timeout fires). Without this, the timer would fire
  // after the stream has already ended and interfere with the revival.
  toolExecutionContext.cancelPendingStreamTimer?.();

  // Skip wakeUp revival ONLY if the stream was genuinely CANCELLED (user
  // stop / error) — NOT for an intentional wakeUp/wait PARK abort
  // (REMOTE_TOOL_WAIT / LOOP_STOP / TOOL_CONFIRMATION / STREAM_TIMEOUT).
  // A fast-completing wakeUp goroutine (e.g. cortex-write, ~3ms) settles
  // while the dispatching stream is still parking; its result queues into
  // pendingWakeUpInjections but the parking stream never runs another
  // prepareStep to drain it inline, so this post-stream batch is the ONLY
  // path that revives it. Treating the park-abort as "aborted" here skipped
  // the batch → the wakeUp phase-2 revival never fired (120s test timeout).
  // Filter out payloads intercepted by await-task or already delivered
  // inline by the prepareStep injection (both mark suppressed).
  const abortReasonName = streamAbortController.signal.aborted
    ? z
        .object({ reason: z.enum(AbortReason) })
        .safeParse(streamAbortController.signal.reason).data?.reason
    : null;
  // Park-aborts are the loop's own "stop this turn, revival continues"
  // signals — never a cancellation. Anything else aborted (user cancel,
  // unexpected error) suppresses the revival as before.
  const isParkAbort =
    abortReasonName === AbortReason.REMOTE_TOOL_WAIT ||
    abortReasonName === AbortReason.LOOP_STOP ||
    abortReasonName === AbortReason.TOOL_CONFIRMATION ||
    abortReasonName === AbortReason.STREAM_TIMEOUT;
  const wasAborted = streamAbortController.signal.aborted && !isParkAbort;
  if (abortReasonName === AbortReason.TOOL_CONFIRMATION) {
    await announceWaitingForApproval(turn);
  }
  const suppressed = toolExecutionContext.suppressedWakeUpToolMessageIds;
  const pendingWakeUps = suppressed
    ? outcome.wakeUps.filter((p) => !suppressed.has(p.toolMessageId))
    : outcome.wakeUps;

  const localRun = LocalStreamRuns.get(threadId);
  if (localRun?.native && localRun.runId === toolExecutionContext.streamRunId) {
    const { flushLocalNativeChatSteers } =
      await import("../../providers/native-agent/chat-lifecycle/steer");
    await flushLocalNativeChatSteers(localRun.native.key, user, logger);
  }
  const ownerRunId = toolExecutionContext.streamRunId;
  const handoffAt =
    ownerRunId &&
    userId &&
    outcome.drainHandoff &&
    !streamAbortController.signal.aborted &&
    pendingWakeUps.length === 0
      ? await parkDrainHandoff({
          threadId,
          userId,
          modelId: data.model,
          skillId: data.skill,
          favoriteId: toolExecutionContext.favoriteId,
          leafMessageId: outcome.drainHandoff.leafMessageId,
          drainHandoff: {
            runId: ownerRunId,
            remainingSteps: outcome.drainHandoff.remainingSteps,
            remainingCredits: outcome.drainHandoff.remainingCredits,
          },
        }).catch((error: Error) => {
          logger.error("[AI Stream] Could not park deploy drain continuation", {
            threadId,
            runId: ownerRunId,
            error: parseError(error).message,
          });
          return null;
        })
      : null;
  if (handoffAt) {
    await emitStreamingState({
      threadId,
      state: ThreadStreamingState.WAITING,
      updatedAt: handoffAt,
      rootFolderId: data.rootFolderId,
      logger,
      user,
      resolvedRelayContext,
    });
  }
  // A finished background result continues in a run of its own, which
  // takes the thread straight from this one.
  const revivalClaim =
    pendingWakeUps.length > 0 && !wasAborted && !handoffAt && ownerRunId
      ? await passThread({
          threadId,
          endedRunId: ownerRunId,
          logger,
        })
      : null;
  // Capture before releasing the run: the worker can commit a result as soon
  // as the thread is free, while this turn still owns its queued messages.
  const mediaHandedOff =
    ownerRunId !== undefined && (await waitsForMediaJob(threadId, ownerRunId));
  const clearResult: Omit<ClearStreamingResult, "state"> & {
    state: ThreadStreamingState;
  } = handoffAt
    ? {
        state: ThreadStreamingState.WAITING,
        updatedAt: handoffAt,
        superseded: false,
      }
    : revivalClaim
      ? {
          state: ThreadStreamingState.STREAMING,
          updatedAt: new Date(),
          superseded: false,
        }
      : await clearStreamingState(
          threadId,
          logger,
          user,
          toolExecutionContext.streamRunId,
        );
  if (lease.claim && !clearResult.superseded) {
    await clearSettledBackgroundHeartbeat(threadId);
  }
  thread.released = true;
  if (incognitoDelivery && !clearResult.superseded) {
    await incognitoDelivery.finish(clearResult.state);
  }
  // Emit STREAM_FINISHED with finalState so the client knows whether to
  // show the stop button (waiting) or go idle after the stream ends.
  // Superseded = a newer stream owns the claim; it emits its own events.
  const messagesDelivery = clearResult.superseded
    ? null
    : await emitStreamFinished({
        threadId,
        state: clearResult.state,
        updatedAt: clearResult.updatedAt,
        rootFolderId: data.rootFolderId,
        logger,
        user,
        resolvedRelayContext,
      });
  // After this run's last event, so the peer's own events follow it.
  if (handoffAt && ownerRunId) {
    const taskId = drainHandoffTaskId(ownerRunId);
    announceDrainHandoff(taskId, user, logger);
    takeBackDrainHandoff(taskId, logger);
  }
  if (abortReasonName === AbortReason.USER_CANCELLED) {
    void recordStoppedRun(threadId, {
      by: "run",
      finalState: clearResult.state,
      superseded: clearResult.superseded === true,
      messagesPublishScheduled: messagesDelivery?.delivered ?? null,
      messagesRelayed: messagesDelivery?.relayed ?? null,
      at: Date.now(),
    });
    logger.info("[Cancel] Stopped stream finalized", {
      threadId,
      runId: toolExecutionContext.streamRunId ?? null,
      rootFolderId: data.rootFolderId,
      finalState: clearResult.state,
      superseded: clearResult.superseded === true,
      messagesPublishScheduled: messagesDelivery?.delivered ?? null,
      messagesRelayed: messagesDelivery?.relayed ?? null,
    });
  }

  // wakeUp revival: insert deferred (single stream = no race) then revive.
  // Superseded claim = a newer stream is live on this thread — inserting
  // a deferred at its moving leaf or starting a queued turn now would
  // recreate the concurrent-stream race; the owner handles its own queue.
  if (pendingWakeUps.length > 0 && clearResult.superseded) {
    logger.warn(
      "[WakeUp] Skipping revival batch - streaming claim superseded by a newer stream",
      {
        threadId,
        pendingWakeUps: pendingWakeUps.length,
      },
    );
  } else if (pendingWakeUps.length > 0 && !wasAborted) {
    setPhase("reviving");
    await handleWakeUpRevivalBatch({
      payloads: pendingWakeUps,
      turnClaim: revivalClaim ?? undefined,
      threadId,
      rootFolderId: data.rootFolderId,
      subAgentDepth,
      user,
      locale,
      logger,
      aiStreamT,
    });
  } else if (pendingWakeUps.length > 0) {
    logger.debug("[WakeUp] Skipping revival - stream was aborted", {
      threadId,
      pendingWakeUps: pendingWakeUps.length,
    });
  }

  // The messages that waited behind this turn (rules: queue-action). A media
  // job that another process finishes still belongs to this answer.
  const queued = queueAfterTurn({
    handedOff: Boolean(handoffAt) || mediaHandedOff,
    superseded: clearResult.superseded === true,
    abort:
      streamAbortController.signal.reason instanceof Error
        ? streamAbortController.signal.reason
        : null,
  });
  if (queued === "release") {
    QueueRegistry.clear(threadId);
    const { releaseQueuedMessages } = await import("../intake/queue");
    const stoppedAt = await turnStoppedAt(user, [
      data.userMessageId,
      toolExecutionContext.streamRunId,
    ]);
    await releaseQueuedMessages({
      threadId,
      logger,
      user,
      rootFolderId: data.rootFolderId,
      reason: "turn-ended",
      stoppedAt,
    }).catch((err: Error) => {
      logger.error("[Queue] Failed to release queued messages", {
        error: err.message,
        threadId,
      });
    });
  }
  // After a Stop too: what still waits was written after it.
  if (queued !== "keep") {
    setPhase("queued-message");
    const { processNextQueuedMessage } = await import("../intake/queue");
    turn.outcome.queuedTurnStarted = await processNextQueuedMessage(
      threadId,
      logger,
      user,
      locale,
      aiStreamT,
      data.rootFolderId,
      subAgentDepth,
      toolExecutionContext.streamRunId,
    ).catch((err: Error) => {
      logger.error("[Queue] Failed to process queued message", {
        error: err.message,
        cause: err.cause instanceof Error ? err.cause.message : undefined,
        threadId,
      });
      return false;
    });
  }

  // Revival turn: the result of an async/interactive tool was backfilled
  // into its tool message IN PLACE (no live event carries that edit), so
  // peers mirroring this thread still show the call without an outcome.
  // One sync exchange per forward connection ships the finished state.
  if (isRevival && !backgroundOccurrence && !user.isPublic && !isIncognito) {
    setPhase("syncing");
    const peers = await db
      .select({ instanceId: remoteConnections.instanceId })
      .from(remoteConnections)
      .where(
        and(
          eq(remoteConnections.userId, user.id),
          eq(remoteConnections.isActive, true),
          eq(remoteConnections.isReverseEntry, false),
        ),
      )
      .catch((error: Error) => {
        logger.error("[AI Stream] Revival sync peer lookup failed", {
          threadId,
          message: parseError(error).message,
        });
        return [];
      });
    if (peers.length > 0) {
      const { syncConnectionNow } =
        await import("next-vibe/realtime/server/connector");
      for (const peer of peers) {
        await syncConnectionNow(peer.instanceId).catch((error: Error) => {
          // Best-effort: the next connect-time exchange converges.
          logger.warn("[AI Stream] Revival sync with peer failed", {
            threadId,
            remoteInstanceId: peer.instanceId,
            message: parseError(error).message,
          });
        });
      }
    }
  }
}

/** Ends a turn, whatever became of it: its thread never stays marked as running. */
export async function finishTurn(
  turn: Turn,
  kind: "headless" | "interactive",
  setPhase: (phase: ActiveRunPhase) => void,
): Promise<void> {
  const { data } = turn;
  const { logger, user } = turn.asked;
  const { threadId, toolExecutionContext } = turn.ready;
  const thread = { released: false };
  await endTurn(turn, thread, setPhase).catch(async (error: Error) => {
    logger.error("[AI Stream] Stream finalization failed", {
      error: parseError(error).message,
      threadId,
    });
    // The thread must not stay marked as running.
    const released = thread.released
      ? null
      : await clearStreamingState(
          threadId,
          logger,
          user,
          toolExecutionContext.streamRunId,
        ).catch((releaseError: Error) => {
          logger.error(
            "[AI Stream] Thread release failed",
            parseError(releaseError),
            { threadId },
          );
          return null;
        });
    if (!released?.superseded) {
      await emitStreamFinished({
        threadId,
        state: released?.state ?? ThreadStreamingState.IDLE,
        updatedAt: released?.updatedAt ?? new Date(),
        rootFolderId: data.rootFolderId,
        logger,
        user,
      });
    }
    if (kind === "headless") {
      await Promise.reject(error);
    }
  });
}
