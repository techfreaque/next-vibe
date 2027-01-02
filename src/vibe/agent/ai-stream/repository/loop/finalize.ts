/**
 * Ends a completed turn: saves the final message, charges it, says why an
 * answer is missing, and cleans up.
 */

import "server-only";

import { type GenerateTextEndEvent, type streamText as aiStreamText } from "ai";
import { hasSomeoneToAsk } from "next-vibe/core/execution-context";
import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";

import type { ChargeWaiver } from "@/credits/charge-waiver";
import { toLedgerCredits } from "@/credits/precision";
import { formatCreditAmount } from "@/products/credit-money";

import type { BudgetCut } from "../../../chat/threads/[threadId]/messages/widget/balance-cut";
import { mergeProviderJobIds } from "../../../media/shared/provider-job-id";
import { ApiProvider } from "../../../models/models";
import { publicFailureReason } from "../../providers/wire/provider-failure-detail";
import { AiRunOutcome } from "../../run/enum";
import { leftNothing } from "../billing/early-end-charge";
import {
  accruedModelCreditsForTask,
  deductRouteFailoverCharges,
  remainderCharge,
  type RouteChargeRow,
  routeFailoverCharges,
  routeFailoverCredits,
  splitServedRoutes,
  withTurnTiming,
} from "../billing/route-charges";
import {
  producedImageFile,
  readCacheUsage,
  readImageOutputTokens,
  TokenAccumulator,
} from "../billing/token-accumulator";
import { settleTurnMeter } from "../billing/turn-meter";
import {
  explicitUpstreamHttpStatus,
  providerErrorTranslationKey,
} from "../errors/provider-error-key";
import { hostContentRefusalMessage } from "../model-choice/route-refusal-failover";
import { StreamErrorType } from "../run-state/constants";
import { clearStreamingState } from "../run-state/stream";
import {
  logContentFilter,
  logFinishError,
  logTurnCharge,
} from "./completed-log";
import type { CompletedTurn } from "./completed-turn";
import { endLoopNeedsAnswerStep, missingFinalAnswer } from "./helpers";
import {
  type AnswerNotice,
  showEmptyStream,
  showMissingAnswer,
} from "./no-answer-notice";
import { showPause } from "./pause-notice";
import { summarizePromptImages } from "./prompt-size";
import type { StreamLoopState } from "./state";
import { type TurnPause, turnPause } from "./turn-pause";

// turn-limits.test.ts still imports it from here.
export { accruedModelCreditsForTask } from "../billing/route-charges";

export async function complete(
  state: StreamLoopState,
  streamResult: ReturnType<typeof aiStreamText>,
  completion?: GenerateTextEndEvent,
): Promise<void> {
  const { modelConfig, messages, model, threadId, logger } = state.p;

  // The fullStream iterator already consumed the response. Reading the SDK's
  // result getters starts another consumeStream() over its buffered parts
  // for every getter, including when all pieces of the result are ready.
  const [usageData, providerMeta, generatedFiles, finishReason] =
    await Promise.all([
      completion ? completion.totalUsage : streamResult.usage,
      completion ? completion.providerMetadata : streamResult.providerMetadata,
      completion ? completion.files : streamResult.files,
      completion ? completion.finishReason : streamResult.finishReason,
    ]);
  const producedMedia =
    generatedFiles.length > 0 ||
    Boolean(state.p.ctx.dbWriter.lastGeneratedMediaUrl);
  // Every step was booked when it finished (record-model-step.ts): what the
  // last one was and which request ended it is read here, never decided again.
  const { lastStep } = state.p.ctx;

  // For reasoning tokens we still read from the SDK's aggregate (output-only, not re-sent).
  const reasoningTokens = usageData.outputTokenDetails?.reasoningTokens ?? 0;

  const { cachedInputTokens, cacheWriteTokens: providerCacheWriteTokens } =
    readCacheUsage(
      usageData,
      providerMeta,
      modelConfig.providerModel.startsWith("anthropic/") ||
        modelConfig.apiProvider === ApiProvider.CLAUDE_CODE ||
        modelConfig.apiProvider === ApiProvider.NATIVE_AGENT,
    );
  // Shown for a turn in which no step was billed. A step the model's next
  // route served reports that route's usage: those tokens are on the failover
  // charge row.
  const sdkTotals = lastStep?.failedOver
    ? {
        inputTokens: 0,
        outputTokens: 0,
        cachedInputTokens: 0,
        imageOutputTokens: 0,
      }
    : {
        inputTokens: usageData.inputTokens ?? 0,
        outputTokens: usageData.outputTokens ?? 0,
        cachedInputTokens,
        imageOutputTokens: readImageOutputTokens(
          usageData,
          producedImageFile(generatedFiles),
        ),
      };
  // Nothing delivered at all (empty stream, reasoning-only, provider error,
  // no tool call, no media): the turn is free. Only the steps that delivered
  // something are in the counters.
  const turnProducedOutput = state.p.ctx.tokenStepCount > 0;
  const {
    inputTokens: finalInputTokens,
    outputTokens: finalOutputTokens,
    cachedInputTokens: finalCachedInputTokens,
    uncachedInputTokens: finalUncachedInputTokens,
    cacheWriteTokens: finalCacheWriteTokens,
    imageOutputTokens: finalImageOutputTokens,
  } = TokenAccumulator.finalize(
    state.p.ctx,
    sdkTotals,
    lastStep?.failedOver ? 0 : providerCacheWriteTokens,
  );
  const finalTotalTokens =
    finalUncachedInputTokens + finalCachedInputTokens + finalOutputTokens;
  const usage = {
    inputTokens: finalInputTokens,
    outputTokens: finalOutputTokens,
    totalTokens: finalTotalTokens,
    cachedInputTokens: finalCachedInputTokens,
    cacheWriteTokens: finalCacheWriteTokens,
  };

  // calculateCreditCost takes the FULL input and subtracts the cached part
  // itself. Passing the already-uncached count subtracted cached twice: cache
  // hits were billed below zero and long cached tool loops went negative
  // (deductAndEmitCredits skips amount <= 0, so the whole turn was free).
  // Actual-cost models bill the summed real per-step cost.
  const wireCharge = (await state.takeWireCharge?.()) ?? null;
  // A refusal failover moved the turn to another route after finished
  // steps: those steps are the earlier route's own rows.
  const servedSplit = wireCharge ? null : splitServedRoutes(state);
  const failoverRequests = await routeFailoverCharges(state, wireCharge);
  const routeCharges: RouteChargeRow[] = [
    ...(servedSplit?.charges ?? []),
    ...failoverRequests,
  ];
  const resolvedCharge =
    wireCharge ??
    (servedSplit
      ? remainderCharge(state, servedSplit)
      : turnProducedOutput
        ? TokenAccumulator.resolveCharge(state.p.ctx, modelConfig, {
            inputTokens: finalUncachedInputTokens + finalCachedInputTokens,
            outputTokens: finalOutputTokens,
            cachedInputTokens: finalCachedInputTokens,
            cacheWriteTokens: finalCacheWriteTokens,
            imageOutputTokens: finalImageOutputTokens,
          })
        : { credits: 0, upstreamCost: undefined });
  const { credits: modelCreditCost, upstreamCost } = resolvedCharge;
  // Step accounting already excludes the failed final request for tool loops.
  // A missing answer still needs an error message, while completed tool steps
  // retain the prices of the routes that served them.
  // The step that answered the last tool results came back empty: the turn
  // never gave its final answer, even when an earlier step wrote text (prod
  // 2026-12-15: GPT-6.1 Terra on AI/ML API, finish stop with 4 output tokens
  // after two tool calls; the user saw only the step-1 text and the turn
  // counted as complete). Same handling as an empty answer. An output limit
  // pauses the turn and a content filter shows its own message instead.
  const emptyStepAfterTools = state.p.ctx.emptyStepAfterTools;
  const finalAnswerMissing = missingFinalAnswer({
    emptyStep: emptyStepAfterTools,
    turnHasAnswerText: state.p.ctx.turnHasAnswerText,
    producedMedia,
    needsAnswer: endLoopNeedsAnswerStep(state.p.toolExecutionContext),
  });
  const isEmptyAnswer =
    (!state.p.ctx.turnHasAnswerText &&
      !producedMedia &&
      endLoopNeedsAnswerStep(state.p.toolExecutionContext)) ||
    finalAnswerMissing;
  const failoverCredits = routeFailoverCredits(routeCharges);
  // The turn's total: its own model charge plus any requests a mid-stream
  // route failover sent to the next route (billed as their own rows).
  const actualCreditCost =
    failoverCredits > 0
      ? toLedgerCredits(modelCreditCost + failoverCredits)
      : modelCreditCost;
  const turnMeter = settleTurnMeter({
    ctx: state.p.ctx,
    modelConfig,
    turnCreditLimit: state.p.turnCreditLimit,
    logger,
    model,
    threadId,
    settlement: "completed-turn",
    chargedModelCredits: actualCreditCost,
    meterFailoverCredits: routeFailoverCredits(failoverRequests),
    meterStepCredits: accruedModelCreditsForTask(state),
    pricedRequests:
      (wireCharge?.requestCount ?? state.p.ctx.tokenStepCount) +
      routeCharges.length,
    chargeRows: 1 + routeCharges.length,
    billingBasis: upstreamCost?.billingBasis ?? null,
    wireReceipt: wireCharge !== null,
    selfMeasured: Boolean(state.meter?.measured()),
  });
  logTurnCharge(
    state,
    { usage, reasoningTokens, finishReason, isEmptyAnswer },
    {
      actualCreditCost,
      failoverCredits,
      routeCharges,
      wireCharge,
      upstreamCost,
      turnProducedOutput,
      finalUncachedInputTokens,
      finalImageOutputTokens,
      usageData,
    },
  );
  const streamWarnings = await (completion
    ? completion.warnings
    : streamResult.warnings);
  state.p.ctx.providerFinishReason = finishReason;

  const providerErrorText = state.p.ctx.lastProviderErrorText;
  const providerFailed = finishReason === "error" || providerErrorText !== null;
  const providerKey =
    state.p.ctx.lastProviderErrorKey ??
    providerErrorTranslationKey(
      providerErrorText,
      explicitUpstreamHttpStatus(providerErrorText),
      state.p.timing?.latestProviderFailure(),
    );
  const refused =
    finishReason === "content-filter" ||
    (providerFailed && providerKey === "errors.contentFiltered");
  const preserveAnswer =
    state.p.ctx.sdkEndLoop.hasCompletedAnswer() && (providerFailed || refused);
  const activeProviderRequestId = state.p.ctx.activeProviderRequestId;
  // Empty steps can be absent from the billed request list. The aggregate
  // response can then refer to the earlier step that produced the tool call.
  const terminalRequestId = emptyStepAfterTools
    ? emptyStepAfterTools.providerRequestId
    : (lastStep?.requestId ?? activeProviderRequestId);
  const providerStepEvidence = {
    requestIds: state.p.ctx.providerJobIds.filter((id) =>
      /^[a-z0-9_.:-]{1,128}$/i.test(id),
    ),
    answerTextStreamed: state.p.ctx.turnHasAnswerText,
    terminalStep: {
      requestId:
        terminalRequestId && /^[a-z0-9_.:-]{1,128}$/i.test(terminalRequestId)
          ? terminalRequestId
          : null,
      answerTextStreamed: state.p.ctx.stepHasAnswerText,
      outputChars: state.p.ctx.currentAssistantContent.length,
    },
    inputTokens: finalInputTokens,
    outputTokens: finalOutputTokens,
    cachedInputTokens: finalCachedInputTokens,
    maxOutputTokens: state.p.ctx.creditBudgetOutputTokens,
    outputBudgetSource: state.p.ctx.outputBudgetSource,
    completedTokenSteps: state.p.ctx.tokenStepCount,
    waitingToolResults: state.p.ctx.pendingToolMessages.size,
    warningCount: streamWarnings?.length ?? 0,
    initialPromptImageCount:
      providerFailed || finishReason === "content-filter"
        ? summarizePromptImages(messages).count
        : undefined,
  };
  const turn: CompletedTurn = {
    finishReason,
    usage,
    reasoningTokens,
    providerMeta,
    providerFailed,
    providerKey,
    refused,
    preserveAnswer,
    providerStepEvidence,
    terminalRequestId,
    streamWarnings,
    isEmptyAnswer,
    finalAnswerMissing,
  };
  if (finishReason === "error") {
    await logFinishError(state, turn, { streamResult, completion });
  }

  if (finishReason === "error" || finishReason === "content-filter") {
    state.p.ctx.providerFailureFinishReason = finishReason;
  }

  const nativeFilterReason =
    finishReason === "content-filter"
      ? await logContentFilter(state, turn, { streamResult, completion })
      : null;

  // ── Stream completion: finalize message, flush TTS, deduct credits, cleanup.
  //
  // SSE event ordering (matches what frontend expects):
  //   CONTENT_DONE → TOKENS_UPDATED → CREDITS_DEDUCTED
  //
  // DB write ordering:
  //   content flush → token metadata → credit deduction
  const { ctx, ttsHandler, user, t } = state.p;
  // A paused turn ends with a neutral notice and the Continue action.
  const hitOutputLimit =
    finishReason === "length" &&
    ctx.turnHasAnswerText &&
    ctx.currentAssistantMessageId !== null &&
    ctx.currentAssistantContent.length > 0 &&
    hasSomeoneToAsk(state.p.toolExecutionContext);
  const pausedAt: TurnPause | null =
    !providerFailed &&
    finishReason !== "content-filter" &&
    !ctx.creditBudgetStopped
      ? (turnPause(ctx, turnMeter.turnCreditsUsed) ??
        (hitOutputLimit ? { kind: "output" } : null))
      : null;
  const checkpointedToolStep =
    ctx.drainHandoffBudget !== undefined &&
    !providerFailed &&
    finishReason === "tool-calls";
  // A last step that only called tools answers when the loop owes nothing.
  ctx.answerOutcome =
    !providerFailed &&
    !finalAnswerMissing &&
    pausedAt === null &&
    !checkpointedToolStep &&
    !ctx.creditBudgetStopped &&
    (ctx.turnHasAnswerText || producedMedia) &&
    (finishReason === "stop" ||
      (finishReason === "tool-calls" &&
        ctx.consumerEndLoop.hasCompletedAnswer()))
      ? AiRunOutcome.ANSWERED
      : AiRunOutcome.NO_FINAL_ANSWER;
  const budgetMessageKey = ctx.creditBudgetStopped
    ? "errors.insufficientCredits"
    : "errors.creditBudgetReached";
  // The loop stopped before a step the balance could not pay, after earlier
  // steps (tool calls) ran: name the cost and what is left. The bare "not
  // enough credits" line hit ~45 users a week after a paid tool step, with no
  // numbers (prod 2026-11-28..12-04). Credits held by another reply keep the
  // generic line: their balance is not the problem.
  const stoppedStep = ctx.creditBudgetNextStep;
  // The turn-end owner gave the last step the balance could pay to the answer
  // (turn-end.ts): the answer is there, the tool work stopped early.
  const balanceAnswer =
    ctx.limitAnswer === "balance" && !ctx.creditBudgetStopped;
  // Credits held by another reply and a shared limit are no cut by the balance.
  const budgetCut: BudgetCut | undefined = state.p.dailyLimit
    ? undefined
    : balanceAnswer
      ? ctx.tokenStepCount > 1
        ? "errors.balanceAnsweredEarly"
        : "errors.balanceAnsweredWithoutTools"
      : ctx.creditBudgetStopped &&
          stoppedStep !== null &&
          stoppedStep.poolRefusal === undefined &&
          ctx.tokenStepCount > 0
        ? "errors.balanceStoppedBeforeAnswer"
        : undefined;
  const budgetMessage =
    state.p.dailyLimit?.message ??
    (budgetCut === "errors.balanceStoppedBeforeAnswer" && stoppedStep
      ? t(budgetCut, {
          cost: formatCreditAmount(stoppedStep.requiredCredits, state.p.locale),
          balance: formatCreditAmount(
            Math.max(0, stoppedStep.remainingCredits),
            state.p.locale,
          ),
        })
      : t(budgetCut ?? budgetMessageKey));
  const outputLimitedBeforeAnswer = isEmptyAnswer && finishReason === "length";
  // Finalize current ASSISTANT message if exists.
  // Emits CONTENT_DONE and does the final DB flush.
  if (ctx.currentAssistantMessageId && ctx.currentAssistantContent) {
    logger.debug("[AI Stream] Calling finalizeAssistantMessage", {
      messageId: ctx.currentAssistantMessageId,
      contentLength: ctx.currentAssistantContent.length,
    });
    await state.finalizeAssistant({
      currentAssistantMessageId: ctx.currentAssistantMessageId,
      currentAssistantContent: ctx.currentAssistantContent,
      isInReasoningBlock: ctx.isInReasoningBlock,
      finishReason: finishReason ?? null,
      totalTokens: usage.totalTokens ?? null,
      promptTokens: usage.inputTokens ?? null,
      completionTokens: usage.outputTokens ?? null,
    });
  } else {
    logger.debug("[AI Stream] Skipping finalization", {
      hasCurrentAssistantMessageId: !!ctx.currentAssistantMessageId,
      hasCurrentAssistantContent: !!ctx.currentAssistantContent,
    });
  }

  // Flush TTS handler to emit any remaining audio
  if (ttsHandler) {
    await ttsHandler.flush();
    logger.debug("[AI Stream] TTS handler flushed");
  }

  // Emit TOKENS_UPDATED after CONTENT_DONE so frontend processes message finalization first
  const messageIdForTokens =
    ctx.lastAssistantMessageId || ctx.currentAssistantMessageId;
  // An upstream tool_calls finish says what the provider produced, but the
  // SDK stop and continuation state explain why no answer step followed.
  const toolLoopFailureEvidence = ctx.toolLoopFailureEvidence();

  // Deduct credits AFTER successful completion (not optimistically).
  // DB write happens before the SSE event so the client never sees
  // a CREDITS_DEDUCTED event for something that wasn't actually deducted.
  const assistantMessageId =
    ctx.turnHasAnswerText || producedMedia ? messageIdForTokens : null;
  state.p.ctx.tokensBilled = true;
  // A paused or handed-over turn goes on; a turn the balance or the output
  // limit ended was no fault. A
  // scheduled run may end without prose ("nothing new today"): it is free only
  // when the provider failed or refused. All others keep their price.
  const endedNormally =
    !providerFailed &&
    (finishReason === "stop" || finishReason === "tool-calls");
  const endedByFault =
    !endedNormally || endLoopNeedsAnswerStep(state.p.toolExecutionContext);
  const waived: ChargeWaiver | undefined =
    endedByFault &&
    !producedMedia &&
    pausedAt === null &&
    !checkpointedToolStep &&
    !ctx.creditBudgetStopped &&
    finishReason !== "length" &&
    (await leftNothing(state))
      ? refused
        ? "provider-refusal"
        : "nothing-delivered"
      : undefined;
  let charged = 0;
  // Whoever goes on after a cut in the debit must find the answer finished.
  await ctx.dbWriter.engine.receiptWrite;
  await ctx.dbWriter.deductAndEmitCredits({
    onSettled: (debit) => {
      charged = debit;
    },
    user,
    waived,
    amount: modelCreditCost,
    feature: model,
    type: "model",
    model,
    assistantMessageId,
    tokenUsage:
      wireCharge?.tokenUsage ??
      (servedSplit
        ? TokenAccumulator.billableTokens(servedSplit.remainder)
        : {
            inputTokens: usage.inputTokens,
            outputTokens: usage.outputTokens,
            cachedInputTokens: finalCachedInputTokens,
            cacheWriteTokens: finalCacheWriteTokens,
          }),
    upstreamCost: withTurnTiming(upstreamCost, state, turnMeter),
    apiProvider: modelConfig.apiProvider,
    turnBudget: {
      startingCredits: state.p.creditBalance,
      trackedModelSteps: wireCharge?.requestCount ?? ctx.tokenStepCount,
      settlement: "completed-turn",
      lastStepOutputTokenLimit: ctx.creditBudgetOutputTokens,
      totalInputTokens: usage.inputTokens,
      totalOutputTokens: usage.outputTokens,
      taskModelAdmission: state.taskModelAdmission,
    },
    settlesTurnHolds: true,
    recordedCharge: ctx.dbWriter.recordedCharge,
    providerJob:
      wireCharge?.providerJob ??
      mergeProviderJobIds(servedSplit?.providerJobIds ?? ctx.providerJobIds),
  });
  const chargedFailover = await deductRouteFailoverCharges(
    state,
    routeCharges,
    assistantMessageId,
    waived,
  );
  const walletCreditCost = toLedgerCredits(charged + chargedFailover);
  if (refused && !preserveAnswer) {
    const refusalText = hostContentRefusalMessage(
      t,
      modelConfig,
      walletCreditCost === 0 &&
        ctx.dbWriter.totalCreditsCharged === 0 &&
        !ctx.dbWriter.billingFailed,
      {
        user,
        rootFolderId: ctx.dbWriter.toolExecutionContext.rootFolderId,
        locale: state.p.locale,
      },
    );
    await ctx.dbWriter.emitErrorMessage({
      threadId,
      errorType: StreamErrorType.CONTENT_FILTERED,
      error: fail({
        message: refusalText,
        errorType: ErrorResponseTypes.CONTENT_REFUSED,
      }),
      content: refusalText,
      parentId: ctx.lastParentId,
      sequenceId: ctx.lastSequenceId,
      user,
      refusal: publicFailureReason(
        state.p.timing?.latestProviderFailure() ??
          (nativeFilterReason ? { type: nativeFilterReason } : undefined),
      ),
    });
  }
  // Explain the charge on turns that ended without an answer.
  const emptyAnswerKey =
    walletCreditCost > 0
      ? outputLimitedBeforeAnswer
        ? "errors.outputLimitBeforeAnswerBilled"
        : wireCharge
          ? "errors.noResponse"
          : "errors.emptyAnswerBilled"
      : outputLimitedBeforeAnswer
        ? "errors.outputLimitBeforeAnswerFree"
        : "errors.emptyAnswerFree";

  const notice: AnswerNotice = {
    pausedAt,
    checkpointedToolStep,
    budgetMessage,
    budgetAllowance: state.p.dailyLimit?.allowance,
    budgetCut,
    budgetMessageKey,
    balanceAnswer,
    emptyAnswerKey,
    walletCreditCost,
    toolLoopFailureEvidence,
  };

  if (messageIdForTokens) {
    // True TTFT: time from request sent to first token received
    const timeToFirstToken =
      ctx.requestStartTime !== null && ctx.streamStartTime !== null
        ? ctx.streamStartTime - ctx.requestStartTime
        : null;
    // Total streaming duration: time from first token to stream end
    const streamingTime =
      ctx.streamStartTime !== null ? Date.now() - ctx.streamStartTime : null;

    // Write token metadata to DB. This is a no-op if finalizeAssistantMessage already wrote
    // it via writeContentAndTokens, but is essential when finalization was skipped (the common
    // case for multi-step streams where content was flushed via throttled writes).
    await ctx.dbWriter.writeTokenMetadataOnly(messageIdForTokens, {
      turnTiming: state.p.timing?.snapshot(),
      turnMeter,
      promptTokens: usage.inputTokens,
      completionTokens: usage.outputTokens,
      finishReason: finishReason ?? null,
      cachedInputTokens: usage.cachedInputTokens,
      cacheWriteTokens: usage.cacheWriteTokens,
      timeToFirstToken,
      streamingTime,
      creditCost: walletCreditCost,
    });

    ctx.dbWriter.emitTokensUpdated({
      messageId: messageIdForTokens,
      turnMeter,
      promptTokens: usage.inputTokens,
      completionTokens: usage.outputTokens,
      totalTokens: usage.totalTokens,
      cachedInputTokens: usage.cachedInputTokens,
      cacheWriteTokens: usage.cacheWriteTokens,
      timeToFirstToken,
      streamingTime,
      finishReason: finishReason ?? null,
      creditCost: walletCreditCost,
    });

    await showMissingAnswer(state, turn, notice, { streamResult, completion });
  } else {
    await showEmptyStream(state, turn, notice, { streamResult, completion });
  }

  if (pausedAt !== null) {
    await showPause(state, pausedAt);
  }

  logger.debug("[AI Stream] Stream completed", {
    totalTokens: usage.totalTokens,
  });

  // Flush ALL pending throttled writes BEFORE signaling idle. Anyone who
  // reads the thread the moment streamingState flips (queued turns, tests,
  // mirrors) must see every message committed — cleanup()'s fire-and-forget
  // flush is too late and left the tip message uncommitted ("parent not
  // committed" on the next turn).
  await ctx.dbWriter.flushAll();
  await state.p.nativeSession?.finalize(ctx.lastParentId, logger);

  // Clear streaming state in DB + registry — owned clear: no-ops if a newer
  // stream (queued turn, revival) has taken over the claim.
  // The run finalizer swaps a checkpointed step's claim for a durable task.
  // Clearing here would leave a window for a different turn to take it.
  if (!checkpointedToolStep) {
    await clearStreamingState(
      threadId,
      logger,
      user,
      state.p.toolExecutionContext.streamRunId,
    );
  }

  // Fire-and-forget: mirror the finished thread to connected peers via the
  // thread-updated remote EVENT (column-gated by syncEligible/incognito, NOT by
  // syncScope — placement is event-driven and independent of the pull-sync
  // domain). The live message events already streamed; this push carries
  // title/placement (origin folder chain) so the peer's mirror lands at
  // REMOTE/<origin>/<path>.
  if (!user.isPublic) {
    const mirrorUserId = user.id;
    void import("../../../chat/threads/sync-provider")
      .then(({ pushThreadSync }) =>
        pushThreadSync(threadId, mirrorUserId, logger),
      )
      .catch(() => {
        // Intentional no-op: mirror push is best-effort (pull-sync converges)
      });
  }

  // No embedding work at finalize. Per-MESSAGE vectors are written AT
  // MESSAGE-WRITE TIME (createUserMessage + emitContentDone). The thread STUB
  // (title/description → cortex_nodes) is a function of the thread's IDENTITY,
  // which only changes on rename — so it is embedded there (rename/repository)
  // and nowhere else. Embedding it on every turn-finalize was pure re-work.

  // Cleanup stream context
  ctx.cleanup();
}
