/** A turn that stopped without a word gets one more step, text only. */

import "server-only";

import type { ModelMessage } from "ai";

import { ApiProvider } from "../../../models/models";
import type { ActiveLoopPhase } from "../run-state/active-loops";
import {
  type chatSamplingParams,
  EMPTY_ANSWER_INSTRUCTIONS,
  endLoopNeedsAnswerStep,
  needsAnswerRetry,
} from "./helpers";
import type { ModelRun, ModelRuns } from "./model-run";
import type { StreamLoopParams, StreamLoopState } from "./state";
import type { SentPrompt } from "./state";
import type { StepBudget } from "./step-budget";
import type { StreamParts } from "./stream-parts";
import type { TurnRoute } from "./turn-route";

type PumpResult = Awaited<ReturnType<StreamParts["pump"]>>;

/** Null when the turn has its answer, or cannot pay for another step. */
export async function retryEmptyAnswer({
  loop: { p },
  route,
  budget,
  modelRuns,
  parts,
  sent,
  primaryRun,
  primaryPump,
  languageModel,
  mediaOptions,
  samplingParams,
  setPhase,
}: {
  loop: StreamLoopState;
  route: TurnRoute;
  budget: StepBudget;
  modelRuns: ModelRuns;
  parts: StreamParts;
  sent: SentPrompt;
  primaryRun: ModelRun;
  primaryPump: PumpResult;
  languageModel: ReturnType<StreamLoopParams["provider"]["chat"]>;
  mediaOptions: ReturnType<ModelRuns["mediaOptions"]>;
  samplingParams: ReturnType<typeof chatSamplingParams>;
  setPhase: (phase: ActiveLoopPhase) => void;
}): Promise<(PumpResult & { run: ModelRun }) | null> {
  const { ctx, logger, streamAbortController } = p;
  const primaryLastStep = ctx.lastStep;
  const owesAnswer =
    primaryPump.sawFinish &&
    !streamAbortController.signal.aborted &&
    !budget.dispatchStop &&
    primaryRun.stepCount > 0 &&
    primaryLastStep !== null &&
    primaryLastStep.finishReason !== null &&
    needsAnswerRetry({
      finishReason: primaryLastStep.finishReason,
      finalStepToolCallCount: primaryLastStep.toolCallCount,
      finalStepFileCount: primaryLastStep.fileCount,
      turnHasAnswerText: ctx.turnHasAnswerText,
      producedMedia:
        primaryLastStep.fileCount > 0 ||
        Boolean(ctx.dbWriter.lastGeneratedMediaUrl),
      emptyStepAfterTools: ctx.emptyStepAfterTools,
      needsAnswer: endLoopNeedsAnswerStep(p.toolExecutionContext),
      forcedAnswerStepSpent:
        ctx.forcedAnswerStepUsed &&
        (primaryLastStep.outcome.kind === "billed" ||
          primaryLastStep.reasoningTokens > 0 ||
          // Its receipts are charged whatever they brought.
          p.modelConfig.apiProvider === ApiProvider.OPENUNCENSORED),
      hasProviderError:
        ctx.lastProviderErrorRecorded || ctx.lastProviderErrorText !== null,
      isNativeSession: Boolean(p.nativeSession),
      pausedOrStopped: Boolean(
        ctx.reachedTurnStepLimit ||
        ctx.reachedTurnCreditLimit ||
        ctx.reachedTruncatedToolCall ||
        ctx.renameRepairsExhausted ||
        ctx.drainHandoffBudget ||
        ctx.sdkStopReason === "end-loop",
      ),
    });
  if (!owesAnswer) {
    return null;
  }
  const recoveryStepOffset = primaryRun.stepCount;
  const recoveryMessages: ModelMessage[] = [
    ...sent.messages,
    { role: "system", content: EMPTY_ANSWER_INSTRUCTIONS },
  ];
  const emptyRoute = p.modelConfig;
  const recoveryRoute = await route.recoveryRoute(recoveryMessages, {
    estimateInput: () => budget.estimateInput(recoveryMessages, sent.system),
    remainingCredits: () => budget.remainingCredits(),
  });
  const recoveryBudget = await budget.prepareAnswerStep(
    recoveryMessages,
    await primaryRun.result.steps,
    recoveryRoute,
    { messages: sent.messages, system: sent.system },
  );
  if (recoveryBudget === null) {
    return null;
  }

  // After the empty step is on its own route's record.
  const recoveryModel = recoveryRoute
    ? route.switchTo(recoveryRoute)
    : languageModel;
  const recoveryOptions = modelRuns.withReasoning(
    mediaOptions,
    p.modelConfig,
    recoveryBudget.maxOutputTokens,
  );
  ctx.forcedAnswerStepUsed = true;
  ctx.emptyStepAfterTools = null;
  ctx.stepPricingStartedAt = Date.now();
  ctx.activeProviderRequestId = null;
  ctx.lastProviderErrorRecorded = false;
  ctx.creditBudgetOutputTokens = recoveryBudget.maxOutputTokens ?? null;
  sent.messages = recoveryMessages;
  ctx.estimatedInputTokens = recoveryBudget.inputTokens;
  logger.info(
    "[AI Stream] Retrying once with a text-only answer step after a stop without an answer",
    {
      model: p.model,
      apiProvider: emptyRoute.apiProvider,
      providerModel: emptyRoute.providerModel,
      answerRoute: p.modelConfig.apiProvider,
      threadId: p.threadId,
      reasoningTokens: primaryLastStep.reasoningTokens,
      steps: ctx.tokenStepCount,
    },
  );
  const run = modelRuns.start({
    model: recoveryModel,
    messages: recoveryMessages,
    system: sent.system,
    maxOutputTokens: recoveryBudget.maxOutputTokens,
    providerOptions: recoveryOptions,
    samplingParams,
    stepOffset: recoveryStepOffset,
  });
  const recoveryPump = await parts.pump(run.result, setPhase);
  if (recoveryPump.terminated) {
    return { run, ...recoveryPump };
  }
  if (run.completion?.text.trim()) {
    // The answer arrived, but the first route failed the request. A turn
    // that stays empty gets its row in finalize.
    const answerRoute = p.modelConfig;
    logger.error("[AI Stream] Route ended the turn without an answer", {
      model: p.model,
      apiProvider: emptyRoute.apiProvider,
      providerModel: emptyRoute.providerModel,
      finishReason: primaryLastStep.finishReason,
      recovered: true,
      answerRoute: {
        apiProvider: answerRoute.apiProvider,
        providerModel: answerRoute.providerModel,
      },
      reasoningTokens: primaryLastStep.reasoningTokens,
      threadId: p.threadId,
      occurrenceEvidence: {
        runId: ctx.streamRunId ?? null,
        apiProvider: emptyRoute.apiProvider,
        providerModel: emptyRoute.providerModel,
        providerRequestId: primaryLastStep.requestId,
        finishReason: primaryLastStep.finishReason,
        reasoningTokens: primaryLastStep.reasoningTokens,
        recovered: true,
        answerApiProvider: answerRoute.apiProvider,
        answerProviderModel: answerRoute.providerModel,
        answerProviderRequestId: ctx.lastStep?.requestId ?? null,
      },
    });
  }
  return { run, ...recoveryPump };
}
