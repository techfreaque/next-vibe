/**
 * A turn that stopped without a word or a call goes on once more. It keeps its
 * tools unless a limit leaves room for the answer only.
 */

import "server-only";

import type { ModelMessage, StepResult, ToolSet } from "ai";

import { ApiProvider } from "../../../models/models";
import { RESPONSE_SHAPE_METADATA_KEY } from "../../providers/wire/streaming-tool-call-processor";
import { surfaceMissingToolCall } from "../../providers/wire/tool-call-delta-buffer";
import type { ActiveLoopPhase } from "../run-state/active-loops";
import {
  type chatSamplingParams,
  EMPTY_ANSWER_INSTRUCTIONS,
  EMPTY_STEP_INSTRUCTIONS,
  endLoopNeedsAnswerStep,
  needsAnswerRetry,
} from "./helpers";
import type { ModelRun, ModelRuns, ToolSteps } from "./model-run";
import type { StreamLoopParams, StreamLoopState } from "./state";
import type { SentPrompt } from "./state";
import type { StepBudget } from "./step-budget";
import type { StreamParts } from "./stream-parts";
import type { TurnRoute } from "./turn-route";
import type { TurnStop } from "./turn-stop";

type PumpResult = Awaited<ReturnType<StreamParts["pump"]>>;

/** Null when the turn has its answer, or cannot pay for another step. */
export async function retryEmptyAnswer({
  loop: { p },
  route,
  budget,
  turnStop,
  modelRuns,
  parts,
  sent,
  primaryRun,
  primaryPump,
  languageModel,
  mediaOptions,
  samplingParams,
  toolSteps,
  setPhase,
}: {
  loop: StreamLoopState;
  route: TurnRoute;
  budget: StepBudget;
  turnStop: TurnStop;
  modelRuns: ModelRuns;
  parts: StreamParts;
  sent: SentPrompt;
  primaryRun: ModelRun;
  primaryPump: PumpResult;
  languageModel: ReturnType<StreamLoopParams["provider"]["chat"]>;
  mediaOptions: ReturnType<ModelRuns["mediaOptions"]>;
  samplingParams: ReturnType<typeof chatSamplingParams>;
  /** Null when the turn has no tools. */
  toolSteps:
    | ((
        maxOutputTokens: number | undefined,
        earlier: readonly StepResult<ToolSet>[],
      ) => ToolSteps)
    | null;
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
  const earlierSteps = await primaryRun.result.steps;
  const withNote = (content: string): ModelMessage[] => [
    ...sent.messages,
    { role: "system", content },
  ];
  // The loop's own text-only step stays one when it is asked again.
  const mayCallTools =
    toolSteps !== null &&
    !ctx.forcedAnswerStepUsed &&
    turnStop.allowsToolStep(earlierSteps);
  let recoveryMessages = withNote(
    mayCallTools ? EMPTY_STEP_INSTRUCTIONS : EMPTY_ANSWER_INSTRUCTIONS,
  );
  const emptyRoute = p.modelConfig;
  const recoveryRoute = await route.recoveryRoute(recoveryMessages, {
    estimateInput: () => budget.estimateInput(recoveryMessages, sent.system),
    remainingCredits: () => budget.remainingCredits(),
  });
  const recoveryBudget = await budget.prepareAnswerStep(
    recoveryMessages,
    earlierSteps,
    recoveryRoute,
    { messages: sent.messages, system: sent.system },
  );
  if (recoveryBudget === null) {
    return null;
  }

  const tools =
    mayCallTools && !recoveryBudget.answerOnly
      ? toolSteps(recoveryBudget.maxOutputTokens, earlierSteps)
      : null;
  if (mayCallTools && tools === null) {
    recoveryMessages = withNote(EMPTY_ANSWER_INSTRUCTIONS);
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
  ctx.forcedAnswerStepUsed ||= tools === null;
  ctx.emptyStepAfterTools = null;
  ctx.stepPricingStartedAt = Date.now();
  ctx.activeProviderRequestId = null;
  ctx.lastProviderErrorRecorded = false;
  ctx.creditBudgetOutputTokens = recoveryBudget.maxOutputTokens ?? null;
  sent.messages = recoveryMessages;
  ctx.estimatedInputTokens = recoveryBudget.inputTokens;
  logger.info("[AI Stream] Asking once more after a stop without an answer", {
    model: p.model,
    apiProvider: emptyRoute.apiProvider,
    providerModel: emptyRoute.providerModel,
    answerRoute: p.modelConfig.apiProvider,
    threadId: p.threadId,
    reasoningTokens: primaryLastStep.reasoningTokens,
    steps: ctx.tokenStepCount,
    keepsTools: tools !== null,
  });
  const run = modelRuns.start({
    model: tools ? surfaceMissingToolCall(recoveryModel) : recoveryModel,
    messages: recoveryMessages,
    system: sent.system,
    maxOutputTokens: recoveryBudget.maxOutputTokens,
    providerOptions: recoveryOptions,
    samplingParams,
    stepOffset: recoveryStepOffset,
    ...tools,
  });
  const recoveryPump = await parts.pump(
    run.result,
    setPhase,
    recoveryStepOffset,
  );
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
      // Prompt-engineered routes: whether the empty step carried characters
      // that never became text (echo, tool markup) or nothing at all.
      responseShape:
        earlierSteps.at(-1)?.providerMetadata?.[RESPONSE_SHAPE_METADATA_KEY] ??
        null,
      threadId: p.threadId,
      occurrenceEvidence: {
        runId: ctx.streamRunId ?? null,
        apiProvider: emptyRoute.apiProvider,
        providerModel: emptyRoute.providerModel,
        providerRequestId: primaryLastStep.requestId,
        finishReason: primaryLastStep.finishReason,
        reasoningTokens: primaryLastStep.reasoningTokens,
        // Far more tokens than characters: the host billed output it kept.
        outputTokens: primaryLastStep.outputTokens,
        streamedOutputChars: primaryLastStep.streamedOutputChars,
        recovered: true,
        answerApiProvider: answerRoute.apiProvider,
        answerProviderModel: answerRoute.providerModel,
        answerProviderRequestId: ctx.lastStep?.requestId ?? null,
      },
    });
  }
  return { run, ...recoveryPump };
}
