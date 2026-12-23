/**
 * Step lifecycle for the StreamLoop: finish-step handling, the prepareStep
 * pipeline (mid-stream compacting → wakeUp injection → queued-message
 * injection → cortex refresh), and per-step token accounting.
 */

import "server-only";

import {
  type JSONValue,
  type ModelMessage,
  modelMessageSchema,
  type ProviderMetadata,
} from "ai";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { z } from "zod";

import { ThreadStreamingState } from "../../../chat/enum";
import { ApiProvider, calculateCreditCost } from "../../../models/models";
import { withActiveProviderReceiptId } from "../../../shared/provider-job-id";
import { TtsSynthesis } from "../../../text-to-speech/synthesis";
import { settledBudgetCredits } from "../../../usage-meter/budget";
import { MID_STREAM_SUMMARY_PREFIX } from "../compacting/mid-stream-partition";
import { capModelMessageImages } from "../context/attachments";
import { shrinkConsumedToolResults } from "../context/old-tool-result-shrink";
import { truncateToContextWindow } from "../context/token-budget";
import {
  AbortReason,
  getModelCompactTriggerCap,
  StreamAbortError,
} from "../core/constants";
import { buildSseMessageRow } from "../core/db-writer/sse-row";
import { splitInlineThink } from "../core/inline-think-splitter";
import { canFundCompaction } from "../core/output-cost-cap";
import { estimateRequestInputTokens } from "../core/request-input";
import { QueueRegistry } from "../core/stream";
import { injectPendingWakeUpResults } from "../revival/revival";
import { accruedModelCreditsForTask } from "./finalize";
import {
  ANSWER_STEP_INSTRUCTIONS,
  emptyStepAfterTools,
  endLoopNeedsAnswerStep,
  FINAL_STEP_INSTRUCTIONS,
  renameEndLoopDecision,
  stepLeavesToolResultsToAnswer,
  stepProducedOutput,
} from "./helpers";
import {
  absorbProviderCutStep,
  isMeteredEmptyStop,
  isUnrecordedMeteredRefusal,
  reportedUncensoredCost,
} from "./provider-cut";
import { recordBilledProviderRequestIds } from "./provider-request-ids";
import type { StreamLoopState } from "./state";
import {
  producedImageFile,
  readCacheUsage,
  readImageOutputTokens,
  readStepUpstreamCost,
  TokenAccumulator,
  withoutFailoverTokens,
} from "./token-accumulator";
import { repeatedToolCallEcho } from "./tool-repetition";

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

  // endLoop + remote queue: if a remote task is still in-flight (waitingForRemoteResult),
  // use REMOTE_TOOL_WAIT instead of LOOP_STOP so the thread enters "waiting" state and
  // the pulse path executes the task, backfills the result, then transitions → "idle".
  // The endLoop flag is preserved in wakeUpCallbackMode on the cron task; handleTaskCompletion
  // inserts a deferred message and clears the waiting state without firing revival.
  if (
    ctx.shouldStopLoop &&
    toolExecutionContext.waitingForRemoteResult &&
    ctx.pendingToolMessages.size === 0
  ) {
    toolExecutionContext.waitingForRemoteResult = false;
    logger.debug(
      "[AI Stream] endLoop + remote queue - using REMOTE_TOOL_WAIT so pulse can backfill",
    );
    streamAbortController.abort(
      new StreamAbortError(AbortReason.REMOTE_TOOL_WAIT),
    );
    return { shouldAbort: true };
  }

  // A rename+endLoop in a step without answer text (see onToolCall): the stop
  // was deferred so the SDK runs a forced answer step. If answer text streamed
  // AFTER the tool call within the same step, the step is answered after all:
  // stop now, exactly like a normal endLoop.
  if (ctx.endLoopAwaitingAnswer && ctx.pendingToolMessages.size === 0) {
    ctx.endLoopAwaitingAnswer = false;
    if (ctx.turnHasAnswerText) {
      ctx.shouldStopLoop = true;
    }
  }
  ctx.stepHasAnswerText = false;
  ctx.stepRejectedWork = false;
  ctx.stepRenameRequestedEndLoop = false;
  ctx.stepActingCalls = 0;
  ctx.stepRenameAppliedStop = false;

  // endLoop: abort only when no more tool-calls are pending (supports sequential tool calls).
  // shouldStopLoop persists across steps - once set it stays true until abort.
  // Only abort when pendingToolMessages is empty (all tool steps done, AI response turn next).
  if (ctx.shouldStopLoop && ctx.pendingToolMessages.size === 0) {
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

  // After a step finishes, update currentParentId to point to the last message.
  // If prepareStep injected a queued message (pendingQueueParentId is set),
  // override to the queued message so the next AI turn is its child.
  // prepareStep fires BEFORE the consumer processes tool-result/finish-step events,
  // so we can't set currentParentId there directly — it would be overwritten by
  // tool-result processing. We defer the override to here instead.
  const nextParentId = ctx.pendingQueueParentId ?? ctx.lastParentId;
  logger.debug("[AI Stream] Step finished - updating parent chain", {
    oldParentId: ctx.currentParentId,
    newParentId: nextParentId,
    pendingQueueParentId: ctx.pendingQueueParentId,
  });
  ctx.currentParentId = nextParentId;
  ctx.pendingQueueParentId = null;
  // The next step starts on its first provider attempt (parent-miss logs
  // name the step and attempt of the write that missed).
  ctx.dbWriter.stepIndex++;
  ctx.dbWriter.stepAttempt = 1;

  // Reset currentAssistantMessageId so the next step creates a new ASSISTANT message
  ctx.currentAssistantMessageId = null;
  ctx.currentAssistantContent = "";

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

// ─── prepareStep pipeline ───────────────────────────────────────────────────

/**
 * Whether this step is the forced text-only answer step (an unanswered
 * endLoop or repeated rejected renames). A message the user sent during the
 * reply takes the step instead ("yield-to-queue"): it is a new user turn that
 * answers for itself, and the forced answer would leave it waiting.
 */
export function takeForcedAnswerStep(
  ctx: { forceAnswerNextStep: boolean },
  queuedMessageWaiting: boolean,
): "answer" | "yield-to-queue" | "none" {
  if (!ctx.forceAnswerNextStep) {
    return "none";
  }
  ctx.forceAnswerNextStep = false;
  return queuedMessageWaiting ? "yield-to-queue" : "answer";
}

export async function prepareStep(
  state: StreamLoopState,
  rawStepMessages: ModelMessage[],
  stepNumber: number,
): Promise<{ messages?: ModelMessage[]; toolChoice?: "none" }> {
  // Explicit ai-run maxTurns reserves its final step for a text-only
  // turn so every stream ends with an assistant answer, never on a dangling
  // tool result. Without this, a sub-agent that hits its maxToolCalls cap
  // mid-tool-loop returns an empty final message to ai-run and the parent
  // model flounders hunting for the missing result. toolChoice alone is not
  // enough — a model that still wants a tool emits its tool-call syntax as
  // raw text — so the wrap-up instruction is injected alongside it.
  const cap = state.p.maxToolCalls;
  const isFinalStep =
    cap !== undefined && stepNumber === cap - 1 && stepNumber > 0;
  // Revival streams get NO special clamp: the completed tool call + result
  // are in the history, and a model with well-formed state continues its
  // task from there — including further tool calls for long-running work.
  // If a revival ever re-dispatches the completed call, the HISTORY is
  // broken (missing/misordered result) and that is the bug to fix.
  const finalStepGuard: { toolChoice?: "none" } = isFinalStep
    ? { toolChoice: "none" }
    : {};
  // A repeated identical tool call (tool-repetition.ts) is pointed out to
  // the model once, in the step right after it.
  const repeatNote =
    stepNumber > 0 ? state.p.ctx.pendingRepeatedToolCallNote : null;
  if (repeatNote !== null) {
    state.p.ctx.pendingRepeatedToolCallNote = null;
  }
  const progressNote =
    stepNumber > 0 ? state.p.ctx.pendingSearchProgressNote : null;
  if (progressNote !== null) {
    state.p.ctx.pendingSearchProgressNote = null;
  }
  const withFinalStepNote = (messages: ModelMessage[]): ModelMessage[] => [
    ...messages,
    ...(repeatNote !== null
      ? [{ role: "system" as const, content: repeatNote }]
      : []),
    ...(progressNote !== null
      ? [{ role: "system" as const, content: progressNote }]
      : []),
    ...(isFinalStep
      ? [{ role: "system" as const, content: FINAL_STEP_INSTRUCTIONS }]
      : []),
  ];

  // Step 0 = initial request, already has fresh context from stream-setup
  if (stepNumber === 0) {
    return finalStepGuard.toolChoice ? finalStepGuard : {};
  }

  // Old bulky lookup results are shortened before anything else reads the
  // prompt (size estimate, compaction, the request itself): see
  // context/old-tool-result-shrink.ts for the cost / prompt-cache tradeoff.
  const shrunk = shrinkConsumedToolResults(rawStepMessages);
  const stepMessages = shrunk.messages;
  if (shrunk.stats.shrunkResults > 0) {
    state.p.logger.debug("[prepareStep] Shortened consumed tool results", {
      stepNumber,
      threadId: state.p.threadId,
      ...shrunk.stats,
    });
  }

  // An unanswered endLoop or repeated rejected renames need one text-only
  // answer step so the interactive turn can still deliver a reply.
  // A message the user sent during the reply takes this step instead: it is
  // a new user turn (injected below) that answers for itself.
  const answerStep = (
    messages: ModelMessage[],
  ): { messages: ModelMessage[]; toolChoice: "none" } => {
    state.p.ctx.forcedAnswerStepUsed = true;
    state.p.logger.info(
      "[prepareStep] Forcing a text-only answer step after tool calls",
      {
        stepNumber,
        threadId: state.p.threadId,
        model: state.p.model,
      },
    );
    return {
      messages: sanitizeStepMessages([
        ...messages,
        { role: "system", content: ANSWER_STEP_INSTRUCTIONS },
      ]),
      toolChoice: "none",
    };
  };
  const forcedAnswer = takeForcedAnswerStep(
    state.p.ctx,
    QueueRegistry.hasQueued(state.p.threadId),
  );
  if (forcedAnswer === "answer") {
    return answerStep(stepMessages);
  }

  // Runs before cortex refresh so the refreshed context is applied
  // to the compacted messages (not the full accumulated history).
  const { ctx, timing } = state.p;
  const compactionDone = timing?.stepPreparationPhase(stepNumber, "compaction");
  const compacted = await performMidStreamCompacting(
    state,
    stepMessages,
    stepNumber,
  ).finally(() => compactionDone?.());

  // wakeUp results that completed while this stream runs: write the
  // deferred message at the live chain tip and inject the result
  // into the in-flight context — the model acknowledges it as the
  // natural next step (no separate revival turn).
  // Fixture runs leave them for the post-stream revival instead, so the
  // call sequence never depends on task timing (testing/fixture-wakeup.ts).
  const wakeUpDone = timing?.stepPreparationPhase(
    stepNumber,
    "wakeUpInjection",
  );
  const injectWakeUpNow =
    ctx.pendingWakeUpInjections.length > 0 &&
    !(await (
      await import("../../testing/fixture-wakeup")
    ).deliversWakeUpAtTurnEnd(state.p.threadId));
  const wakeUpDrained = injectWakeUpNow
    ? await injectPendingWakeUpResults({
        messages: compacted,
        payloads: ctx.pendingWakeUpInjections.splice(0),
        ctx,
        toolExecutionContext: state.p.toolExecutionContext,
        threadId: state.p.threadId,
        modelConfig: state.p.modelConfig,
        user: state.p.user,
        logger: state.p.logger,
      })
    : null;
  wakeUpDone?.();
  const activeMessages = wakeUpDrained ?? compacted;

  // If a user message was queued while this stream is running, inject
  // it as the next user turn so the loop continues without restarting.
  // Race safety: QueueRegistry.shift() is synchronous and atomic in
  // the single-threaded JS event loop - no double-consumption possible.
  const queueDone = timing?.stepPreparationPhase(stepNumber, "queuedMessage");
  const injected = await injectQueuedMessage(
    state,
    activeMessages,
    stepNumber,
  ).finally(() => queueDone?.());
  if (
    forcedAnswer === "yield-to-queue" &&
    (injected === null || injected === "skip-cortex")
  ) {
    // The queued message was deleted, or could not be taken, before this
    // step: the turn still owes its answer.
    return answerStep(activeMessages);
  }
  if (injected === "skip-cortex") {
    // DB failure writing dequeue — entry re-queued; return compacted messages.
    return {
      messages: withFinalStepNote(activeMessages),
      ...finalStepGuard,
    };
  }
  if (injected !== null) {
    // A queued USER message enters the stream: from here on this is a real
    // user turn — lift the revival text-only constraint (keep only the
    // final-step guard).
    state.p.ctx.queuedMessageInjected = true;
    state.p.ctx.turnStepOffset = stepNumber;
    // The new turn's credit limit counts from here.
    state.p.ctx.turnCreditOffset =
      settledBudgetCredits(state.p.ctx.dbWriter) +
      accruedModelCreditsForTask(state);
    state.p.ctx.toolCallRepeats.clear();
    state.p.ctx.searchProgress.reset();
    state.truncatedToolCalls.resetTurn();
    state.p.ctx.sdkTurnHasAnswerText = false;
    state.p.ctx.turnHasAnswerText = false;
    state.p.ctx.forcedAnswerStepUsed = false;
    // This step answers the user's message, not the tool results before it.
    state.p.ctx.sdkLastStepCalledTools = false;
    state.p.ctx.sdkLastStepHousekeepingAfterAnswer = null;
    return {
      ...injected,
      ...(injected.messages
        ? { messages: withFinalStepNote(injected.messages) }
        : {}),
      ...(isFinalStep ? { toolChoice: "none" as const } : {}),
    };
  }

  // Cortex refresh — applied to activeMessages (possibly compacted above).
  // Skipped if a queued message was just injected in a prior step —
  // the context was fresh at injection time; re-embedding now is wasteful
  // and creates an extra API call that makes fixture replay non-deterministic.
  const cortexDone = timing?.stepPreparationPhase(stepNumber, "cortexRefresh");
  const updatedMessages = await refreshCortexContext(
    state,
    activeMessages,
    stepNumber,
    activeMessages !== stepMessages,
  ).finally(() => cortexDone?.());

  return {
    messages: capModelMessageImages(
      sanitizeStepMessages(withFinalStepNote(updatedMessages)),
      state.p.modelConfig,
    ),
    ...finalStepGuard,
  };
}

/** Normalize Drizzle dates and SDK tool output before the next SDK step. */
function sanitizeStepMessages(messages: ModelMessage[]): ModelMessage[] {
  return (
    z.array(modelMessageSchema).safeParse(JSON.parse(JSON.stringify(messages)))
      .data ?? messages
  );
}

async function performMidStreamCompacting(
  state: StreamLoopState,
  stepMessages: ModelMessage[],
  stepNumber: number,
): Promise<ModelMessage[]> {
  const { ctx, logger, streamAbortController } = state.p;
  if (
    !state.p.midStreamCompactingThreshold ||
    !state.p.midStreamCompactingParams
  ) {
    return stepMessages;
  }
  // The project slot is refreshed on the final prepared messages. A stale
  // block must not trigger extra truncation during preliminary preparation.
  const systemPrompt =
    state.p.systemPromptParams?.projectPromptRefresh?.withoutProject ??
    state.p.systemPrompt;
  const estimatedInputTokens = await estimateRequestInputTokens({
    messages: stepMessages,
    systemPrompt,
    tools: state.p.tools,
    route: state.p.modelConfig,
  });
  // Prefer real API-reported input tokens, EXCEPT:
  // - lastStepInputTokens === 1 is the post-compaction sentinel (below) that
  //   suppresses immediate re-compacting until the next provider report.
  // - On normal steps (> 1), take the max with the fresh estimate so newly
  //   appended tool results trigger compaction BEFORE sending an oversized
  //   prompt to a slow single-lane model (instead of one step too late).
  const effectiveInputTokens =
    state.p.ctx.lastStepInputTokens === 1
      ? 1
      : state.p.ctx.lastStepInputTokens > 1
        ? Math.max(state.p.ctx.lastStepInputTokens, estimatedInputTokens)
        : estimatedInputTokens;
  const hardCapTokens = getModelCompactTriggerCap(state.p.modelConfig);
  const midStreamThreshold = Math.min(
    state.p.midStreamCompactingThreshold,
    hardCapTokens,
  );

  if (effectiveInputTokens < midStreamThreshold) {
    return stepMessages;
  }

  const { modelConfig, modelCost, creditBalance, tools } = state.p;
  const remaining =
    creditBalance -
    ctx.dbWriter.totalCreditsDeducted -
    accruedModelCreditsForTask(state);
  if (!canFundCompaction(modelConfig, modelCost, remaining)) {
    return truncateToContextWindow(
      stepMessages,
      modelConfig.contextWindow,
      logger,
      systemPrompt,
      tools,
      modelConfig.id,
      undefined,
      modelConfig,
    );
  }

  logger.debug("[prepareStep] Mid-stream compacting threshold reached", {
    stepNumber,
    lastStepInputTokens: state.p.ctx.lastStepInputTokens,
    effectiveInputTokens,
    threshold: midStreamThreshold,
  });
  const { MidStreamCompactingHandler } =
    await import("../compacting/mid-stream");
  const compactResult = await MidStreamCompactingHandler.compact({
    stepMessages,
    threshold: midStreamThreshold,
    promptTokens: effectiveInputTokens,
    hardCapTokens,
    ctx,
    ...state.p.midStreamCompactingParams,
    // The route serving the turn now (a refusal failover may have moved it
    // off the setup route), so the summary bills and fails over from there.
    providerModel: state.p.provider.chat(modelConfig.providerModel),
    toolExecutionContext: state.p.toolExecutionContext,
    modelConfig,
    remainingCredits: remaining,
    abortSignal: streamAbortController.signal,
    streamAbortController,
    logger,
  });
  if (compactResult) {
    // Reset to 1 (not 0) so the fallback estimator is suppressed on
    // the next prepareStep. With 0, the estimator would re-evaluate
    // from the compacted messages and could immediately re-trigger.
    state.p.ctx.lastStepInputTokens = 1;
    // CRITICAL: update the parent chain so the next assistant message
    // is a child of the compacting message, not the last tool result.
    // Any wrong parentId here breaks the linked list and creates a branch.
    ctx.currentParentId = compactResult.compactingMessageId;
    ctx.lastParentId = compactResult.compactingMessageId;
    // prepareStep can fire BEFORE the consumer has processed the
    // previous step's tool-result/finish-step parts - those would
    // overwrite the direct sets above with the pre-compacting tool
    // tip, and the stream would continue from before the compacting
    // message. pendingQueueParentId is the deferred override that
    // finish-step consumes LAST, after all tool results.
    ctx.pendingQueueParentId = compactResult.compactingMessageId;
    // Reset sequenceId so messages after compacting belong to a new
    // sequence block. Without this, the UI groups pre- and post-compact
    // messages into one block sorted before the compacting message.
    ctx.sequenceId = crypto.randomUUID();
    return compactResult.messages;
  }
  // No compacting: nothing to summarize, or the summary failed while the
  // original prompt still fits (the step runs on it). When the prompt does
  // not fit, MidStreamCompactingHandler aborted the stream with the
  // compacting error and returning stepMessages is a no-op.
  return stepMessages;
}

/** Narrow slice of StreamLoopState needed to dequeue and inject a queued message. */
export interface QueuedInjectState {
  p: {
    threadId: string;
    model: StreamLoopState["p"]["model"];
    skill: StreamLoopState["p"]["skill"];
    logger: StreamLoopState["p"]["logger"];
    ctx: Pick<
      StreamLoopState["p"]["ctx"],
      | "currentParentId"
      | "lastParentId"
      | "pendingQueueParentId"
      | "sequenceId"
      | "queueInjectedInStream"
    > & {
      dbWriter: {
        wsEmit: (
          event: "message-created",
          data: {
            urlPathParams: { threadId: string };
            responseData: {
              streamingState: ThreadStreamingState;
              messages: ReturnType<typeof buildSseMessageRow>[];
            };
          },
        ) => void;
      };
    };
  };
}

/**
 * Returns:
 *  { messages } — injected; use as return value for prepareStep
 *  "skip-cortex" — DB failure; return activeMessages directly, skip cortex refresh
 *  null — no queued entry; proceed to cortex refresh
 */
export async function injectQueuedMessage(
  state: QueuedInjectState,
  activeMessages: ModelMessage[],
  stepNumber: number,
): Promise<{ messages: ModelMessage[] } | "skip-cortex" | null> {
  const { ctx, threadId, logger, model, skill } = state.p;
  if (!QueueRegistry.hasQueued(threadId)) {
    return null;
  }

  // The queued message's parentId was continuously advanced by
  // advanceQueuedMessages(), so it already points to the current
  // frontier. Prefer pendingQueueParentId (set when compacting
  // inserted a message this prepareStep - the consumer may have
  // overwritten currentParentId with the pre-compacting tool tip),
  // then ctx.currentParentId which is updated on every DB write.
  const dequeueParentId =
    ctx.pendingQueueParentId ?? ctx.currentParentId ?? ctx.lastParentId ?? null;

  const { db: dequeueDb } = await import("next-vibe/database");
  const { chatMessages: dequeueMessages } = await import("../../../chat/db");
  const {
    and: dequeueAnd,
    eq: dequeueEq,
    sql: dequeuesSql,
  } = await import("drizzle-orm");

  // An injected message inherits the active run's model and skill. A changed
  // selection must start its own run. Wait behind earlier queued sends too,
  // including ones queued by a different server process.
  const queuedSettings = dequeuesSql`${dequeueMessages.metadata}->'queuedSettings'`;
  const startsOwnRun = dequeuesSql`(
    coalesce(${queuedSettings}->>'model', ${model}) <> ${model}
    or coalesce(${queuedSettings}->>'skill', ${skill}) <> ${skill}
    or ${dequeueMessages.metadata}->>'queueDelivery' = 'after-reply'
    or exists (
      select 1 from ${dequeueMessages} as earlier
      where earlier.thread_id = ${dequeueMessages.threadId}
        and earlier.metadata->>'isQueued' = 'true'
        and (earlier.created_at, earlier.id) < (${dequeueMessages.createdAt}, ${dequeueMessages.id})
    )
  )`;

  let queuedEntry = QueueRegistry.shift(threadId);
  let dequeuedContent: string | null = null;
  let dequeueNow = new Date();
  let dequeuedAuthor:
    | { authorId: string | null; authorName: string | null }
    | undefined;

  while (queuedEntry) {
    // Clear isQueued in DB BEFORE continuing so processNextQueuedMessage
    // in the finally block doesn't re-process the same message (race safety),
    // and verify the row still exists and is queued (a delete on this or a
    // peer HA node removes the DB row before prepareStep runs).
    dequeueNow = new Date();
    let updatedRows: Array<{
      content: string | null;
      authorId: string | null;
      authorName: string | null;
      queueDelivery: string | null;
    }>;
    try {
      updatedRows = await dequeueDb
        .update(dequeueMessages)
        .set({
          parentId: dequeuesSql`case when ${startsOwnRun} then ${dequeueMessages.parentId} else ${dequeueParentId}::uuid end`,
          metadata: dequeuesSql`${dequeueMessages.metadata} || case when ${startsOwnRun}
            then '{"queueDelivery":"after-reply"}'::jsonb
            else '{"isQueued":false,"queueDelivery":"added-to-reply"}'::jsonb end`,
          // Update createdAt to now so the UI sorts this message AFTER
          // the tool result, not before the assistant messages it was
          // created ahead of (queued message is created before stream 1
          // even produces its first assistant message).
          createdAt: dequeuesSql`case when ${startsOwnRun} then ${dequeueMessages.createdAt} else ${dequeueNow.toISOString()}::timestamp end`,
          updatedAt: dequeueNow,
        })
        .where(
          dequeueAnd(
            dequeueEq(dequeueMessages.id, queuedEntry.id),
            dequeuesSql`${dequeueMessages.metadata}->>'isQueued' = 'true'`,
          ),
        )
        .returning({
          content: dequeueMessages.content,
          authorId: dequeueMessages.authorId,
          authorName: dequeueMessages.authorName,
          queueDelivery: dequeuesSql<
            string | null
          >`${dequeueMessages.metadata}->>'queueDelivery'`,
        });
    } catch (err) {
      logger.warn("[prepareStep] Failed to clear isQueued in DB", {
        messageId: queuedEntry.id,
        error: err instanceof Error ? err.message : String(err),
      });
      // On DB failure: put the entry back so processNextQueuedMessage
      // can retry. DB still has isQueued=true, which is consistent.
      QueueRegistry.push(threadId, queuedEntry);
      return "skip-cortex";
    }

    const updatedRow = updatedRows[0];
    if (updatedRow?.queueDelivery === "after-reply") {
      // The persisted queue still owns these sends. Let the normal dequeue
      // process take them in order after the running reply settles.
      QueueRegistry.clear(threadId);
      return null;
    }
    if (updatedRow) {
      dequeuedAuthor = {
        authorId: updatedRow.authorId,
        authorName: updatedRow.authorName,
      };
      dequeuedContent = updatedRow.content ?? queuedEntry.content;
      break;
    }

    logger.debug(
      "[prepareStep] Skipping queued message deleted or already dequeued before injection",
      {
        messageId: queuedEntry.id,
        stepNumber,
        threadId,
      },
    );
    queuedEntry = QueueRegistry.shift(threadId);
  }

  if (!queuedEntry) {
    return null;
  }

  const injectedContent = dequeuedContent ?? queuedEntry.content;

  logger.info("[prepareStep] Injecting queued message into stream", {
    messageId: queuedEntry.id,
    stepNumber,
    threadId,
  });

  // Emit dequeue event so the frontend cache updates isQueued → false.
  const { ChatMessageRole } = await import("../../../chat/enum");
  ctx.dbWriter.wsEmit("message-created", {
    urlPathParams: { threadId },
    responseData: {
      streamingState: ThreadStreamingState.STREAMING,
      messages: [
        buildSseMessageRow({
          id: queuedEntry.id,
          threadId,
          role: ChatMessageRole.USER,
          ...dequeuedAuthor,
          content: injectedContent,
          parentId: dequeueParentId,
          // Explicit false clears isQueued: true from client cache
          // (deep merge never removes absent keys)
          metadata: {
            ...queuedEntry.metadata,
            isQueued: false,
            queueDelivery: "added-to-reply",
          },
          createdAt: dequeueNow,
          updatedAt: dequeueNow,
        }),
      ],
    },
  });

  // Advance ctx.currentParentId to the queued message so the
  // next assistant response is a child of it, not a sibling.
  // prepareStep is called by the AI SDK AFTER all step-N events
  // (tool-result, finish-step) have been fully consumed by the
  // for-await loop. Setting currentParentId here is safe — nothing
  // will overwrite it before the next step's text-delta fires.
  ctx.currentParentId = queuedEntry.id;
  ctx.lastParentId = queuedEntry.id;
  ctx.pendingQueueParentId = queuedEntry.id;
  // Reset sequenceId so ai2 gets a new sequence, separate from
  // ai1+tool. Without this, ai1/tool/ai2 share one sequenceId and
  // the UI groups them into a single block rendered before queuedUser.
  ctx.sequenceId = crypto.randomUUID();
  // Mark that a queued message was injected mid-stream so the
  // finally-block processNextQueuedMessage skips this thread.
  ctx.queueInjectedInStream = true;

  // Append user message so the AI SDK continues with it as next turn.
  return {
    messages: [
      ...activeMessages,
      { role: "user" as const, content: injectedContent },
    ],
  };
}

async function refreshCortexContext(
  state: StreamLoopState,
  activeMessages: ModelMessage[],
  stepNumber: number,
  compacted: boolean,
): Promise<ModelMessage[]> {
  const { ctx, logger } = state.p;
  if (!state.p.systemPromptParams || ctx.queueInjectedInStream) {
    return activeMessages;
  }

  try {
    const { buildSystemPrompt } = await import("../../system-prompt/builder");

    // Only the Cortex vector search needs the previous assistant's embed.
    // Other prompt fragments and Cortex reads can run while it lands.
    const refreshed = await buildSystemPrompt(
      {
        ...state.p.systemPromptParams,
        messageEmbedReady:
          ctx.dbWriter.assistantEmbedPromise ??
          state.p.systemPromptParams.messageEmbedReady,
        // Stages of this refresh belong to the step preparation, not to the
        // turn's initial system prompt build.
        reportPromptStage: (stage, elapsedMs): void =>
          state.p.timing?.recordStepPreparationStage(
            stepNumber,
            stage,
            elapsedMs,
          ),
        voiceTranscription: null,
      },
      "trailing",
    );

    // Find the trailing system message index and replace it.
    // It's the last system message before the context line.
    // We find the index first so we can do a targeted splice
    // rather than spreading the entire (potentially huge) array.
    const { isContextLine } = await import("../../system-prompt/builder");
    let replaceIdx = -1;
    for (let i = activeMessages.length - 1; i >= 0; i--) {
      const msg = activeMessages[i];
      if (
        msg?.role === "system" &&
        typeof msg.content === "string" &&
        !isContextLine(msg.content) &&
        !msg.content.startsWith(MID_STREAM_SUMMARY_PREFIX)
      ) {
        replaceIdx = i;
        break;
      }
    }
    // Build updated array only when a replacement target is found.
    // Use slice instead of spread to avoid copying the full array.
    const updatedMessages: ModelMessage[] =
      replaceIdx === -1
        ? activeMessages
        : [
            ...activeMessages.slice(0, replaceIdx),
            {
              role: "system" as const,
              content: refreshed.trailingSystemMessage,
            },
            ...activeMessages.slice(replaceIdx + 1),
          ];

    logger.debug("[prepareStep] Refreshed cortex context", {
      stepNumber,
      midStreamCompacted: compacted,
    });

    return updatedMessages;
  } catch (error) {
    logger.warn("[prepareStep] Cortex refresh failed, using stale context", {
      stepNumber,
      error: error instanceof Error ? error.message : String(error),
    });
    return activeMessages;
  }
}

// ─── step accounting ────────────────────────────────────────────────────────

/** SDK side: remember whether this step answered tool results with nothing. */
function trackEmptyStepAfterTools(
  state: StreamLoopState,
  stepResult: {
    usage: { outputTokens?: number };
    finishReason?: string;
    text: string;
    toolCallCount: number;
    toolNames?: readonly string[];
    onlyRenameCalls: boolean;
    onlyHousekeepingCalls: boolean;
    files?: ReadonlyArray<{ mediaType: string }>;
  },
): void {
  const { ctx, modelConfig } = state.p;
  const stepIndex = ctx.sdkStepCount;
  ctx.sdkStepCount += 1;
  const housekeepingAfterAnswer = ctx.sdkLastStepHousekeepingAfterAnswer;
  ctx.sdkLastStepHousekeepingAfterAnswer = null;
  if (
    housekeepingAfterAnswer !== null &&
    !stepProducedOutput({
      text: stepResult.text,
      toolCallCount: stepResult.toolCallCount,
      fileCount: stepResult.files?.length ?? 0,
    })
  ) {
    // The answer was written and the step after the read-only housekeeping
    // calls closed empty: the turn is complete (helpers.ts
    // isAnswerHousekeepingCall).
    state.p.logger.info(OperationalOutcome.EMPTY_CLOSE_AFTER_HOUSEKEEPING, {
      stepIndex,
      answeredToolNames: housekeepingAfterAnswer.join(","),
      finishReason: stepResult.finishReason ?? null,
      outputTokens: stepResult.usage.outputTokens ?? 0,
      apiProvider: modelConfig.apiProvider,
      providerModel: modelConfig.providerModel,
    });
  }
  ctx.emptyStepAfterTools = emptyStepAfterTools({
    stepIndex,
    answeredToolResults: ctx.sdkLastStepCalledTools,
    text: stepResult.text,
    toolCallCount: stepResult.toolCallCount,
    fileCount: stepResult.files?.length ?? 0,
    finishReason: stepResult.finishReason ?? null,
    outputTokens: stepResult.usage.outputTokens ?? 0,
    apiProvider: modelConfig.apiProvider,
    providerModel: modelConfig.providerModel,
    answeredToolNames: ctx.sdkLastStepToolNames,
  });
  const toolNames = stepResult.toolNames ?? [];
  // A textless rename-only step after the answer was written neither creates
  // nor settles an obligation: the step after it owes what the step before
  // it owed (prod 2026-12-18 11:02 RdePwvHHfgJ2CC3C: GPT-6.1 Terra on AI/ML
  // API wrote the answer, renamed the thread in a step of its own, then
  // closed with 4 tokens; the user saw the answer and an empty-answer error
  // under it). An earlier lookup the rename step skipped still owes.
  if (
    ctx.sdkTurnHasAnswerText &&
    stepResult.toolCallCount > 0 &&
    stepResult.onlyRenameCalls &&
    splitInlineThink(stepResult.text).text.trim() === ""
  ) {
    ctx.sdkLastStepToolNames = ctx.sdkLastStepCalledTools
      ? [...ctx.sdkLastStepToolNames, ...toolNames]
      : toolNames;
    if (!ctx.sdkLastStepCalledTools) {
      ctx.sdkLastStepHousekeepingAfterAnswer = [
        ...(housekeepingAfterAnswer ?? []),
        ...toolNames,
      ];
    }
    return;
  }
  ctx.sdkLastStepCalledTools = stepLeavesToolResultsToAnswer(stepResult);
  ctx.sdkLastStepToolNames = toolNames;
  if (stepResult.toolCallCount > 0 && !ctx.sdkLastStepCalledTools) {
    ctx.sdkLastStepHousekeepingAfterAnswer = toolNames;
  }
}

export function onStepFinish(
  state: StreamLoopState,
  stepResult: {
    usage: {
      inputTokens?: number;
      outputTokens?: number;
      cachedInputTokens?: number;
      totalTokens?: number;
      inputTokenDetails?: {
        cacheReadTokens?: number;
        cacheWriteTokens?: number;
      };
      raw?: JSONValue;
    };
    finishReason?: string;
    providerMetadata?: ProviderMetadata;
    response?: {
      id?: string;
      headers?: Readonly<Record<string, string>>;
    };
    files?: ReadonlyArray<{ mediaType: string }>;
    /** Visible text of this step (reasoning excluded). */
    text: string;
    /** Tool calls the model made in this step (native or prompt-parsed). */
    toolCallCount: number;
    /** The tools those calls targeted (execute-tool's wrapped target). */
    toolNames?: readonly string[];
    /** This step called a tool with callbackMode endLoop. */
    requestedEndLoop: boolean;
    /** Every endLoop call of this step was the silent rename-thread. */
    endLoopOnlyRename: boolean;
    /** The step called tools and every one was the silent rename-thread. */
    onlyRenameCalls: boolean;
    /** The step called tools and every one was read-only housekeeping
     *  (isAnswerHousekeepingCall). */
    onlyHousekeepingCalls: boolean;
  },
): void {
  const { ctx, modelConfig } = state.p;

  // SDK-ordered endLoop decision (onStepFinish -> stopWhen -> prepareStep).
  const answer = splitInlineThink(stepResult.text).text;
  const echoedRepeatNote = repeatedToolCallEcho(answer) === "echo";
  ctx.sdkTurnHasAnswerText ||= !echoedRepeatNote && answer.trim().length > 0;
  ctx.sdkLastStepWroteAnswer = !echoedRepeatNote && answer.trim().length > 0;
  const followedToolResults =
    ctx.sdkLastStepCalledTools ||
    ctx.sdkLastStepHousekeepingAfterAnswer !== null;
  trackEmptyStepAfterTools(state, stepResult);
  ctx.sdkEndLoopOnlyRename = stepResult.endLoopOnlyRename;
  if (stepResult.requestedEndLoop) {
    const renameDecision = stepResult.endLoopOnlyRename
      ? renameEndLoopDecision({
          onlyHousekeepingCalls: stepResult.onlyHousekeepingCalls,
          turnHasAnswerText: ctx.sdkTurnHasAnswerText,
          forcedAnswerStepUsed: ctx.forcedAnswerStepUsed,
          needsAnswer: endLoopNeedsAnswerStep(state.p.toolExecutionContext),
        })
      : "stop";
    if (renameDecision === "force-answer") {
      ctx.forceAnswerNextStep = true;
    } else if (renameDecision === "stop") {
      ctx.sdkEndLoopStop = true;
    } else {
      state.p.logger.info(
        "[AI Stream] Rename endLoop ignored: the step owes more work",
        {
          threadId: state.p.threadId,
          model: state.p.model,
          toolNames: stepResult.toolNames,
        },
      );
    }
  }
  const inputTokens = stepResult.usage.inputTokens ?? 0;
  const outputTokens = stepResult.usage.outputTokens ?? 0;
  const { cachedInputTokens, cacheWriteTokens, hourWriteTokens } =
    readCacheUsage(
      stepResult.usage,
      stepResult.providerMetadata,
      modelConfig.providerModel.startsWith("anthropic/") ||
        modelConfig.apiProvider === ApiProvider.CLAUDE_CODE ||
        modelConfig.apiProvider === ApiProvider.NATIVE_AGENT,
    );
  const totalTokens = stepResult.usage.totalTokens ?? 0;
  // Fixture replay has no native events: the step's finish usage is the
  // meter's only report (a live run already metered every request).
  state.p.nativeMeter?.observeStepUsage({
    inputTokens,
    outputTokens,
    cachedInputTokens,
    cacheWriteTokens,
    hourWriteTokens,
  });

  // Track full prompt size for mid-stream compacting threshold.
  // Only update when API reported tokens — some providers (e.g. kimi-k2.6)
  // return empty usage on the final text-only step; keep last valid value.
  if (inputTokens > 0) {
    state.p.ctx.lastStepInputTokens = inputTokens;
  }

  if (
    modelConfig.apiProvider === ApiProvider.GAB_AI &&
    stepResult.finishReason === "content-filter"
  ) {
    if (TokenAccumulator.recordGabRefusal(ctx, stepResult.usage.raw)) {
      recordBilledProviderRequestIds(
        state.p.provider,
        stepResult.response,
        ctx.providerJobIds,
      );
    } else {
      ctx.emptyModelSteps += 1;
    }
    ctx.stepImageCount = 0;
    return;
  }

  const producedOutput = stepProducedOutput({
    text: echoedRepeatNote ? "" : stepResult.text,
    toolCallCount: stepResult.toolCallCount,
    fileCount: stepResult.files?.length ?? 0,
  });
  const upstream = readStepUpstreamCost(
    stepResult.providerMetadata,
    modelConfig.apiProvider,
  );
  // A completed continuation consumed the tool results even if it returned
  // no visible answer. Meter that request with the preceding tool step;
  // refusals, provider faults and discarded repetition keep their own rules.
  const meteredToolContinuation =
    followedToolResults &&
    ctx.tokenStepCount > 0 &&
    !echoedRepeatNote &&
    (stepResult.finishReason === "stop" ||
      stepResult.finishReason === "length") &&
    (inputTokens > 0 || outputTokens > 0 || upstream.costUsd !== null);
  const billStep = producedOutput || meteredToolContinuation;
  // AI/ML API can meter input on a content filter response without returning
  // an answer (prod 12-15 20:35 UTC, two Sonnet 5.5 requests, no customer debit).
  // Same for every provider whose attempts nobody else records.
  const meteredRefusal = isUnrecordedMeteredRefusal(
    modelConfig.apiProvider,
    stepResult.finishReason,
    billStep,
    inputTokens > 0 || outputTokens > 0 || upstream.costUsd !== null,
  );
  // NanoGPT can include a tool call alongside a terminal content filter.
  // The tool-call part does not make the refused generation billable.
  const nanoGptRefusal =
    modelConfig.apiProvider === ApiProvider.NANO_GPT &&
    stepResult.finishReason === "content-filter" &&
    upstream.nanoGptRouteFailover === undefined;
  const meteredEmptyStop = isMeteredEmptyStop(
    modelConfig,
    stepResult.finishReason,
    billStep,
    inputTokens > 0 || outputTokens > 0 || upstream.costUsd !== null,
    upstream.costUsd,
  );

  // The provider cut this step (finish_reason=error: its own error or
  // malformed frame, a stream it ended before the completion event). The
  // user pays nothing for it, last step or not; the request is absorbed
  // provider cost (provider-cut.ts). Its partial text and the error bubble
  // stay as they are. Native agent runs settle from their own run meter.
  // UncensoredAI also charges a flat fee for a completed empty step.
  const completedEchoWithoutOutput = echoedRepeatNote && !billStep;
  if (
    completedEchoWithoutOutput &&
    modelConfig.apiProvider === ApiProvider.OPENUNCENSORED
  ) {
    // The wire receipt is settled by OpenUncensored after the stream pump
    // discards the copied note. Avoid counting it again from SDK usage.
    ctx.stepImageCount = 0;
    return;
  }
  if (
    (completedEchoWithoutOutput ||
      stepResult.finishReason === "error" ||
      meteredRefusal ||
      nanoGptRefusal ||
      meteredEmptyStop) &&
    !state.p.nativeMeter
  ) {
    const cutRequestId = recordBilledProviderRequestIds(
      state.p.provider,
      withActiveProviderReceiptId(
        stepResult.response,
        stepResult.providerMetadata,
        modelConfig.apiProvider,
      ),
      undefined,
    );
    if (meteredEmptyStop) {
      ctx.emptyModelSteps += 1;
    } else {
      ctx.providerCutSteps += 1;
    }
    ctx.stepImageCount = 0;
    absorbProviderCutStep(
      modelConfig,
      {
        cause: completedEchoWithoutOutput
          ? "repetition-loop"
          : meteredRefusal || nanoGptRefusal
            ? "content-filter"
            : meteredEmptyStop
              ? "empty-stop"
              : "finish-error",
        inputTokens,
        outputTokens,
        reportedCostUsd:
          modelConfig.apiProvider === ApiProvider.UNCENSORED_AI
            ? reportedUncensoredCost(upstream)
            : upstream.costUsd,
        reportedCostProvider: upstream.metadataProvider,
        ...(meteredRefusal || nanoGptRefusal
          ? { cachedInputTokens, cacheWriteTokens, hourWriteTokens }
          : {}),
        streamedOutputChars: Math.max(
          ctx.stepStreamedOutputChars,
          stepResult.text.length,
        ),
        promptTokensEstimate: ctx.lastStepInputTokens,
        providerRequestId: cutRequestId ?? ctx.activeProviderRequestId,
        startedAt: ctx.stepPricingStartedAt,
        threadId: state.p.threadId,
        messageId: ctx.currentAssistantMessageId ?? ctx.lastAssistantMessageId,
      },
      state.p.logger,
    );
    return;
  }

  // Keep empty responses out of the visible-turn token counters.
  // OpenUncensored settles the underlying HTTP attempts regardless of output.
  const stepProviderJobId = recordBilledProviderRequestIds(
    state.p.provider,
    withActiveProviderReceiptId(
      stepResult.response,
      stepResult.providerMetadata,
    ),
    billStep && upstream.nanoGptRouteFailover === undefined
      ? ctx.providerJobIds
      : undefined,
  );
  if (ctx.emptyStepAfterTools) {
    ctx.emptyStepAfterTools.providerRequestId = stepProviderJobId;
  }
  const imageOutputTokens = readImageOutputTokens(
    stepResult.usage,
    producedImageFile(stepResult.files),
  );
  const stepTokens = {
    requestStartedAt: ctx.stepPricingStartedAt,
    promptCountKnown: (stepResult.usage.inputTokens ?? 0) > 0,
    inputTokens,
    outputTokens,
    cachedInputTokens,
    cacheWriteTokens,
    hourWriteTokens,
    imageOutputTokens,
  };
  if (!billStep) {
    ctx.emptyModelSteps += 1;
    ctx.stepImageCount = 0;
    const metered = modelConfig.apiProvider === ApiProvider.OPENUNCENSORED;
    if (metered && upstream.costUsd !== null) {
      // OpenUncensored settles a completed empty HTTP response from its
      // receipt. Count the cost toward the limit without adding its tokens
      // to the assistant answer.
      TokenAccumulator.recordUpstreamCost(
        ctx,
        modelConfig,
        stepTokens,
        upstream,
        state.p.logger,
      );
    }
    state.p.logger.info(
      metered
        ? "[AI Stream] OpenUncensored step delivered no output"
        : "[AI Stream] Step delivered no output - not billed",
      {
        model: modelConfig.id,
        apiProvider: modelConfig.apiProvider,
        finishReason: stepResult.finishReason ?? null,
        inputTokens,
        outputTokens,
        providerRequestId:
          stepProviderJobId && /^[a-z0-9_.:-]{1,128}$/i.test(stepProviderJobId)
            ? stepProviderJobId
            : null,
        billedSteps: ctx.tokenStepCount,
        emptySteps: ctx.emptyModelSteps,
      },
    );
    return;
  }

  // A NanoGPT step failed over to the model's next route reports that
  // route's usage: those tokens are on the failover charge row, so the
  // turn's own row never counts them a second time.
  TokenAccumulator.accumulate(
    state.p.ctx,
    upstream.nanoGptRouteFailover === undefined
      ? stepTokens
      : withoutFailoverTokens(stepTokens),
  );
  // This step's images are billed from its real usage now; only images of a
  // later, cut-off step are left for the abort path's estimate.
  state.p.ctx.stepImageCount = 0;
  const stepCharge = TokenAccumulator.recordUpstreamCost(
    state.p.ctx,
    modelConfig,
    stepTokens,
    upstream,
    state.p.logger,
    {
      finishReason: stepResult.finishReason ?? null,
      providerRequestId:
        stepProviderJobId && /^[a-z0-9_.:-]{1,128}$/i.test(stepProviderJobId)
          ? stepProviderJobId
          : null,
      deliveredText: splitInlineThink(stepResult.text).text.trim().length > 0,
      deliveredToolCalls: stepResult.toolCallCount,
      deliveredFiles: stepResult.files?.length ?? 0,
    },
  );

  // Emit real per-step token counts for the assistant message that just
  // completed. This corrects any estimated tokens emitted during streaming
  // and gives the UI a live token count after each tool-loop step rather
  // than only at the very end. SSE-only, no DB write - the final
  // completion writes the cumulative total to DB.
  const stepAssistantMessageId =
    ctx.currentAssistantMessageId ?? ctx.lastAssistantMessageId;
  if (
    stepAssistantMessageId &&
    (inputTokens > 0 ||
      outputTokens > 0 ||
      typeof modelConfig.creditCost === "number")
  ) {
    const stepCreditCost =
      stepCharge ??
      calculateCreditCost(
        modelConfig,
        inputTokens,
        outputTokens,
        cachedInputTokens,
        cacheWriteTokens,
        imageOutputTokens,
        hourWriteTokens,
        stepTokens.requestStartedAt,
        stepTokens.promptCountKnown,
      );
    ctx.dbWriter.emitTokensUpdated({
      messageId: stepAssistantMessageId,
      promptTokens: inputTokens,
      completionTokens: outputTokens,
      totalTokens,
      cachedInputTokens,
      cacheWriteTokens,
      timeToFirstToken: null,
      streamingTime: null,
      finishReason: stepResult.finishReason ?? null,
      stepCreditCost,
    });
  }
}
