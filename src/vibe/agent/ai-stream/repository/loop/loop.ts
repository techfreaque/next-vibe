/**
 * StreamLoop: the one agent loop. An instance runs one turn, from the first
 * model request to the settled bill, and holds what its steps share
 * (state.ts). Each job has its own file:
 *
 * - admit-turn.ts: may the first request go out
 * - stream-parts.ts: reads the answer stream
 * - turn-stop.ts, turn-end.ts: does the turn go on after a tool step
 * - next-step.ts, prepare-next-step.ts: the next request
 * - retry-empty-answer.ts: one more step when no answer came
 * - abort-turn.ts, finalize.ts: the end of the turn
 */

import "server-only";

import type { LanguageModel, ModelMessage, StepResult, ToolSet } from "ai";
import { NoOutputGeneratedError } from "ai";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";
import { reportRunProgress } from "next-vibe/core/run-liveness";
import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";
import {
  isAgentAccessSuspended,
  watchForAccessRevocation,
} from "next-vibe/identity/auth/account-access";
import { scopedTranslation as authTranslation } from "next-vibe/identity/auth/i18n";

import { PublicCapRepository } from "@/credits/public-cap/repository";

import { DefaultFolderId } from "../../../../core/execution-context";
import { calculateCreditCost } from "../../../models/models";
import { settledBudgetCredits } from "../../../usage-meter/budget";
import { settlesOnWireReceipt } from "../../models";
import { NativeGatewayPump } from "../../providers/native-agent/gateway-pump";
import { type OpenUncensoredCharge } from "../../providers/openuncensored/openuncensored";
import type { RouteFailoverCharge } from "../../providers/routing/route-failover";
import { withSdkImageFileParts } from "../../providers/wire/sdk-image-parts";
import { surfaceMissingToolCall } from "../../providers/wire/tool-call-delta-buffer";
import { billCompletedSteps } from "../billing/early-end-charge";
import {
  ProviderRunMeter,
  type RunMeter,
  turnRequestType,
} from "../billing/run-meter";
import { TurnSpend, type TurnSpendSeat } from "../billing/turn-spend";
import { toolResultCharLimit } from "../context/tool-result-bound";
import { settleInterruptedToolMessages } from "../messages/db-writer/tools";
import {
  type ActiveLoopPhase,
  formatPendingToolLabel,
  trackActiveLoop,
} from "../run-state/active-loops";
import { AbortReason, StreamAbortError } from "../run-state/constants";
import { FallbackToolOutputs } from "../tools/fallback-tool-outputs";
import { extractMediaPrompt } from "../tools/media-parts";
import { StepToolCalls } from "../tools/step-tool-calls";
import { ToolInputPreviews } from "../tools/tool-input-previews";
import { TruncatedToolCalls } from "../tools/truncated-tool-calls";
import { abortReasonAsError, runAbortHandler } from "./abort-turn";
import { admitTurn } from "./admit-turn";
import { reportMissingFileLinks } from "./answer-file-links";
import { advanceChainTip } from "./chain-tip";
import { finalizeAssistant } from "./close-answer";
import { ConsumedSteps } from "./consumed-steps";
import { complete } from "./finalize";
import { chatSamplingParams } from "./helpers";
import {
  type FinishedModelCall,
  ModelRuns,
  type PreparedStep,
  type ToolSteps,
} from "./model-run";
import { NextStep } from "./next-step";
import { ReplacedAttempts } from "./replaced-attempts";
import { retryEmptyAnswer } from "./retry-empty-answer";
import type {
  AssistantPrepResult,
  ServedRouteSwitch,
  StreamLoopParams,
  StreamLoopState,
} from "./state";
import type { SentPrompt } from "./state";
import { StepBudget } from "./step-budget";
import { StreamParts } from "./stream-parts";
import { AnswerText } from "./text-parts";
import { TurnRoute } from "./turn-route";
import { TurnStop } from "./turn-stop";

export class StreamLoop implements StreamLoopState {
  constructor(readonly p: StreamLoopParams) {
    p.ctx.shownPrice = p.toolExecutionContext.ownerUsageRun
      ? undefined
      : p.shownPrice;
    this.route = new TurnRoute(p);
    this.meter = p.createMeter?.(this) ?? new ProviderRunMeter(this);
    this.budget = new StepBudget(this, this.route, this.meter);
    this.modelRuns = new ModelRuns(
      this,
      this.route,
      this.meter,
      this.replacedAttempts,
    );
    this.text = new AnswerText(this);
    this.toolInputPreviews = new ToolInputPreviews(p);
    this.toolCalls = new StepToolCalls(
      this,
      this.text,
      this.toolInputPreviews,
      this.meter,
    );
    this.parts = new StreamParts(
      this,
      this.text,
      this.toolInputPreviews,
      this.toolCalls,
      this.meter,
      this.consumedSteps,
      this.sent,
    );
    this.turnStop = new TurnStop(this, this.budget);
    this.nextStep = new NextStep(
      this,
      this.route,
      this.meter,
      this.budget,
      this.turnStop,
      this.consumedSteps,
      this.replacedAttempts,
      this.sent,
    );
  }

  private readonly parts: StreamParts;
  private readonly turnStop: TurnStop;
  private readonly nextStep: NextStep;
  private readonly route: TurnRoute;
  private readonly text: AnswerText;
  private readonly budget: StepBudget;
  private readonly modelRuns: ModelRuns;
  readonly meter: RunMeter;
  spendSeat?: TurnSpendSeat;
  private readonly toolInputPreviews: ToolInputPreviews;
  private readonly toolCalls: StepToolCalls;

  noteFinishedModelCall(call: FinishedModelCall): void {
    this.modelRuns.noteFinishedCall(call);
  }

  settleFinishedModelCall(): boolean {
    return this.modelRuns.settleFinishedCall();
  }

  get taskModelAdmission(): StreamLoopState["taskModelAdmission"] {
    return this.budget.taskModelAdmission;
  }

  get wireBillingModel(): LanguageModel | undefined {
    return this.route.wireModel;
  }

  get servedRouteSwitches(): ServedRouteSwitch[] {
    return this.route.switches;
  }

  cutOffStepFailedOver(): boolean {
    return this.route.stepFailedOver();
  }

  takeRouteFailoverCharges(): Promise<RouteFailoverCharge[]> {
    return this.route.takeFailoverCharges();
  }

  takeWireCharge(): Promise<OpenUncensoredCharge | null> {
    return this.meter.charge(turnRequestType(this.p.toolExecutionContext));
  }

  /** Outcomes of discovered tools the loop runs itself (../tools/fallback-tool-outputs.ts). */
  readonly fallbackToolOutputs = new FallbackToolOutputs();

  /** Steps whose rows the consumer has written (./consumed-steps.ts). */
  private readonly consumedSteps = new ConsumedSteps();

  /** Attempts a wrapper replaced mid-step (./replaced-attempts.ts). */
  private readonly replacedAttempts = new ReplacedAttempts();

  /** Tool calls cut off at the output limit (./truncated-tool-calls.ts). */
  readonly truncatedToolCalls = new TruncatedToolCalls();

  /** The most recent model request: sized in the log on a context overflow. */
  private readonly sent: SentPrompt = { messages: [], step: 0, system: "" };

  /**
   * Run the loop to completion: configure streamText, pump every part,
   * handle aborts/errors, finalize tokens + credits, complete the stream.
   *
   * Keep the drain registration until preparation, streaming and settlement
   * have all returned, including refusals and failures before dispatch.
   */
  async run(): Promise<ErrorResponseType | void> {
    const {
      ctx,
      logger,
      streamAbortController,
      freeTierReservationId,
      user,
      locale,
    } = this.p;
    const id = ctx.streamRunId ?? ctx.preGeneratedAssistantMessageId;
    // A helper joins its caller's turn and works under the same credit limit.
    const { toolExecutionContext } = this.p;
    const startedTurn = toolExecutionContext.turnSpend;
    if (startedTurn) {
      this.p.turnCreditLimit = startedTurn.limit;
    }
    toolExecutionContext.turnSpend ??= new TurnSpend(
      this.p.turnCreditLimit ?? 0,
      !toolExecutionContext.cronTaskId &&
        toolExecutionContext.rootFolderId !== DefaultFolderId.BACKGROUND,
    );
    this.spendSeat = toolExecutionContext.turnSpend.join(() =>
      this.budget.ownCreditsUsed(),
    );
    // Paid tools of this turn tell its own holds from other requests'.
    this.p.toolExecutionContext.turnCreditHoldIds = ctx.dbWriter.creditHoldIds;
    // Cortex answers with how much of the files this conversation has read.
    this.p.toolExecutionContext.cortexLedger ??= {
      branchTipId: ctx.lastParentId,
      resultCharLimit: toolResultCharLimit(this.p.modelConfig.contextWindow),
      files: new Map(),
    };
    // The prompt before each step names the check this run works on.
    if (this.p.systemPromptParams) {
      this.p.systemPromptParams.toolExecutionContext.cortexLedger =
        this.p.toolExecutionContext.cortexLedger;
    }
    const toolProgress = new Map<string, { phase: string; at: number }>();
    this.p.toolExecutionContext.reportToolProgress = (
      toolCallId,
      phase,
    ): void => {
      toolProgress.set(toolCallId, { phase, at: performance.now() });
      reportRunProgress();
    };
    return await trackActiveLoop(
      {
        id,
        threadId: this.p.threadId,
        userId: this.p.userId,
        leadId: this.p.user.leadId,
        creditHoldIds: () => ctx.dbWriter.creditHoldIds,
        pendingTools: (now) =>
          Array.from(ctx.pendingToolMessages, ([toolCallId, pending]) => {
            const label = formatPendingToolLabel(
              pending.toolCallData.toolCall.toolName,
              pending.toolCallData.toolCall.args,
            );
            const progress = toolProgress.get(toolCallId);
            return progress
              ? {
                  label,
                  phase: progress.phase,
                  idleMs: Math.round(now - progress.at),
                }
              : { label };
          }),
        abort: (reason) => {
          if (!streamAbortController.signal.aborted) {
            streamAbortController.abort(
              new StreamAbortError(AbortReason.SERVER_SHUTDOWN),
            );
          }
          logger.warn(
            "[AI Stream] Loop aborted by shutdown drain (timed out waiting to finish)",
            {
              reason,
              threadId: this.p.threadId,
              runId: id,
            },
          );
        },
      },
      async (setPhase) => {
        const stopWatching = watchForAccessRevocation(
          () => isAgentAccessSuspended(user),
          () => {
            if (!streamAbortController.signal.aborted) {
              streamAbortController.abort(
                new StreamAbortError(AbortReason.USER_CANCELLED),
              );
            }
          },
          logger,
        );
        try {
          const { t: authT } = authTranslation.scopedT(locale);
          const refusal = (await isAgentAccessSuspended(user))
            ? fail({
                message: authT("errors.invalid_session"),
                errorType: ErrorResponseTypes.UNAUTHORIZED,
              })
            : await this.runPrepared(setPhase);
          if (refusal && freeTierReservationId) {
            // These early refusals come before the first provider call or debit.
            await PublicCapRepository.releaseUnusedReservation(
              freeTierReservationId,
              logger,
            );
          }
          return refusal;
        } catch (error) {
          // The SDK can append a no-output wrapper after a concrete HTTP
          // failure. Keep the provider's status, headers and retry evidence.
          return await Promise.reject(
            NoOutputGeneratedError.isInstance(error) &&
              this.parts.lastProviderHttpError
              ? this.parts.lastProviderHttpError
              : error,
          );
        } finally {
          stopWatching();
          setPhase("settling");
          try {
            if (!ctx.abortHandled && ctx.pendingToolMessages.size > 0) {
              await settleInterruptedToolMessages({
                ctx,
                threadId: this.p.threadId,
                userId: this.p.userId,
                model: this.p.model,
                logger,
                isIncognito: this.p.isIncognito,
                abortReason: abortReasonAsError(
                  this.p.streamAbortController.signal.reason,
                ),
                error: fail({
                  message: this.p.t("errors.toolExecutionFailed"),
                  errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
                }),
              });
            }
            if (
              (this.route.wireModel || this.meter.measured()) &&
              !ctx.tokensBilled
            ) {
              await billCompletedSteps(this);
            }
          } finally {
            await this.meter.finish();
            this.spendSeat?.leave(
              settledBudgetCredits(ctx.dbWriter) - ctx.turnCreditOffset,
            );
            const taskId = this.p.toolExecutionContext.cronTaskId;
            if (taskId) {
              // Settled or not, this turn's accrual stops counting for the
              // task's other running turns (in-flight-model-spend.ts).
              const { TaskGuard } =
                await import("next-vibe/tasks/watchdog/guard");
              TaskGuard.endModelAccrual(taskId, this.p.threadId);
            }
          }
        }
      },
    );
  }

  private async runPrepared(
    setPhase: (phase: ActiveLoopPhase) => void,
  ): Promise<ErrorResponseType | void> {
    // Compaction and attachment bridges can spend credits after setup. Recheck
    // before dispatch so a short wallet never buys just the model's minimum.
    const { ctx, streamAbortController } = this.p;
    // Attachment work may finish by observing the parent stop. Settle that
    // stop before estimating, reserving credits or starting a model attempt.
    if (streamAbortController.signal.aborted) {
      setPhase("terminal");
      await runAbortHandler(
        this,
        abortReasonAsError(streamAbortController.signal.reason),
      );
      ctx.abortHandled = true;
      return;
    }
    const admitted = await admitTurn(
      this,
      this.route,
      this.meter,
      this.budget,
      this.turnStop,
    );
    if (!admitted.success) {
      return admitted;
    }
    const { languageModel, messages, inputTokens } = admitted.data;
    setPhase("streaming");
    await this.runInner(
      languageModel,
      messages,
      this.budget.outputLimit(inputTokens),
      setPhase,
    );
    return this.nextStep.refusal;
  }

  private async runInner(
    languageModel: ReturnType<StreamLoopParams["provider"]["chat"]>,
    messages: ModelMessage[],
    initialMaxOutputTokens: number | undefined,
    setPhase: (phase: ActiveLoopPhase) => void,
  ): Promise<void> {
    const {
      modelConfig,
      streamAbortController,
      systemPrompt,
      tools: loadedTools,
      ctx,
      ttsHandler,
    } = this.p;

    // Revival turns are TEXT-ONLY BY CONTRACT (see prepareStep): tools stay
    // loaded (a queued user message may arrive mid-revival and turn the stream
    // into a real turn), but the ack steps run with toolChoice:"none".
    const tools = loadedTools && this.modelRuns.boundTools(loadedTools);

    this.p.ctx.mediaPrompt = extractMediaPrompt(this);
    this.p.ctx.mediaCreditCost = calculateCreditCost(modelConfig, 0, 0, 0, 0);

    const mediaOptions = this.modelRuns.mediaOptions();
    const providerOptions = this.modelRuns.withReasoning(
      mediaOptions,
      modelConfig,
      initialMaxOutputTokens,
    );

    // Record the time the request is sent to the model - used for true TTFT calculation
    ctx.requestStartTime = Date.now();
    ctx.stepPricingStartedAt = ctx.requestStartTime;
    ctx.activeProviderRequestId = null;
    ctx.lastProviderErrorRecorded = false;

    // The vendor's published sampling; none for models that reject temperature.
    const temperatureParam = chatSamplingParams(modelConfig.features);

    this.sent.messages = messages;
    this.sent.system = systemPrompt;
    // Granted at admission: the first step is the turn's answer.
    const firstStep: PreparedStep | null = ctx.forceAnswerNextStep
      ? { toolChoice: "none" }
      : null;
    if (firstStep) {
      ctx.forceAnswerNextStep = false;
      ctx.forcedAnswerStepUsed = true;
    }
    ctx.creditBudgetOutputTokens = initialMaxOutputTokens ?? null;
    const { nativeSession, tools: nativeTools, activeToolNames } = this.p;
    if (nativeSession && nativeTools) {
      const offeredTools = Object.fromEntries(
        Object.entries(nativeTools)
          // The dispatcher checks the requested inner tool against the same
          // user's whitelist and confirmation settings.
          .filter(
            ([name]) =>
              name === EXECUTE_TOOL_ALIAS ||
              !activeToolNames ||
              activeToolNames.has(name),
          )
          .map(([name, tool]) => [name, this.meter.wrapTool(tool)]),
      );
      nativeSession.gateway = new NativeGatewayPump(
        offeredTools,
        messages,
        ctx.sequenceId,
        this.p.t,
      );
    }
    if (settlesOnWireReceipt(modelConfig)) {
      this.route.wireModel = languageModel;
    }
    const primaryRun = this.modelRuns.start({
      model: surfaceMissingToolCall(languageModel),
      messages,
      system: systemPrompt,
      maxOutputTokens: initialMaxOutputTokens,
      providerOptions,
      samplingParams: temperatureParam,
      stepOffset: 0,
      ...(tools
        ? this.toolSteps(tools, firstStep, initialMaxOutputTokens, [])
        : {}),
    });

    const primaryPump = await this.parts.pump(primaryRun.result, setPhase, 0);
    if (primaryPump.terminated) {
      return;
    }

    const retry = await retryEmptyAnswer({
      loop: this,
      route: this.route,
      budget: this.budget,
      turnStop: this.turnStop,
      modelRuns: this.modelRuns,
      parts: this.parts,
      sent: this.sent,
      primaryRun,
      primaryPump,
      languageModel,
      mediaOptions,
      samplingParams: temperatureParam,
      toolSteps: tools
        ? (maxOutputTokens, earlier): ToolSteps =>
            this.toolSteps(tools, null, maxOutputTokens, earlier)
        : null,
      setPhase,
    });
    if (retry?.terminated) {
      return;
    }
    const finalRun = retry?.run ?? primaryRun;
    const finalSawFinish = retry?.sawFinish ?? primaryPump.sawFinish;

    setPhase("terminal");
    // A dispatch refusal lets the SDK finish so the pump can consume the
    // completed step before abort cleanup and settlement run.
    if (this.budget.dispatchStop && !streamAbortController.signal.aborted) {
      streamAbortController.abort(this.budget.dispatchStop);
    }
    if (
      (!finalSawFinish || this.budget.dispatchStop) &&
      streamAbortController.signal.aborted
    ) {
      if (ttsHandler) {
        ttsHandler.cancel();
      }
      if (!ctx.abortHandled) {
        await runAbortHandler(
          this,
          abortReasonAsError(streamAbortController.signal.reason),
        );
        ctx.abortHandled = true;
      }
      return;
    }

    // A provider can fail to start another step after completing an earlier
    // one. Without a finish part, the end callback describes the earlier step.
    await complete(
      this,
      finalRun.result,
      finalSawFinish ? finalRun.completion : undefined,
    );
  }

  /**
   * The tool loop of one model run. `earlier`: the steps the turn's runs
   * before it took, so that every limit counts the whole turn.
   */
  private toolSteps(
    tools: ToolSet,
    firstStep: PreparedStep | null,
    firstMaxOutputTokens: number | undefined,
    earlier: readonly StepResult<ToolSet>[],
  ): ToolSteps {
    const { ctx, streamAbortController } = this.p;
    let nextStep = firstStep;
    return {
      tools,
      stopWhen: async ({ steps }): Promise<boolean> => {
        const turnSteps = [...earlier, ...steps];
        if (await this.turnStop.afterStep(turnSteps)) {
          return true;
        }
        nextStep = await this.nextStep.prepare(turnSteps);
        if (nextStep === null || streamAbortController.signal.aborted) {
          ctx.sdkStopReason = streamAbortController.signal.aborted
            ? "aborted"
            : ctx.reachedTurnCreditLimit !== null
              ? "turn-credit-limit"
              : "next-step-not-prepared";
          return true;
        }
        return false;
      },
      prepareStep: (): PreparedStep => {
        ctx.stepPricingStartedAt = Date.now();
        ctx.activeProviderRequestId = null;
        ctx.lastProviderErrorRecorded = false;
        ctx.creditBudgetOutputTokens =
          nextStep?.maxOutputTokens ?? firstMaxOutputTokens ?? null;
        return nextStep?.messages
          ? {
              ...nextStep,
              messages: withSdkImageFileParts(nextStep.messages),
            }
          : (nextStep ?? {});
      },
    };
  }

  /** Whether to advance at all is the caller's rule (see the tool results). */
  advanceTip(messageId: string | null): void {
    advanceChainTip(this.p.ctx, messageId);
  }

  /**
   * Ensure an ASSISTANT message exists and finalize any open reasoning block.
   */
  async ensureAssistantMessage(
    initialParentId: string | null,
  ): Promise<AssistantPrepResult> {
    return this.text.ensureMessage(initialParentId);
  }

  /**
   * Finalize ASSISTANT message at stream end.
   *
   * Closes any open reasoning block, emits CONTENT_DONE SSE, flushes + writes
   * final content to DB, and writes token metadata. Pass null for token params
   * when usage is not available (e.g. mid-stream tool-loop step finalization).
   */
  async finalizeAssistant(params: {
    currentAssistantMessageId: string;
    currentAssistantContent: string;
    isInReasoningBlock: boolean;
    finishReason: string | null | undefined;
    totalTokens: number | null | undefined;
    promptTokens: number | null | undefined;
    completionTokens: number | null | undefined;
  }): Promise<void> {
    const answer = await finalizeAssistant(this, {
      ...params,
      promptMessages: this.sent.messages,
    });
    await reportMissingFileLinks({
      answer,
      promptMessages: this.sent.messages,
      threadId: this.p.threadId,
      isIncognito: this.p.isIncognito,
      modelConfig: this.p.modelConfig,
      logger: this.p.logger,
    });
  }
}
