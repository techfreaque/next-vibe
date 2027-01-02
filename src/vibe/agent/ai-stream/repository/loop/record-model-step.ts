/** Records usage and delivery for each finished provider step. */

import "server-only";

import type { JSONValue, ProviderMetadata } from "ai";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";

import { withActiveProviderReceiptId } from "../../../media/shared/provider-job-id";
import { ApiProvider, calculateCreditCost } from "../../../models/models";
import { isJsonRecord } from "../../providers/openrouter/routing";
import {
  producedImageFile,
  readCacheUsage,
  readImageOutputTokens,
  readStepUpstreamCost,
  TokenAccumulator,
  withoutFailoverTokens,
} from "../billing/token-accumulator";
import { splitInlineThink } from "../context/inline-think-splitter";
import {
  emptyStepAfterTools,
  stepLeavesToolResultsToAnswer,
  stepProducedOutput,
} from "./helpers";
import {
  absorbProviderCutStep,
  gabReceiptUsd,
  priceProviderCutStep,
  reportedUncensoredCost,
} from "./provider-cut";
import { recordBilledProviderRequestIds } from "./provider-request-ids";
import type { StreamLoopState } from "./state";
import {
  classifyStep,
  deliveredBy,
  type FinishedCall,
  type FinishedStep,
} from "./step-outcome";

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
  // A standalone rename leaves any prior answer obligation in place.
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

/** A finished model step as the SDK reported it. */
export interface StepReport {
  usage: {
    inputTokens?: number;
    outputTokens?: number;
    cachedInputTokens?: number;
    totalTokens?: number;
    inputTokenDetails?: {
      cacheReadTokens?: number;
      cacheWriteTokens?: number;
    };
    outputTokenDetails?: { reasoningTokens?: number };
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
  providerTextPresent?: boolean;
  toolResultsInPrompt?: boolean;
  /** Tool calls the model made in this step (native or prompt-parsed). */
  toolCallCount: number;
  /** The tools those calls targeted (execute-tool's wrapped target). */
  toolNames?: readonly string[];
  /** Results of all calls, when the SDK has finished them. */
  finishedCalls?: readonly Pick<FinishedCall, "succeeded">[];
  /** The step called tools and every one was the silent rename-thread. */
  onlyRenameCalls: boolean;
  /** The step called tools and every one was read-only housekeeping
   *  (isAnswerHousekeepingCall). */
  onlyHousekeepingCalls: boolean;
}

/**
 * Book one finished model step: what it was (step-outcome.ts), what it cost
 * and who pays. Every step of every turn passes here exactly once.
 */
export function onStepFinish(
  state: StreamLoopState,
  stepResult: StepReport,
): undefined | Promise<void> {
  const { ctx, modelConfig } = state.p;

  const answer = splitInlineThink(stepResult.text).text;
  ctx.sdkTurnHasAnswerText ||= answer.trim().length > 0;
  ctx.sdkLastStepWroteAnswer = answer.trim().length > 0;
  const followedToolResults =
    ctx.sdkLastStepCalledTools ||
    ctx.sdkLastStepHousekeepingAfterAnswer !== null;
  const producedOutput = stepProducedOutput({
    text: stepResult.text,
    toolCallCount: stepResult.toolCallCount,
    fileCount: stepResult.files?.length ?? 0,
  });
  const emptyContinuation =
    (followedToolResults || stepResult.toolResultsInPrompt === true) &&
    (!(stepResult.providerTextPresent ?? stepResult.text.length > 0) ||
      (ctx.sdkLastStepHousekeepingAfterAnswer !== null && !producedOutput)) &&
    stepResult.toolCallCount === 0;
  trackEmptyStepAfterTools(state, stepResult);
  ctx.sdkEndLoop.recordText(
    ctx.sdkLastStepWroteAnswer &&
      (stepResult.finishReason === "stop" ||
        stepResult.finishReason === "tool-calls"),
  );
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
  state.meter?.observeStep({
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

  const upstream = readStepUpstreamCost(
    stepResult.providerMetadata,
    modelConfig.apiProvider,
  );
  const { reportedUsage } = upstream;
  // Only the provider's own count: a stream that ended without a usage frame
  // carries our estimate instead.
  if (
    inputTokens > 0 &&
    ctx.estimatedInputTokens > 0 &&
    !(isJsonRecord(reportedUsage) && reportedUsage.estimatedInput === true)
  ) {
    ctx.measuredPrompt = {
      inputTokens,
      cachedInputTokens,
      estimate: ctx.estimatedInputTokens,
    };
  }
  const reportedCostUsd =
    modelConfig.apiProvider === ApiProvider.GAB_AI
      ? gabReceiptUsd(stepResult.usage.raw)
      : upstream.costUsd;
  const metered =
    inputTokens > 0 || outputTokens > 0 || reportedCostUsd !== null;
  const outcome = classifyStep({
    model: modelConfig,
    finishReason: stepResult.finishReason,
    producedOutput,
    toolStepDelivery: stepResult.finishedCalls?.length
      ? deliveredBy({
          answerText: ctx.sdkLastStepWroteAnswer,
          mediaCount: stepResult.files?.length ?? 0,
          calls: stepResult.finishedCalls,
        })
      : undefined,
    emptyContinuation,
    onlyThreadNaming:
      stepResult.onlyRenameCalls &&
      !ctx.sdkLastStepWroteAnswer &&
      !stepResult.files?.length,
    continuesPaidTurn: followedToolResults && ctx.tokenStepCount > 0,
    metered,
    reportedCostUsd,
    failedOver: upstream.nanoGptRouteFailover !== undefined,
    native: Boolean(state.meter?.measured()),
  });
  const finished: FinishedStep = {
    outcome,
    startedAt: ctx.stepPricingStartedAt,
    requestId: null,
    finishReason: stepResult.finishReason ?? null,
    toolCallCount: stepResult.toolCallCount,
    fileCount: stepResult.files?.length ?? 0,
    reasoningTokens: stepResult.usage.outputTokenDetails?.reasoningTokens ?? 0,
    outputTokens,
    streamedOutputChars: ctx.stepStreamedOutputChars,
    metered,
    failedOver: upstream.nanoGptRouteFailover !== undefined,
  };
  ctx.lastStep = finished;
  // Billed from its real usage now; only images of a later, cut-off step are
  // left for the abort path's estimate.
  ctx.stepImageCount = 0;

  if (outcome.kind === "waived") {
    ctx.emptyModelSteps += 1;
    const providerRequestId =
      recordBilledProviderRequestIds(
        state.p.provider,
        withActiveProviderReceiptId(
          stepResult.response,
          stepResult.providerMetadata,
          modelConfig.apiProvider,
        ),
        undefined,
      ) ?? ctx.activeProviderRequestId;
    finished.requestId = providerRequestId ?? null;
    if (
      finished.failedOver ||
      modelConfig.apiProvider === ApiProvider.OPENUNCENSORED
    ) {
      // The wire settlement owns this request and already has its cost.
      ctx.unchargedRequests.push({
        reason: outcome.reason,
        requestId: providerRequestId ?? null,
        startedAt: ctx.stepPricingStartedAt,
        finishedAt: Date.now(),
      });
      return undefined;
    }
    const { costUsd, costSource } = priceProviderCutStep(modelConfig, {
      cause: "empty-stop",
      inputTokens,
      outputTokens,
      streamedOutputChars: 0,
      promptTokensEstimate: ctx.lastStepInputTokens,
      providerRequestId: finished.requestId,
      startedAt: ctx.stepPricingStartedAt,
      messageId: null,
      reportedCostUsd:
        modelConfig.apiProvider === ApiProvider.UNCENSORED_AI
          ? reportedUncensoredCost(upstream)
          : reportedCostUsd,
    });
    const usageIsReported = costSource === "provider-reported";
    return ctx.dbWriter.deductAndEmitCredits({
      user: state.p.user,
      amount: calculateCreditCost(modelConfig, 0, 0),
      waived: outcome.reason,
      feature: state.p.model,
      type: "model",
      model: state.p.model,
      apiProvider: modelConfig.apiProvider,
      providerJob: providerRequestId
        ? { providerJobId: providerRequestId }
        : undefined,
      upstreamCost: {
        upstreamCostUsd: usageIsReported ? costUsd : 0,
        fallbackCostUsd: usageIsReported ? 0 : costUsd,
        upstreamProvider: upstream.provider,
        billingBasis: usageIsReported ? "upstream_cost" : "token_price",
      },
    });
  }

  if (outcome.kind === "absorbed") {
    const { cause } = outcome;
    const threadNaming = cause === "thread-naming";
    const wireWaiver = threadNaming
      ? cause
      : emptyContinuation
        ? "empty-after-tools"
        : null;
    const cutRequestId = recordBilledProviderRequestIds(
      state.p.provider,
      withActiveProviderReceiptId(
        stepResult.response,
        stepResult.providerMetadata,
        modelConfig.apiProvider,
      ),
      undefined,
    );
    const requestId = cutRequestId ?? ctx.activeProviderRequestId;
    finished.requestId = requestId;
    if (ctx.emptyStepAfterTools && requestId) {
      ctx.emptyStepAfterTools.providerRequestId = requestId;
    }
    if (wireWaiver) {
      ctx.unchargedRequests.push({
        reason: wireWaiver,
        requestId,
        startedAt: ctx.stepPricingStartedAt,
        finishedAt: Date.now(),
      });
    }
    if (cause === "empty-stop" || emptyContinuation) {
      ctx.emptyModelSteps += 1;
    }
    if (
      finished.failedOver ||
      (wireWaiver && modelConfig.apiProvider === ApiProvider.OPENUNCENSORED)
    ) {
      // These requests are priced once using their wire receipts: a step the
      // next route served has its own failover charge row.
      return undefined;
    }
    absorbProviderCutStep(
      modelConfig,
      {
        cause,
        finishReason: stepResult.finishReason,
        inputTokens,
        outputTokens,
        outputCountKnown:
          wireWaiver !== null && stepResult.usage.outputTokens !== undefined,
        reportedCostUsd:
          modelConfig.apiProvider === ApiProvider.UNCENSORED_AI
            ? reportedUncensoredCost(upstream)
            : reportedCostUsd,
        reportedCostProvider: upstream.metadataProvider,
        ...(cause === "content-filter" || wireWaiver
          ? { cachedInputTokens, cacheWriteTokens, hourWriteTokens }
          : {}),
        streamedOutputChars: Math.max(
          ctx.stepStreamedOutputChars,
          stepResult.text.length,
        ),
        promptTokensEstimate: ctx.lastStepInputTokens,
        providerRequestId: requestId,
        afterAttemptRecorded:
          threadNaming && "generationAttempts" in state.p.provider
            ? state.p.provider.generationAttempts.flush()
            : undefined,
        startedAt: ctx.stepPricingStartedAt,
        threadId: state.p.threadId,
        messageId: ctx.currentAssistantMessageId ?? ctx.lastAssistantMessageId,
      },
      state.p.logger,
    );
    return undefined;
  }

  // Keep empty responses out of the visible-turn token counters.
  // OpenUncensored settles the underlying HTTP attempts regardless of output.
  const stepProviderJobId = recordBilledProviderRequestIds(
    state.p.provider,
    withActiveProviderReceiptId(
      stepResult.response,
      stepResult.providerMetadata,
    ),
    outcome.kind === "billed" && !finished.failedOver
      ? ctx.providerJobIds
      : undefined,
  );
  finished.requestId = stepProviderJobId ?? null;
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
  if (outcome.kind === "empty") {
    ctx.emptyModelSteps += 1;
    const settledOnWire =
      modelConfig.apiProvider === ApiProvider.OPENUNCENSORED;
    if (settledOnWire && upstream.costUsd !== null) {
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
      settledOnWire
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
    return undefined;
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

  if (
    inputTokens <= 0 &&
    outputTokens <= 0 &&
    typeof modelConfig.creditCost !== "number"
  ) {
    return undefined;
  }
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
  // Emit real per-step token counts for the assistant message that just
  // completed. This corrects any estimated tokens emitted during streaming
  // and gives the UI a live token count after each tool-loop step rather
  // than only at the very end. SSE-only, no DB write - the final
  // completion writes the cumulative total to DB.
  const stepAssistantMessageId =
    ctx.currentAssistantMessageId ?? ctx.lastAssistantMessageId;
  if (stepAssistantMessageId) {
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
  return ctx.dbWriter.engine.noteStepReceipt(ctx.sdkStepCount - 1, {
    credits: stepCreditCost,
    calledTools: stepResult.toolCallCount > 0,
    apiProvider: modelConfig.apiProvider,
  });
}
