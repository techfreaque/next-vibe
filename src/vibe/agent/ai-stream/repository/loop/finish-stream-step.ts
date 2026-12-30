import "server-only";

import { TtsSynthesis } from "../../../media/text-to-speech/synthesis";
import { AbortReason, StreamAbortError } from "../run-state/constants";
import { consumerEndLoopStops } from "./end-loop";
import type { StreamLoopState } from "./state";

/**
 * Process finish-step event and handle tool confirmation checks.
 */
export async function onFinishStep(
  state: StreamLoopState,
): Promise<{ shouldAbort: boolean }> {
  const {
    ctx,
    streamAbortController,
    toolExecutionContext,
    logger,
    ttsHandler,
  } = state.p;

  // Finalize current ASSISTANT message before resetting for next step.
  // For tool-loop steps the usage/finishReason promises may not resolve yet,
  // so we pass null - the content is what matters here for DB persistence.
  if (ctx.currentAssistantMessageId && ctx.currentAssistantContent) {
    await state.finalizeAssistant({
      currentAssistantMessageId: ctx.currentAssistantMessageId,
      currentAssistantContent: ctx.currentAssistantContent,
      isInReasoningBlock: ctx.isInReasoningBlock,
      finishReason: null,
      totalTokens: null,
      promptTokens: null,
      completionTokens: null,
    });
  }
  await ctx.dbWriter.engine.closeStep(
    ctx.currentAssistantMessageId ?? ctx.lastAssistantMessageId,
  );

  // Decide from the whole step, then close it. The SDK's stop predicate asks
  // the same rule (end-loop.ts) for its own next request.
  const endsLoop = consumerEndLoopStops(state);
  ctx.consumerEndLoop.finishStep();
  ctx.stepHasAnswerText = false;

  // endLoop: abort once every tool of the step has its result. A remote task
  // still in flight parks the turn below instead (REMOTE_TOOL_WAIT), so the
  // result can be backfilled.
  if (
    endsLoop &&
    ctx.pendingToolMessages.size === 0 &&
    !toolExecutionContext.waitingForRemoteResult
  ) {
    // The SDK's stop predicate already blocks the next model step. Finish
    // speech for this step while the turn's user cancellation signal is live.
    if (ttsHandler) {
      const speechDone = state.p.timing?.finishStepSpeech();
      const readAttempts =
        speechDone &&
        TtsSynthesis.observeStreamingFlush(toolExecutionContext.abortSignal);
      try {
        await ttsHandler.flush();
      } finally {
        speechDone?.(readAttempts?.());
      }
    }
    logger.debug(
      "[AI Stream] Step complete - model requested loop stop via endLoop, aborting stream",
    );

    ctx.sdkStopReason ??= "end-loop";
    streamAbortController.abort(new StreamAbortError(AbortReason.LOOP_STOP));

    return { shouldAbort: true };
  }

  // APPROVE: abort after ALL tool-call steps complete (supports sequential tool calls).
  // stepHasToolsAwaitingConfirmation persists across steps - once set, it stays true
  // until the stream aborts. Only abort when no more tool-calls are pending
  // (pendingToolMessages is empty), meaning the AI has finished all tool steps and
  // would start the AI-response turn next. This prevents the AI from processing
  // the placeholder results and generating a response before user confirms.
  if (
    ctx.stepHasToolsAwaitingConfirmation &&
    ctx.pendingToolMessages.size === 0 &&
    !toolExecutionContext.waitingForRemoteResult
  ) {
    logger.debug(
      "[AI Stream] APPROVE - all tool steps complete, aborting before AI response turn",
    );
    streamAbortController.abort(
      new StreamAbortError(AbortReason.TOOL_CONFIRMATION),
    );
    return { shouldAbort: true };
  }

  // WAIT mode: abort here (at finish-step) to prevent the AI SDK from making
  // another API call (call 2) with the pending tool result. Deferring from tool-result
  // to here guarantees no race between the abort signal and the next HTTP request.
  if (
    toolExecutionContext.waitingForRemoteResult &&
    ctx.pendingToolMessages.size === 0
  ) {
    toolExecutionContext.waitingForRemoteResult = false;
    logger.debug(
      "[AI Stream] WAIT mode - all tool steps complete, aborting before AI response turn",
    );
    streamAbortController.abort(
      new StreamAbortError(AbortReason.REMOTE_TOOL_WAIT),
    );
    return { shouldAbort: true };
  }

  // Remote queue / await-task: if a tool set pendingTimeoutMs, start the timeout timer.
  // The timer fires AbortReason.STREAM_TIMEOUT so the stream dies cleanly - revival handles
  // continuation when /report delivers the result. Clears itself if stream aborts first.
  if (toolExecutionContext.pendingTimeoutMs) {
    const timeoutMs = toolExecutionContext.pendingTimeoutMs;
    toolExecutionContext.pendingTimeoutMs = undefined; // consume - only fire once
    logger.debug(
      "[AI Stream] Starting stream timeout timer (remote result pending)",
      {
        timeoutMs,
      },
    );
    const timer = setTimeout(() => {
      logger.debug("[AI Stream] Stream timeout reached - aborting stream", {
        timeoutMs,
      });
      streamAbortController.abort(
        new StreamAbortError(AbortReason.STREAM_TIMEOUT),
      );
    }, timeoutMs);
    // Cancel the timer if the stream aborts for any other reason first
    streamAbortController.signal.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
      },
      { once: true },
    );
    // Expose a cancel function so the stream's finally block can cancel
    // the timer when the stream ends naturally (e.g. wakeUp mode where the
    // AI writes a response and the loop exits without hitting the timeout).
    toolExecutionContext.cancelPendingStreamTimer = (): void => {
      clearTimeout(timer);
      toolExecutionContext.cancelPendingStreamTimer = undefined;
    };
  }

  // After a step finishes, the next message hangs off its last one.
  const nextParentId = ctx.lastParentId;
  logger.debug("[AI Stream] Step finished - updating parent chain", {
    oldParentId: ctx.currentParentId,
    newParentId: nextParentId,
  });
  ctx.currentParentId = nextParentId;
  // The next step starts on its first provider attempt (parent-miss logs
  // name the step and attempt of the write that missed).
  ctx.dbWriter.stepIndex++;
  ctx.dbWriter.stepAttempt = 1;

  // Reset currentAssistantMessageId so the next step creates a new ASSISTANT message
  ctx.currentAssistantMessageId = null;
  ctx.currentAssistantContent = "";
  ctx.resumedPrefix = null;
  ctx.resumedChars = 0;

  // Clear seen toolCallIds so next step can use any ID.
  // The duplicate guard is per-step: within one step, duplicate IDs cause DB conflicts.
  // Across steps, the same ID is valid (different tool call in a new step).
  ctx.allSeenToolCallIds.clear();
  // Same-step scope as allSeenToolCallIds - see stream.ts for what these track.
  ctx.duplicateToolCallKeys.clear();
  ctx.executeClaimCount.clear();
  ctx.resultClaimCount.clear();

  // NOTE: do NOT reset stepHasToolsAwaitingConfirmation here —
  // it persists across steps so sequential approve tool calls still abort correctly.

  return { shouldAbort: false };
}
