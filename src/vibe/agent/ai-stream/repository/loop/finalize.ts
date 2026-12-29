/**
 * Ends a completed turn: saves the final message, charges it, says why an
 * answer is missing, and cleans up.
 */

import "server-only";

import { type GenerateTextEndEvent, type streamText as aiStreamText } from "ai";
import { hasSomeoneToAsk } from "next-vibe/core/execution-context";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";

import type { ChargeWaiver } from "@/credits/charge-waiver";
import { toLedgerCredits } from "@/credits/precision";
import { formatCreditAmount } from "@/products/credit-money";

import { mergeProviderJobIds } from "../../../media/shared/provider-job-id";
import { ApiProvider } from "../../../models/models";
import { publicFailureReason } from "../../providers/wire/provider-failure-detail";
import { isProviderRequestFailureLogged } from "../../providers/wire/provider-failure-receipt";
import { RESPONSE_SHAPE_METADATA_KEY } from "../../providers/wire/streaming-tool-call-processor";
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
import { failureText } from "../errors/failure-text";
import {
  explicitUpstreamHttpStatus,
  providerErrorTranslationKey,
} from "../errors/provider-error-key";
import { hostContentRefusalMessage } from "../model-choice/route-refusal-failover";
import { StreamErrorType } from "../run-state/constants";
import { clearStreamingState } from "../run-state/stream";
import { endLoopNeedsAnswerStep, missingFinalAnswer } from "./helpers";
import { summarizePromptImages } from "./prompt-size";
import type { StreamLoopState } from "./state";
import {
  formatTurnCredits,
  roundTurnCredits,
  type TurnPause,
  turnPause,
} from "./turn-pause";

// turn-limits.test.ts still imports it from here.
export { accruedModelCreditsForTask } from "../billing/route-charges";

/** Total turn duration (ms) above which a completed turn is logged as slow. */
export const SLOW_TURN_TOTAL_MS = 60_000;
/** Time-to-first-part (ms) above which a completed turn is logged as slow. */
export const SLOW_TURN_TTFT_MS = 20_000;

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
  // Every step was booked when it finished (steps.ts onStepFinish): what the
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
  const completedAt = Date.now();
  const turnTotalDurationMs =
    state.p.ctx.requestStartTime !== null
      ? completedAt - state.p.ctx.requestStartTime
      : null;
  const turnTimeToFirstPartMs =
    state.p.ctx.requestStartTime !== null && state.p.ctx.firstPartTime !== null
      ? state.p.ctx.firstPartTime - state.p.ctx.requestStartTime
      : null;
  const turnTimeToFirstTokenMs =
    state.p.ctx.requestStartTime !== null &&
    state.p.ctx.streamStartTime !== null
      ? state.p.ctx.streamStartTime - state.p.ctx.requestStartTime
      : null;
  const turnStreamingTimeMs =
    state.p.ctx.streamStartTime !== null
      ? completedAt - state.p.ctx.streamStartTime
      : null;
  logger.info("[AI Stream] Turn charge", {
    model,
    apiProvider: modelConfig.apiProvider,
    providerModel: modelConfig.providerModel,
    threadId,
    creditCost: actualCreditCost,
    ...(isEmptyAnswer ? { emptyAnswer: true } : {}),
    ...(turnProducedOutput ? {} : { noOutputDelivered: true }),
    unbilledEmptySteps: wireCharge ? 0 : state.p.ctx.emptyModelSteps,
    providerAttempts: wireCharge?.requestCount,
    ...(failoverCredits > 0
      ? {
          routeFailoverCredits: failoverCredits,
          routeFailoverRequests: routeCharges.length,
        }
      : {}),
    upstreamCostUsd: upstreamCost?.upstreamCostUsd ?? null,
    fallbackCostUsd: upstreamCost?.fallbackCostUsd ?? null,
    upstreamProvider:
      upstreamCost?.upstreamProvider ?? state.p.ctx.upstreamProvider ?? null,
    billingBasis:
      upstreamCost?.billingBasis ??
      (typeof modelConfig.creditCost === "number"
        ? "request_price"
        : "token_price"),
    steps: state.p.ctx.tokenStepCount,
    imageOutputTokens: finalImageOutputTokens,
    totalDurationMs: turnTotalDurationMs,
    timeToFirstPartMs: turnTimeToFirstPartMs,
    timeToFirstTokenMs: turnTimeToFirstTokenMs,
    streamingTimeMs: turnStreamingTimeMs,
  });

  const cachePercentage =
    finalInputTokens > 0
      ? Math.round((finalCachedInputTokens / finalInputTokens) * 100)
      : 0;

  logger.debug("[CACHE DEBUG] Token usage from AI response", {
    cachePercentage: `${cachePercentage}%`,
    cachedInputTokens: finalCachedInputTokens,
    cacheWriteTokens: finalCacheWriteTokens,
    uncachedInputTokens: finalUncachedInputTokens,
    inputTokens: finalInputTokens,
    outputTokens: finalOutputTokens,
    reasoningTokens,
    totalTokens: finalTotalTokens,
    actualCreditCost,
    model,
    threadId,
    rawUsageData: JSON.stringify(usageData),
  });

  const streamWarnings = await (completion
    ? completion.warnings
    : streamResult.warnings);
  state.p.ctx.providerFinishReason = finishReason;

  // Slow but completed turns: info, not a warning (the turn succeeded, and a
  // warning would land in the error log for every long answer). The timing
  // breakdown feeds latency analysis per provider and model.
  const isSlowTurn =
    (turnTotalDurationMs !== null &&
      turnTotalDurationMs >= SLOW_TURN_TOTAL_MS) ||
    (turnTimeToFirstPartMs !== null &&
      turnTimeToFirstPartMs >= SLOW_TURN_TTFT_MS);
  if (isSlowTurn) {
    logger.info("[AI Stream] Slow turn completed", {
      apiProvider: modelConfig.apiProvider,
      upstreamProvider:
        upstreamCost?.upstreamProvider ?? state.p.ctx.upstreamProvider ?? null,
      model,
      providerModel: modelConfig.providerModel,
      totalDurationMs: turnTotalDurationMs,
      timeToFirstPartMs: turnTimeToFirstPartMs,
      timeToFirstTokenMs: turnTimeToFirstTokenMs,
      streamingTimeMs: turnStreamingTimeMs,
      steps: state.p.ctx.tokenStepCount,
      inputTokens: finalInputTokens,
      outputTokens: finalOutputTokens,
      reasoningTokens,
      finishReason: finishReason ?? null,
      threadId,
    });
  }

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
  if (finishReason === "error") {
    // The provider's error part (if any) was already logged where it arrived,
    // classified transient (warn) vs real (error): that row is the one row of
    // this failure. Only a finishReason=error with NO error part is
    // unexplained - that one stays an error. With a part this line is turn
    // detail (info), never a second row for the same event (owner 12-11).
    const rawFinishReason = completion
      ? completion.rawFinishReason
      : await Promise.resolve(streamResult.rawFinishReason).catch(() => null);
    const logFinishError =
      providerErrorText === null
        ? logger.error.bind(logger)
        : logger.info.bind(logger);
    logFinishError("[AI Stream] Provider returned finishReason=error", {
      model,
      threadId,
      providerError: providerErrorText,
      providerNativeFinishReason:
        rawFinishReason && /^[A-Za-z0-9_.-]{1,80}$/.test(rawFinishReason)
          ? rawFinishReason
          : null,
      providerErrorPartReceived: providerErrorText !== null,
      providerFailureKey: providerKey,
      providerStepEvidence,
      apiProvider: modelConfig.apiProvider,
      providerModel: modelConfig.providerModel,
      offeredToolCount: Object.keys(state.p.tools ?? {}).length,
      partialOutputChars: state.p.ctx.currentAssistantContent.length,
      totalTokens: finalTotalTokens,
      warnings: JSON.stringify(streamWarnings ?? []),
      messageCount: messages.length,
      messageRoles: messages.map((m) => m.role).join(","),
      lastMessageRole: messages[messages.length - 1]?.role,
      occurrenceEvidence: {
        runId: state.p.ctx.streamRunId ?? null,
        providerRequestId: terminalRequestId,
        errorKey: providerKey,
        completedAnswerPreserved: preserveAnswer,
      },
    });
  }

  if (finishReason === "error" || finishReason === "content-filter") {
    state.p.ctx.providerFailureFinishReason = finishReason;
  }

  let nativeFilterReason: string | null = null;
  if (finishReason === "content-filter") {
    // ONE row per refusal: it carries the finish reasons, the provider's
    // request id and the empty-stream fields, so the empty-stream branch
    // below and the client bubble (CONTENT_FILTERED) do not report the same
    // event again (prod 2026-11-26: 3 rows per refusal).
    const [filterRawFinishReason, filterStep] = await Promise.all([
      completion
        ? completion.rawFinishReason
        : Promise.resolve(streamResult.rawFinishReason).catch(() => null),
      completion
        ? completion.finalStep
        : Promise.resolve(streamResult.finalStep).catch(() => null),
    ]);
    const filterUsage = filterStep?.usage;
    const filterRequestId = lastStep?.requestId ?? activeProviderRequestId;
    const servingProvider =
      filterStep?.providerMetadata?.[modelConfig.apiProvider]?.provider;
    const emptyStream = !(
      state.p.ctx.currentAssistantMessageId &&
      state.p.ctx.currentAssistantContent
    );
    // The provider refused before writing anything and metered nothing: no
    // step completed, zero tokens, no answer text. The turn bills zero credits
    // and the user gets the localized CONTENT_FILTERED bubble below (counted
    // client side as "[chat] Provider content-filter refusal rendered"), so
    // this is a handled provider outcome, not a fault. Any partial output,
    // metered token or completed step keeps the warning (prod 2026-12-06
    // 16:22, Claude Sonnet via OpenRouter, zero debit for both request ids).
    const unbilledRefusal =
      emptyStream &&
      !state.p.ctx.turnHasAnswerText &&
      state.p.ctx.currentAssistantContent.length === 0 &&
      state.p.ctx.tokenStepCount === 0 &&
      finalInputTokens === 0 &&
      finalOutputTokens === 0 &&
      !lastStep?.metered &&
      !lastStep?.toolCallCount &&
      reasoningTokens === 0;
    nativeFilterReason =
      filterRawFinishReason &&
      /^[A-Za-z0-9_.-]{1,80}$/.test(filterRawFinishReason)
        ? filterRawFinishReason
        : null;
    const logContentFilter = unbilledRefusal
      ? logger.info.bind(logger)
      : preserveAnswer
        ? logger.error.bind(logger)
        : logger.warn.bind(logger);
    logContentFilter(
      unbilledRefusal
        ? OperationalOutcome.UNBILLED_CONTENT_FILTER_REFUSAL
        : "[AI Stream] Provider content filter triggered",
      {
        model,
        threadId,
        apiProvider: modelConfig.apiProvider,
        providerModel: modelConfig.providerModel,
        finishReason,
        providerNativeFinishReason: nativeFilterReason,
        providerRequestIds: state.p.ctx.providerJobIds.join(","),
        providerStepEvidence,
        terminalFilterEvidence: {
          requestId:
            filterRequestId && /^[a-z0-9_.:-]{1,128}$/i.test(filterRequestId)
              ? filterRequestId
              : null,
          ...(lastStep?.outcome.kind === "absorbed"
            ? { customerBillable: false }
            : {}),
          resultPartTypes: filterStep
            ? [...new Set(filterStep.content.map((part) => part.type))]
            : null,
          upstreamProvider:
            typeof servingProvider === "string" &&
            /^[a-z0-9][a-z0-9 /_.-]{0,79}$/i.test(servingProvider)
              ? servingProvider
              : null,
          inputTokens: filterUsage?.inputTokens ?? null,
          outputTokens: filterUsage?.outputTokens ?? null,
          reasoningTokens:
            filterUsage?.outputTokenDetails?.reasoningTokens ?? null,
          rawUsagePresent:
            filterUsage?.raw !== undefined && filterUsage.raw !== null,
        },
        providerError: state.p.ctx.lastProviderErrorText,
        partialOutputChars: state.p.ctx.currentAssistantContent.length,
        emptyStream,
        steps: state.p.ctx.tokenStepCount,
        inputTokens: finalInputTokens,
        outputTokens: finalOutputTokens,
        reasoningTokens,
      },
    );
  }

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
  const budgetMessage =
    state.p.dailyLimitMessage ??
    (balanceAnswer
      ? t("errors.balanceAnsweredEarly")
      : ctx.creditBudgetStopped &&
          stoppedStep !== null &&
          stoppedStep.poolRefusal === undefined &&
          ctx.tokenStepCount > 0
        ? t("errors.balanceStoppedBeforeAnswer", {
            cost: formatCreditAmount(
              stoppedStep.requiredCredits,
              state.p.locale,
            ),
            balance: formatCreditAmount(
              Math.max(0, stoppedStep.remainingCredits),
              state.p.locale,
            ),
          })
        : t(budgetMessageKey));
  const outputLimitedBeforeAnswer = isEmptyAnswer && finishReason === "length";
  const usage = {
    inputTokens: finalInputTokens,
    outputTokens: finalOutputTokens,
    totalTokens: finalTotalTokens,
    cachedInputTokens: finalCachedInputTokens,
    cacheWriteTokens: finalCacheWriteTokens,
  };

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
  // limit ended was no fault, and Gab states a price for a refusal. A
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
    ctx.lastStep?.outcome.kind !== "refusal-receipt" &&
    (await leftNothing(state))
      ? refused
        ? "provider-refusal"
        : "nothing-delivered"
      : undefined;
  let charged = 0;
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
    tokenUsage: wireCharge?.tokenUsage ?? {
      cachedInputTokens:
        servedSplit?.remainder.tokenCachedInput ?? finalCachedInputTokens,
      cacheWriteTokens:
        servedSplit?.remainder.tokenCacheWrite ?? finalCacheWriteTokens,
    },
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
      refusal: {
        ...publicFailureReason(
          state.p.timing?.latestProviderFailure() ??
            (nativeFilterReason ? { type: nativeFilterReason } : undefined),
        ),
        providerRoute: {
          model: modelConfig.id,
          apiProvider: modelConfig.apiProvider,
          providerModel: modelConfig.providerModel,
        },
      },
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

    // The wallet ran out: the tool loop stopped before a step it could not
    // pay. Say so instead of leaving a cut-off (or blank) reply unexplained.
    // Output itself is never capped by the balance (see
    // StreamLoop.stepOutputBudget).
    const budgetCut =
      !providerFailed && !refused && (ctx.creditBudgetStopped || balanceAnswer);
    if (budgetCut) {
      logger.info("[AI Stream] Turn cut short by the remaining balance", {
        // Class: where the budget cut and whether an answer survived. The
        // thread, model, step count and token caps are per occurrence and
        // stay out of the fingerprint (2026-11-27: 26 rows, one per model).
        refusalDetail: {
          threadId,
          model,
          steps: ctx.tokenStepCount,
          maxOutputTokens: ctx.creditBudgetOutputTokens,
          configuredOutputModalities: modelConfig.outputs,
        },
        finishReason: finishReason ?? null,
        loopStopped: ctx.creditBudgetStopped,
        budgetCutStage: balanceAnswer ? "answer-step" : "next-step-input",
        budgetNextInputTokens: ctx.creditBudgetNextStep?.inputTokens ?? null,
        budgetNextRequiredCredits:
          ctx.creditBudgetNextStep?.requiredCredits ?? null,
        budgetNextRemainingCredits:
          ctx.creditBudgetNextStep?.remainingCredits ?? null,
        balanceEvidence: {
          gate: ctx.creditBudgetNextStep?.poolRefusal
            ? "pool-reservation"
            : "turn-budget",
          ...ctx.creditBudgetNextStep?.poolRefusal,
          spendableCreditsAtStart: state.p.creditBalance,
          creditsAlreadyDeducted: ctx.dbWriter.totalCreditsDeducted,
          lastReportedPromptTokens: ctx.lastStepInputTokens,
          completedUpstreamCostSteps: ctx.upstreamCostSteps,
          completedFallbackCostSteps: ctx.upstreamCostMissingSteps,
        },
        isEmptyAnswer,
        errorKey: ErrorResponseTypes.PAYMENT_REQUIRED.errorKey,
        creditCost: walletCreditCost,
      });
      await ctx.dbWriter.emitErrorMessage({
        threadId,
        errorType: StreamErrorType.STREAM_ERROR,
        error: fail({
          message: budgetMessage,
          errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
        }),
        content: budgetMessage,
        parentId: ctx.lastParentId,
        sequenceId: ctx.lastSequenceId,
        user,
      });
    } else if (
      pausedAt === null &&
      !preserveAnswer &&
      ((isEmptyAnswer && !checkpointedToolStep) || providerFailed) &&
      !refused
    ) {
      // The turn created a message but never answered (reasoning-only, or
      // tool calls with no reply): without this the user sees a
      // blank/thinking-only bubble with a charge. content-filter already
      // showed its own message.
      const errorKey = providerFailed
        ? (providerKey ?? "errors.streamError")
        : emptyAnswerKey;
      const errorText = failureText(
        t,
        errorKey,
        ctx.lastProviderErrorText,
        modelConfig.apiProvider,
      );
      const errorMessageId = crypto.randomUUID();
      if (isEmptyAnswer) {
        const [rawFinishReason, toolCalls, finalProviderMetadata] =
          await Promise.all([
            completion
              ? completion.rawFinishReason
              : streamResult.rawFinishReason,
            completion ? completion.toolCalls : streamResult.toolCalls,
            completion
              ? completion.providerMetadata
              : streamResult.providerMetadata,
          ]);
        // After a provider error part the error-part row already names the
        // provider, model and failure (prod 12-11: grok-4.7 "Stream ended
        // before a terminal response event" logged both). One event, one
        // row: the turn-level detail stays as info next to it.
        // A missing final answer after tool results is an error of the
        // serving route: the turn looked complete from the earlier text.
        // The stream wrapper logged this request's failure as an
        // unrecovered error row (prod 2026-12-17 23:03: NanoGPT "empty
        // response after its retries" w7mY, the failover route answered
        // empty too, then this line was ZkKw for the same request).
        const logEmptyAnswer =
          providerErrorText !== null ||
          isProviderRequestFailureLogged(terminalRequestId)
            ? logger.info.bind(logger)
            : finalAnswerMissing
              ? logger.error.bind(logger)
              : logger.warn.bind(logger);
        logEmptyAnswer(
          finalAnswerMissing
            ? "[AI Stream] Final step after tool results returned no answer"
            : "[AI Stream] Turn ended without answer text",
          {
            ...(emptyStepAfterTools !== null && finalAnswerMissing
              ? {
                  emptyFinalStep: {
                    route: `${emptyStepAfterTools.apiProvider}:${emptyStepAfterTools.providerModel}`,
                    stepIndex: emptyStepAfterTools.stepIndex,
                    finishReason: emptyStepAfterTools.finishReason,
                    outputTokens: emptyStepAfterTools.outputTokens,
                    toolCallCount: 0,
                    earlierStepText: true,
                    // Which results the empty step answered: a silent
                    // side-effect call after the answer, or a lookup that
                    // owed it (prod 2026-12-18 08:43 B_xos_dz: GPT-6.1 Terra
                    // on AI/ML API, 4 tokens after two tool calls).
                    answeredToolNames:
                      emptyStepAfterTools.answeredToolNames?.join(",") ?? null,
                  },
                }
              : {}),
            threadId,
            model,
            apiProvider: modelConfig.apiProvider,
            providerModel: modelConfig.providerModel,
            finishReason: finishReason ?? null,
            rawFinishReason: rawFinishReason ?? null,
            offeredToolCount: Object.keys(state.p.tools ?? {}).length,
            sdkReportedToolCallCount: toolCalls.length,
            steps: ctx.tokenStepCount,
            // Requests that brought nothing: 2 when the answer was asked twice.
            emptySteps: ctx.emptyModelSteps,
            outputTokens: usage.outputTokens,
            reasoningTokens,
            creditCost: walletCreditCost,
            providerStepEvidence,
            // Prompt-engineered routes: where the final step's output went
            // (reasoning field, whitespace, unclosed <think>, tool markup).
            responseShape:
              finalProviderMetadata?.[RESPONSE_SHAPE_METADATA_KEY] ?? null,
            streamFailureEvidence: {
              ...toolLoopFailureEvidence,
              errorMessageId,
              presentedErrorKey: errorKey,
              providerFailureKey: providerKey,
              sawProviderErrorPart: providerErrorText !== null,
              assistantContentChars: ctx.currentAssistantContent.length,
            },
            stepLimitReached: ctx.reachedTurnStepLimit,
            forcedAnswerStep: ctx.forcedAnswerStepUsed,
          },
        );
      }
      await ctx.dbWriter.emitErrorMessage({
        threadId,
        messageId: errorMessageId,
        errorType: StreamErrorType.STREAM_ERROR,
        error: fail({
          message: errorText,
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        }),
        content: errorText,
        parentId: ctx.lastParentId,
        sequenceId: ctx.lastSequenceId,
        user,
        causeKey: errorKey,
        refusal: providerFailed
          ? publicFailureReason(state.p.timing?.latestProviderFailure())
          : undefined,
      });
    }
  } else {
    // Provider returned an empty stream - no text was generated.
    // Emit CONTENT_DONE on the pre-generated ID so the frontend closes the pending slot,
    // then show an error bubble so the user knows something went wrong.
    // finishReason "error" means the provider's error part was already logged
    // (with its cause); "content-filter" is the provider refusing the prompt.
    // Neither is a bug of ours - only an unexplained empty stream is an error.
    const explained = finishReason === "error" || refused;
    const emptyKey = providerFailed
      ? (providerKey ?? "errors.streamError")
      : ctx.creditBudgetStopped
        ? budgetMessageKey
        : isEmptyAnswer || walletCreditCost > 0
          ? emptyAnswerKey
          : "errors.noResponse";
    const errorMessageId = crypto.randomUUID();
    const rawFinishReason = completion
      ? completion.rawFinishReason
      : await Promise.resolve(streamResult.rawFinishReason).catch(() => null);
    // providerError carries the error part that preceded the empty stream
    // (if any) so this line is self-explanatory without correlating rows.
    const emptyStreamMeta = {
      threadId,
      model,
      apiProvider: modelConfig.apiProvider,
      providerModel: modelConfig.providerModel,
      providerError: ctx.lastProviderErrorText,
      totalTokens: usage.totalTokens,
      outputTokens: usage.outputTokens,
      reasoningTokens,
      finishReason: finishReason ?? null,
      maxOutputTokens: ctx.creditBudgetOutputTokens,
      configuredOutputModalities: modelConfig.outputs,
      loopStopped: ctx.creditBudgetStopped,
      // Prompt-engineered routes: where output tokens went when no text
      // arrived (reasoning field, whitespace, unclosed <think>, tool markup).
      responseShape: providerMeta?.[RESPONSE_SHAPE_METADATA_KEY] ?? null,
      providerStepEvidence,
      streamFailureEvidence: {
        ...toolLoopFailureEvidence,
        errorMessageId:
          preserveAnswer || pausedAt !== null || checkpointedToolStep || refused
            ? null
            : errorMessageId,
        presentedErrorKey:
          preserveAnswer || pausedAt !== null || checkpointedToolStep || refused
            ? null
            : emptyKey,
        nativeFinishReason:
          rawFinishReason && /^[a-z0-9._-]{1,80}$/i.test(rawFinishReason)
            ? rawFinishReason
            : null,
        providerFailureKey: providerKey,
        writerSawAssistant: ctx.dbWriter.lastAssistantMessageId !== null,
        threadGoneWrites: ctx.dbWriter.threadGoneWrites,
        turnHadAnswerText: ctx.turnHasAnswerText,
        turnHadOutputTokens: usage.outputTokens > 0,
      },
    };
    if (checkpointedToolStep) {
      logger.debug(
        "[AI Stream] Tool step completed at deploy drain boundary",
        emptyStreamMeta,
      );
    } else if (pausedAt !== null) {
      logger.debug(
        "[AI Stream] Paused after tool rounds without assistant text",
        emptyStreamMeta,
      );
    } else if (finishReason === "content-filter") {
      // Already reported once, with these fields, by
      // "[AI Stream] Provider content filter triggered" above.
      logger.debug(
        "[AI Stream] Content-filtered empty stream (reported above)",
        emptyStreamMeta,
      );
    } else if (finishReason === "error" && ctx.lastProviderErrorText !== null) {
      // The provider's error part ended the stream and its row is already
      // logged (with the same provider and request): one provider event,
      // one row. Prod 2026-12-17 12:11: one NanoGPT 503 on Gemini 4 Neon
      // was the receipt, the error part and this warning (Z5ov).
      logger.info(
        "[AI Stream] Empty stream after the provider error part (reported above)",
        emptyStreamMeta,
      );
    } else if (explained) {
      logger.warn(
        "[AI Stream] Provider returned empty stream - no assistant message created",
        emptyStreamMeta,
      );
    } else {
      logger.error(
        "[AI Stream] Provider returned empty stream - no assistant message created",
        emptyStreamMeta,
      );
    }
    ctx.dbWriter.emitContentDoneRaw({
      messageId: ctx.preGeneratedAssistantMessageId,
      content: "",
      totalTokens: null,
      finishReason: finishReason ?? null,
    });
    // A content filter already emitted its specific error above. All other
    // empty streams need a visible explanation, including balance caps.
    if (
      !refused &&
      !preserveAnswer &&
      pausedAt === null &&
      !checkpointedToolStep
    ) {
      const emptyMessage =
        emptyKey === budgetMessageKey
          ? budgetMessage
          : failureText(
              t,
              emptyKey,
              ctx.lastProviderErrorText,
              modelConfig.apiProvider,
            );
      await ctx.dbWriter.emitErrorMessage({
        threadId,
        messageId: errorMessageId,
        errorType: StreamErrorType.STREAM_ERROR,
        error: fail({
          message: emptyMessage,
          errorType:
            emptyKey === "errors.creditBudgetReached" ||
            emptyKey === "errors.insufficientCredits"
              ? ErrorResponseTypes.PAYMENT_REQUIRED
              : providerFailed ||
                  emptyKey === "errors.outputLimitBeforeAnswerBilled" ||
                  emptyKey === "errors.outputLimitBeforeAnswerFree"
                ? ErrorResponseTypes.EXTERNAL_SERVICE_ERROR
                : ErrorResponseTypes.INTERNAL_ERROR,
        }),
        content: emptyMessage,
        parentId: ctx.lastParentId,
        sequenceId: ctx.lastSequenceId,
        user,
        causeKey: emptyKey,
        refusal: providerFailed
          ? publicFailureReason(state.p.timing?.latestProviderFailure())
          : undefined,
      });
    }
  }

  if (pausedAt !== null) {
    let content: TranslatedKeyType;
    let errorType: StreamErrorType;
    switch (pausedAt.kind) {
      case "steps":
        errorType =
          state.p.maxToolCalls === undefined
            ? StreamErrorType.TURN_STEP_LIMIT
            : StreamErrorType.RUN_STEP_LIMIT;
        content = t(
          errorType === StreamErrorType.RUN_STEP_LIMIT
            ? "info.runStepLimit"
            : "info.turnStepLimit",
          { steps: pausedAt.steps.toString() },
        );
        break;
      case "credits":
        content = t("info.turnCreditLimit", {
          used: formatTurnCredits(pausedAt.used),
          limit: pausedAt.limit.toString(),
        });
        errorType = StreamErrorType.TURN_CREDIT_LIMIT;
        break;
      case "output":
        content = t("info.turnOutputLimit");
        errorType = StreamErrorType.TURN_OUTPUT_LIMIT;
        break;
      case "truncated":
        content = t("info.truncatedToolCall", { tool: pausedAt.toolName });
        errorType = StreamErrorType.TURN_TRUNCATED_TOOL_CALL;
        break;
      case "unavailable":
        content = t("info.unavailableNextStep");
        errorType = StreamErrorType.TURN_NEXT_STEP_UNAVAILABLE;
        break;
    }
    await ctx.dbWriter.emitErrorMessage({
      threadId,
      errorType,
      error: fail({
        message: content,
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      }),
      content,
      ...(pausedAt.kind === "steps" ? { turnStepLimit: pausedAt.steps } : {}),
      ...(pausedAt.kind === "credits"
        ? {
            turnCreditLimit: {
              limit: pausedAt.limit,
              used: roundTurnCredits(pausedAt.used),
            },
          }
        : {}),
      parentId:
        pausedAt.kind === "output"
          ? ctx.currentAssistantMessageId
          : ctx.lastParentId,
      sequenceId: ctx.lastSequenceId,
      user,
    });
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
