/** Builds the next request of the tool loop, if the turn can pay for it. */

import "server-only";

import type { StepResult, ToolSet } from "ai";
import type { ErrorResponseType } from "next-vibe/core/route/response.schema";

import { chatMediaNames } from "../../../chat/storage/chat-media-names";
import { getOpenUncensoredBudgetModel } from "../../providers/openuncensored/openuncensored";
import type { RunMeter } from "../billing/run-meter";
import { nameStepMedia } from "../context/step-media-names";
import type { ConsumedSteps } from "./consumed-steps";
import { cachedSystemInstructions, type PreparedStep } from "./model-run";
import { prepareStep } from "./prepare-next-step";
import type { ReplacedAttempts } from "./replaced-attempts";
import type { StreamLoopParams, StreamLoopState } from "./state";
import type { SentPrompt } from "./state";
import type { StepBudget } from "./step-budget";
import { beforeNextStep } from "./turn-end";
import type { TurnRoute } from "./turn-route";
import type { TurnStop } from "./turn-stop";
import { answerUnansweredToolCalls } from "./unanswered-tool-calls";

export class NextStep {
  private readonly p: StreamLoopParams;

  constructor(
    private readonly loop: StreamLoopState,
    private readonly route: TurnRoute,
    private readonly meter: RunMeter,
    private readonly budget: StepBudget,
    private readonly turnStop: TurnStop,
    private readonly consumedSteps: ConsumedSteps,
    private readonly replacedAttempts: ReplacedAttempts,
    private readonly sent: SentPrompt,
  ) {
    this.p = loop.p;
  }

  /** Why the last step was not sent, when the turn ends with an error. */
  refusal: ErrorResponseType | undefined;

  /**
   * The SDK invokes stopWhen after recording the step and before requesting
   * the next one. Prepare here so a late budget refusal can finish normally.
   */
  async prepare(
    steps: Array<StepResult<ToolSet>>,
  ): Promise<PreparedStep | null> {
    const lastStep = steps.at(-1);
    if (!lastStep) {
      return null;
    }
    // Preparation can itself dispatch a paid compaction request.
    if (!(await this.budget.mayDispatch(false))) {
      return null;
    }
    const stepNumber = steps.length;
    // Preparation writes at the chain tip (summary, wakeUp result, queued
    // message): the finished step's rows must be there first.
    const stepWritten = await this.consumedSteps.written(
      stepNumber,
      this.p.streamAbortController.signal,
    );
    if (!stepWritten) {
      return null;
    }
    // The SDK uses the previous request plus the tool results after toModelOutput.
    const priorPromptEstimate = await this.budget.estimateInput(
      [...this.sent.messages],
      this.sent.system,
    );
    // A discovered tool the loop ran itself answers with its real outcome,
    // not the SDK's "unavailable tool" error.
    const nextMessages = [
      ...this.sent.messages,
      ...(await nameStepMedia(
        this.loop.truncatedToolCalls.apply(
          this.loop.fallbackToolOutputs.apply(
            this.replacedAttempts.apply(lastStep.response.messages),
          ),
        ),
        chatMediaNames(this.p.toolExecutionContext),
      )),
    ];
    const budgetModel = this.route.wireModel
      ? await getOpenUncensoredBudgetModel(
          this.route.wireModel,
          this.p.modelConfig,
          this.p.streamAbortController.signal,
        )
      : this.p.modelConfig;
    const project = this.p.systemPromptParams?.projectPromptRefresh;
    const beforePrep = await this.budget.checkNextStep(
      nextMessages,
      // Project changes may remove the previous instructions or excerpts.
      // Charge for the current authorized fragment at final admission below.
      project?.withoutProject ?? this.sent.system,
      priorPromptEstimate,
      steps,
      budgetModel,
    );
    if (!beforePrep.payable) {
      return null;
    }
    // A step starts only when the room left covers it, and a tool step only
    // when the answer after it still fits (turn-end.ts).
    const budgetDecision = beforeNextStep(
      this.budget.nextStepFacts(
        steps,
        beforePrep.inputTokens,
        Math.max(priorPromptEstimate, this.p.ctx.lastStepInputTokens),
        budgetModel,
      ),
    );
    if (budgetDecision?.kind === "stop") {
      this.turnStop.apply(budgetDecision.reason, stepNumber);
      return null;
    }
    if (budgetDecision?.kind === "answer") {
      this.turnStop.grantAnswerStep(budgetDecision.limit, stepNumber);
    }
    const endPrepare = this.p.timing?.stepPreparation(stepNumber, "prepareMs");
    const next = await prepareStep(this.loop, nextMessages, stepNumber).finally(
      () => endPrepare?.(),
    );
    const prepared = answerUnansweredToolCalls(
      this.p,
      next,
      nextMessages,
      stepNumber,
    );
    let messages = prepared.messages ?? nextMessages;
    const { ctx } = this.p;
    const systemPrompt = project
      ? await project.refresh(
          ctx.lastParentId ?? ctx.currentParentId,
          messages,
          ctx.dbWriter.assistantEmbedPromise ?? undefined,
        )
      : this.sent.system;
    let effectiveBudgetModel = budgetModel;
    let { payable, inputTokens, expectedCredits } =
      await this.budget.checkNextStep(
        messages,
        systemPrompt,
        priorPromptEstimate,
        steps,
        effectiveBudgetModel,
      );
    const switchedModel = await this.route.widen(inputTokens, messages, true);
    if (switchedModel) {
      effectiveBudgetModel = await getOpenUncensoredBudgetModel(
        switchedModel,
        this.p.modelConfig,
        this.p.streamAbortController.signal,
      );
      ({ payable, inputTokens, expectedCredits } =
        await this.budget.checkNextStep(
          messages,
          systemPrompt,
          priorPromptEstimate,
          steps,
          effectiveBudgetModel,
        ));
    }
    const contextRefusal = await this.budget.refuseOversized(inputTokens);
    if (contextRefusal) {
      this.refusal = contextRefusal;
      return null;
    }
    if (!payable) {
      return null;
    }
    // Reserve this request before it is sent: other in-flight requests of the
    // pool (parallel turns, sub-agents) must not be able to spend its credits.
    const endHold = this.p.timing?.stepPreparation(stepNumber, "creditHoldMs");
    const held = await this.meter.holds
      .reserve({
        inputTokens,
        budgetModel: effectiveBudgetModel,
        expectedCredits,
        remainingCredits: this.budget.remainingCredits(),
      })
      .finally(() => endHold?.());
    if (held.kind !== "granted") {
      this.refusal = await this.budget.holdRefused(
        held,
        inputTokens,
        stepNumber,
      );
      return null;
    }
    // Preparation may have posted new tool or compaction spend.
    if (
      !(await this.budget.mayDispatch(true, {
        inputTokens,
        model: effectiveBudgetModel,
      }))
    ) {
      return null;
    }
    const maxOutputTokens = this.budget.outputLimit(inputTokens);
    this.sent.step = stepNumber;
    this.sent.messages = messages;
    this.sent.system = systemPrompt;
    ctx.estimatedInputTokens = inputTokens;
    return {
      ...prepared,
      ...(switchedModel ? { model: switchedModel } : {}),
      messages,
      maxOutputTokens,
      ...(project
        ? { instructions: cachedSystemInstructions(systemPrompt) }
        : {}),
    };
  }
}
