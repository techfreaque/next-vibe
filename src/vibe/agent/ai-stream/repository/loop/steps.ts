/**
 * Step lifecycle for the StreamLoop: finish-step handling, the prepareStep
 * pipeline (mid-stream compacting → wakeUp injection → queued-message
 * injection → cortex refresh).
 */

import "server-only";

import type { ModelMessage } from "ai";

import { ThreadStreamingState } from "../../../chat/enum";
import { withChatFilesNote } from "../../../chat/storage/chat-media-names";
import { TtsSynthesis } from "../../../media/text-to-speech/synthesis";
import { settledBudgetCredits } from "../../../usage-meter/budget";
import { canFundCompaction } from "../billing/output-cost-cap";
import { accruedModelCreditsForTask } from "../billing/route-charges";
import { MID_STREAM_SUMMARY_PREFIX } from "../compacting/mid-stream-partition";
import { shrinkConsumedToolResults } from "../context/old-tool-result-shrink";
import { noteRepeatedToolResults } from "../context/repeated-tool-result";
import { estimateRequestInputTokens } from "../context/request-input";
import { truncateToContextWindow } from "../context/token-budget";
import {
  type DbWriterState,
  noteRunMessageWrite,
} from "../messages/db-writer/shared";
import { buildSseMessageRow } from "../messages/db-writer/sse-row";
import { injectPendingWakeUpResults } from "../revival/revival";
import {
  AbortReason,
  getModelCompactTriggerCap,
  getMustFitTokens,
  StreamAbortError,
} from "../run-state/constants";
import { QueueRegistry } from "../run-state/stream";
import { advanceChainTip } from "./chain-tip";
import { consumerEndLoopStops } from "./end-loop";
import {
  ANSWER_STEP_INSTRUCTIONS,
  FINAL_STEP_INSTRUCTIONS,
  TURN_STILL_OPEN_INSTRUCTIONS,
} from "./helpers";
import type { StreamLoopState } from "./state";
import {
  type MessageNormalizationPhase,
  sanitizeStepMessages,
} from "./step-message-normalization";
import { cancelLimitAnswer, limitAnswerInstructions } from "./turn-end";

export { sanitizeStepMessages } from "./step-message-normalization";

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
  const progressNote =
    stepNumber > 0 ? state.p.ctx.pendingSearchProgressNote : null;
  if (progressNote !== null) {
    state.p.ctx.pendingSearchProgressNote = null;
  }
  const turnStillOpen = stepNumber > 0 && state.p.ctx.turnStillOpenNote;
  state.p.ctx.turnStillOpenNote = false;
  const withFinalStepNote = (messages: ModelMessage[]): ModelMessage[] => [
    ...messages,
    ...(progressNote !== null
      ? [{ role: "system" as const, content: progressNote }]
      : []),
    ...(turnStillOpen && !isFinalStep
      ? [{ role: "system" as const, content: TURN_STILL_OPEN_INSTRUCTIONS }]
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
  const shrunk = shrinkConsumedToolResults(
    noteRepeatedToolResults(rawStepMessages),
  );
  const stepMessages = shrunk.messages;
  const { ctx, timing } = state.p;
  const startMessagePhase = (
    phase: MessageNormalizationPhase,
  ): (() => void) | undefined =>
    timing?.stepPreparationPhase(stepNumber, phase);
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
    const { limitAnswer } = state.p.ctx;
    state.p.logger.info(
      "[prepareStep] Forcing a text-only answer step after tool calls",
      {
        stepNumber,
        threadId: state.p.threadId,
        model: state.p.model,
        limit: limitAnswer,
      },
    );
    return {
      messages: sanitizeStepMessages(
        [
          ...messages,
          {
            role: "system",
            content:
              limitAnswer === null
                ? ANSWER_STEP_INSTRUCTIONS
                : limitAnswerInstructions(limitAnswer),
          },
        ],
        startMessagePhase,
      ),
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
    state.p.ctx.searchProgress.reset();
    state.truncatedToolCalls.resetTurn();
    state.p.ctx.sdkTurnHasAnswerText = false;
    state.p.ctx.turnHasAnswerText = false;
    state.p.ctx.forcedAnswerStepUsed = false;
    // The new turn has its own limits: the old one's answer step and pause go.
    cancelLimitAnswer(state.p.ctx);
    state.p.ctx.sdkEndLoop.startUserTurn(stepNumber);
    state.p.ctx.consumerEndLoop.startUserTurn(stepNumber);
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
    messages: sanitizeStepMessages(
      withFinalStepNote(updatedMessages),
      startMessagePhase,
    ),
    ...finalStepGuard,
  };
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
  const midStreamThreshold = Math.min(
    state.p.midStreamCompactingThreshold,
    getModelCompactTriggerCap(state.p.modelConfig),
  );

  if (effectiveInputTokens < midStreamThreshold) {
    return stepMessages;
  }

  const { modelConfig, modelCost, creditBalance, tools } = state.p;
  // Without a summary the step runs on the history it has. Only what does not
  // fit the window is left out, oldest first.
  const withoutSummary = (): Promise<ModelMessage[]> =>
    truncateToContextWindow(
      stepMessages,
      modelConfig.contextWindow,
      logger,
      systemPrompt,
      tools,
      modelConfig.id,
      undefined,
      modelConfig,
    );
  if (ctx.skipNextSummary) {
    ctx.skipNextSummary = false;
    return withoutSummary();
  }
  const remaining =
    creditBalance -
    ctx.dbWriter.totalCreditsDeducted -
    accruedModelCreditsForTask(state);
  if (!canFundCompaction(modelConfig, modelCost, remaining)) {
    return withoutSummary();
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
    hardCapTokens: getMustFitTokens(modelConfig.contextWindow),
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
    return compactResult.messages;
  }
  // Nothing to summarize, or the summary failed: the turn goes on.
  return withoutSummary();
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
      | "sequenceId"
      | "queueInjectedInStream"
    > & {
      dbWriter: Pick<DbWriterState, "runMessages"> & {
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
  // frontier: the tip, updated on every DB write.
  const dequeueParentId = ctx.currentParentId ?? ctx.lastParentId ?? null;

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
  // The consumer finished the previous step before this preparation
  // (consumed-steps.ts): nothing overwrites the tip before the next step.
  noteRunMessageWrite(ctx.dbWriter, queuedEntry.id, {
    kind: "queued-user",
    parentId: dequeueParentId,
    landed: true,
  });
  advanceChainTip(ctx, queuedEntry.id);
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
              content: withChatFilesNote(
                refreshed.trailingSystemMessage,
                state.p.toolExecutionContext,
              ),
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
