/** Prepares the next request of a running turn. */

import "server-only";

import type { ModelMessage } from "ai";

import { withChatFilesNote } from "../../../chat/storage/chat-media-names";
import { settledBudgetCredits } from "../../../usage-meter/budget";
import { canFundCompaction } from "../billing/output-cost-cap";
import { accruedModelCreditsForTask } from "../billing/route-charges";
import { MID_STREAM_SUMMARY_PREFIX } from "../compacting/mid-stream-partition";
import { shrinkConsumedToolResults } from "../context/old-tool-result-shrink";
import { noteRepeatedToolResults } from "../context/repeated-tool-result";
import { estimateRequestInputTokens } from "../context/request-input";
import { truncateToContextWindow } from "../context/token-budget";
import { injectPendingWakeUpResults } from "../revival/revival";
import {
  getModelCompactTriggerCap,
  getMustFitTokens,
} from "../run-state/constants";
import { QueueRegistry } from "../run-state/stream";
import {
  ANSWER_STEP_INSTRUCTIONS,
  FINAL_STEP_INSTRUCTIONS,
  TURN_STILL_OPEN_INSTRUCTIONS,
} from "./helpers";
import { injectQueuedMessage } from "./inject-queued-message";
import type { StreamLoopState } from "./state";
import {
  type MessageNormalizationPhase,
  sanitizeStepMessages,
} from "./step-message-normalization";
import { cancelLimitAnswer, limitAnswerInstructions } from "./turn-end";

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
  const answerStep = async (
    messages: ModelMessage[],
  ): Promise<{ messages: ModelMessage[]; toolChoice: "none" }> => {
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
      messages: await sanitizeStepMessages(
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
    state.p.toolExecutionContext.memoryDisabled,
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
    state.spendSeat?.restart();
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
    messages: await sanitizeStepMessages(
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
