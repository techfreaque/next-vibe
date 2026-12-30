/** What the log says about a completed turn: its charge, a failed end, a refusal. */

import "server-only";

import type { LanguageModelUsage } from "ai";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";

import type { UsageUpstreamCost } from "@/credits/db";

import type { OpenUncensoredCharge } from "../../providers/openuncensored/openuncensored";
import type { RouteChargeRow } from "../billing/route-charges";
import type { CompletedStream, CompletedTurn } from "./completed-turn";
import type { StreamLoopState } from "./state";

/** Total turn duration (ms) above which a completed turn is logged as slow. */
export const SLOW_TURN_TOTAL_MS = 60_000;
/** Time-to-first-part (ms) above which a completed turn is logged as slow. */
export const SLOW_TURN_TTFT_MS = 20_000;

/** One line for what the turn cost and how long it took, one more when it was slow. */
export function logTurnCharge(
  state: StreamLoopState,
  {
    usage,
    reasoningTokens,
    finishReason,
    isEmptyAnswer,
  }: Pick<
    CompletedTurn,
    "finishReason" | "isEmptyAnswer" | "reasoningTokens" | "usage"
  >,
  charge: {
    actualCreditCost: number;
    failoverCredits: number;
    routeCharges: readonly RouteChargeRow[];
    wireCharge: OpenUncensoredCharge | null;
    upstreamCost: UsageUpstreamCost | undefined;
    turnProducedOutput: boolean;
    finalUncachedInputTokens: number;
    finalImageOutputTokens: number;
    usageData: LanguageModelUsage;
  },
): void {
  const { ctx, threadId, logger, model, modelConfig } = state.p;
  const {
    actualCreditCost,
    failoverCredits,
    routeCharges,
    wireCharge,
    upstreamCost,
    turnProducedOutput,
    finalUncachedInputTokens,
    finalImageOutputTokens,
    usageData,
  } = charge;
  const completedAt = Date.now();
  const turnTotalDurationMs =
    ctx.requestStartTime !== null ? completedAt - ctx.requestStartTime : null;
  const turnTimeToFirstPartMs =
    ctx.requestStartTime !== null && ctx.firstPartTime !== null
      ? ctx.firstPartTime - ctx.requestStartTime
      : null;
  const turnTimeToFirstTokenMs =
    ctx.requestStartTime !== null && ctx.streamStartTime !== null
      ? ctx.streamStartTime - ctx.requestStartTime
      : null;
  const turnStreamingTimeMs =
    ctx.streamStartTime !== null ? completedAt - ctx.streamStartTime : null;
  logger.info("[AI Stream] Turn charge", {
    model,
    apiProvider: modelConfig.apiProvider,
    providerModel: modelConfig.providerModel,
    threadId,
    creditCost: actualCreditCost,
    ...(isEmptyAnswer ? { emptyAnswer: true } : {}),
    ...(turnProducedOutput ? {} : { noOutputDelivered: true }),
    unbilledEmptySteps: wireCharge ? 0 : ctx.emptyModelSteps,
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
      upstreamCost?.upstreamProvider ?? ctx.upstreamProvider ?? null,
    billingBasis:
      upstreamCost?.billingBasis ??
      (typeof modelConfig.creditCost === "number"
        ? "request_price"
        : "token_price"),
    steps: ctx.tokenStepCount,
    imageOutputTokens: finalImageOutputTokens,
    totalDurationMs: turnTotalDurationMs,
    timeToFirstPartMs: turnTimeToFirstPartMs,
    timeToFirstTokenMs: turnTimeToFirstTokenMs,
    streamingTimeMs: turnStreamingTimeMs,
  });

  const cachePercentage =
    usage.inputTokens > 0
      ? Math.round((usage.cachedInputTokens / usage.inputTokens) * 100)
      : 0;

  logger.debug("[CACHE DEBUG] Token usage from AI response", {
    cachePercentage: `${cachePercentage}%`,
    cachedInputTokens: usage.cachedInputTokens,
    cacheWriteTokens: usage.cacheWriteTokens,
    uncachedInputTokens: finalUncachedInputTokens,
    inputTokens: usage.inputTokens,
    outputTokens: usage.outputTokens,
    reasoningTokens,
    totalTokens: usage.totalTokens,
    actualCreditCost,
    model,
    threadId,
    rawUsageData: JSON.stringify(usageData),
  });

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
        upstreamCost?.upstreamProvider ?? ctx.upstreamProvider ?? null,
      model,
      providerModel: modelConfig.providerModel,
      totalDurationMs: turnTotalDurationMs,
      timeToFirstPartMs: turnTimeToFirstPartMs,
      timeToFirstTokenMs: turnTimeToFirstTokenMs,
      streamingTimeMs: turnStreamingTimeMs,
      steps: ctx.tokenStepCount,
      inputTokens: usage.inputTokens,
      outputTokens: usage.outputTokens,
      reasoningTokens,
      finishReason: finishReason ?? null,
      threadId,
    });
  }
}

export async function logFinishError(
  state: StreamLoopState,
  turn: CompletedTurn,
  { streamResult, completion }: CompletedStream,
): Promise<void> {
  const { ctx, threadId, logger, model, modelConfig, messages } = state.p;
  const {
    usage,
    providerKey,
    preserveAnswer,
    providerStepEvidence,
    terminalRequestId,
    streamWarnings,
  } = turn;
  // The provider's error part (if any) was already logged where it arrived,
  // classified transient (warn) vs real (error): that row is the one row of
  // this failure. Only a finishReason=error with NO error part is
  // unexplained - that one stays an error. With a part this line is turn
  // detail (info), never a second row for the same event (owner 12-11).
  const rawFinishReason = completion
    ? completion.rawFinishReason
    : await Promise.resolve(streamResult.rawFinishReason).catch(() => null);
  const log =
    ctx.lastProviderErrorText === null
      ? logger.error.bind(logger)
      : logger.info.bind(logger);
  log("[AI Stream] Provider returned finishReason=error", {
    model,
    threadId,
    providerError: ctx.lastProviderErrorText,
    providerNativeFinishReason:
      rawFinishReason && /^[A-Za-z0-9_.-]{1,80}$/.test(rawFinishReason)
        ? rawFinishReason
        : null,
    providerErrorPartReceived: ctx.lastProviderErrorText !== null,
    providerFailureKey: providerKey,
    providerStepEvidence,
    apiProvider: modelConfig.apiProvider,
    providerModel: modelConfig.providerModel,
    offeredToolCount: Object.keys(state.p.tools ?? {}).length,
    partialOutputChars: ctx.currentAssistantContent.length,
    totalTokens: usage.totalTokens,
    warnings: JSON.stringify(streamWarnings ?? []),
    messageCount: messages.length,
    messageRoles: messages.map((m) => m.role).join(","),
    lastMessageRole: messages[messages.length - 1]?.role,
    occurrenceEvidence: {
      runId: ctx.streamRunId ?? null,
      providerRequestId: terminalRequestId,
      errorKey: providerKey,
      completedAnswerPreserved: preserveAnswer,
    },
  });
}

/** Logs the refusal once and gives the provider's own word for it. */
export async function logContentFilter(
  state: StreamLoopState,
  turn: CompletedTurn,
  { streamResult, completion }: CompletedStream,
): Promise<string | null> {
  const { ctx, threadId, logger, model, modelConfig } = state.p;
  const {
    finishReason,
    usage,
    reasoningTokens,
    preserveAnswer,
    providerStepEvidence,
  } = turn;
  const { lastStep } = ctx;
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
  const filterRequestId = lastStep?.requestId ?? ctx.activeProviderRequestId;
  const servingProvider =
    filterStep?.providerMetadata?.[modelConfig.apiProvider]?.provider;
  const emptyStream = !(
    ctx.currentAssistantMessageId && ctx.currentAssistantContent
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
    !ctx.turnHasAnswerText &&
    ctx.currentAssistantContent.length === 0 &&
    ctx.tokenStepCount === 0 &&
    usage.inputTokens === 0 &&
    usage.outputTokens === 0 &&
    !lastStep?.metered &&
    !lastStep?.toolCallCount &&
    reasoningTokens === 0;
  const nativeFilterReason =
    filterRawFinishReason &&
    /^[A-Za-z0-9_.-]{1,80}$/.test(filterRawFinishReason)
      ? filterRawFinishReason
      : null;
  const providerRequestId =
    filterRequestId && /^[a-z0-9_.:-]{1,128}$/i.test(filterRequestId)
      ? filterRequestId
      : null;
  const filterUpstreamProvider =
    typeof servingProvider === "string" &&
    /^[a-z0-9][a-z0-9 /_.-]{0,79}$/i.test(servingProvider)
      ? servingProvider
      : null;
  const customerBillable = lastStep?.outcome.kind === "absorbed" ? false : null;
  const log = unbilledRefusal
    ? logger.info.bind(logger)
    : preserveAnswer
      ? logger.error.bind(logger)
      : logger.warn.bind(logger);
  log(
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
      providerRequestIds: ctx.providerJobIds.join(","),
      providerStepEvidence,
      terminalFilterEvidence: {
        requestId: providerRequestId,
        ...(customerBillable === false ? { customerBillable } : {}),
        resultPartTypes: filterStep
          ? [...new Set(filterStep.content.map((part) => part.type))]
          : null,
        upstreamProvider: filterUpstreamProvider,
        inputTokens: filterUsage?.inputTokens ?? null,
        outputTokens: filterUsage?.outputTokens ?? null,
        reasoningTokens:
          filterUsage?.outputTokenDetails?.reasoningTokens ?? null,
        rawUsagePresent:
          filterUsage?.raw !== undefined && filterUsage.raw !== null,
      },
      occurrenceEvidence: {
        runId: ctx.streamRunId ?? null,
        providerRequestId,
        apiProvider: modelConfig.apiProvider,
        providerModel: modelConfig.providerModel,
        upstreamProvider: filterUpstreamProvider,
        providerNativeFinishReason: nativeFilterReason,
        customerBillable,
        completedAnswerPreserved: preserveAnswer,
        emptyStream,
        inputTokens: usage.inputTokens,
        outputTokens: usage.outputTokens,
        reasoningTokens,
      },
      providerError: ctx.lastProviderErrorText,
      partialOutputChars: ctx.currentAssistantContent.length,
      emptyStream,
      steps: ctx.tokenStepCount,
      inputTokens: usage.inputTokens,
      outputTokens: usage.outputTokens,
      reasoningTokens,
    },
  );
  return nativeFilterReason;
}
