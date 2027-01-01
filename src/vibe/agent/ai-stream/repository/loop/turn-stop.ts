/** After each tool step: does the turn go on, answer once more or end. */

import "server-only";

import type { StepResult, ToolSet } from "ai";
import { isDrainRequested } from "next-vibe/platforms/web/drain";

import { DEFAULT_TURN_STEP_LIMIT } from "../../../chat/settings/constants";
import {
  QueueRegistry,
  type ToolExecutionContextImpl,
} from "../run-state/stream";
import { onlyRejectedRenames } from "../tools/rejected-calls";
import { searchProgressNote } from "../tools/search-progress";
import { endLoopVerdict } from "./end-loop";
import { endLoopNeedsAnswerStep } from "./helpers";
import type { StreamLoopParams, StreamLoopState } from "./state";
import type { StepBudget } from "./step-budget";
import { afterToolStep, type TurnLimit, type TurnStopReason } from "./turn-end";

export class TurnStop {
  private readonly p: StreamLoopParams;

  constructor(
    private readonly loop: StreamLoopState,
    private readonly budget: StepBudget,
  ) {
    this.p = loop.p;
  }

  /** True when the turn ends with the step that just finished. */
  async afterStep(steps: Array<StepResult<ToolSet>>): Promise<boolean> {
    const { ctx, logger, streamAbortController } = this.p;
    // The SDK does not wait for the stream consumer. Discovered
    // tools run there (tool-error.ts): wait for their
    // outcome, which can also stop the loop (confirmation, endLoop).
    const fallbackCalls = (steps.at(-1)?.content ?? []).flatMap((part) =>
      part.type === "tool-error" &&
      !Object.hasOwn(this.p.tools ?? {}, part.toolName)
        ? [part.toolCallId]
        : [],
    );
    await this.loop.fallbackToolOutputs.settled(
      fallbackCalls,
      streamAbortController.signal,
    );
    const lastStep = steps.at(-1);
    for (const id of fallbackCalls) {
      if (this.loop.fallbackToolOutputs.rejectedInput(id)) {
        ctx.sdkEndLoop.rejectCall(id);
      } else if (this.loop.fallbackToolOutputs.failed(id)) {
        ctx.sdkEndLoop.failCall(id);
      }
    }
    const endLoop = endLoopVerdict(this.loop, ctx.sdkEndLoop);
    const closedAfterRename =
      ctx.sdkEndLoop.canCloseAfterRename() &&
      ctx.pendingWakeUpInjections.length === 0 &&
      !QueueRegistry.hasQueued(this.p.threadId);
    if (endLoop !== null && endLoop !== "stop") {
      logger.info(
        "[AI Stream] endLoop ignored: the turn still owes its answer",
        {
          threadId: this.p.threadId,
          model: this.p.model,
          toolNames: ctx.sdkLastStepToolNames,
          next: endLoop,
        },
      );
    }
    ctx.turnStillOpenNote = endLoop === "owes-answer";
    // endLoop / approve / wait: stop before the next AI turn starts.
    // The current step (tool calls + results) finishes naturally;
    // this predicate prevents the AI SDK from making another API
    // request. (wakeUp results do NOT stop the loop — they are
    // injected into the next step by prepareStep so the model
    // acknowledges them in-context.) How the turn ends is decided
    // in one place (turn-end.ts); this collects what it needs.
    const { maxToolCalls, toolExecutionContext } = this.p;
    const turnSteps = steps.length - ctx.turnStepOffset;
    const nothingWaits =
      ctx.pendingWakeUpInjections.length === 0 &&
      !QueueRegistry.hasQueued(this.p.threadId);
    const renameRepairsDue =
      turnSteps >= 2 &&
      nothingWaits &&
      steps.slice(-2).every(onlyRejectedRenames);
    const truncatedPause = streamAbortController.signal.aborted
      ? null
      : this.noteTruncatedToolCalls(steps);
    await this.budget.refreshLimits();
    const creditLimit = this.p.turnCreditLimit;
    const decision = afterToolStep({
      aborted: streamAbortController.signal.aborted,
      endLoop,
      closedAfterRename,
      awaitingConfirmation:
        ctx.stepHasToolsAwaitingConfirmation ||
        toolExecutionContext.stepHasToolsAwaitingConfirmation === true,
      waitingForRemoteResult:
        toolExecutionContext.waitingForRemoteResult === true,
      limitAnswerTaken: ctx.forceAnswerNextStep ? null : ctx.limitAnswer,
      renameRepairsDue,
      answerStepAvailable:
        endLoopNeedsAnswerStep(toolExecutionContext) &&
        ctx.sdkEndLoop.owesAnswer() &&
        !ctx.forcedAnswerStepUsed,
      truncatedTwice: truncatedPause !== null,
      explicitCap:
        maxToolCalls === undefined
          ? null
          : { done: steps.length, cap: maxToolCalls },
      stepLimit:
        maxToolCalls === undefined
          ? {
              done: turnSteps,
              limit: this.p.turnStepLimit ?? DEFAULT_TURN_STEP_LIMIT,
            }
          : null,
      creditLimit:
        creditLimit !== undefined && creditLimit > 0
          ? { used: this.budget.creditsUsed(), limit: creditLimit }
          : null,
      drainCheckpoint:
        this.p.canCheckpointForDrain === true &&
        maxToolCalls === undefined &&
        lastStep?.finishReason === "tool-calls" &&
        lastStep.content.some(
          (part) => part.type === "tool-result" || part.type === "tool-error",
        ) &&
        nothingWaits &&
        isDrainRequested(),
    });
    if (decision.kind === "stop") {
      this.apply(decision.reason, steps.length);
      return true;
    }
    if (decision.kind === "answer") {
      this.grantAnswerStep(decision.limit, steps.length, truncatedPause);
    }
    this.noteSearchProgress(steps);
    return false;
  }

  /** Whether the step after these may call tools, or has to be the answer. */
  allowsToolStep(steps: readonly StepResult<ToolSet>[]): boolean {
    const { ctx, maxToolCalls, turnStepLimit } = this.p;
    return maxToolCalls === undefined
      ? steps.length - ctx.turnStepOffset + 1 <
          (turnStepLimit ?? DEFAULT_TURN_STEP_LIMIT)
      : steps.length + 1 < maxToolCalls;
  }

  /**
   * Count the newest finished steps' searches and fetches (search-progress.ts).
   * Queues a cost note for the next step after many of them.
   * Never stops the turn.
   */
  private noteSearchProgress(steps: Array<StepResult<ToolSet>>): void {
    const { ctx, logger, modelConfig, threadId } = this.p;
    for (const step of steps.slice(ctx.searchProgressStepsCounted)) {
      const lookups = ctx.searchProgress.recordStep(step);
      if (lookups !== null) {
        logger.info("[AI Stream] Many research lookups in one turn", {
          model: modelConfig.id,
          threadId,
          steps: steps.length,
          lookups,
        });
        ctx.pendingSearchProgressNote = searchProgressNote(lookups);
      }
    }
    ctx.searchProgressStepsCounted = steps.length;
  }

  /**
   * The newest step's tool calls the output limit cut (truncated-tool-calls.ts):
   * the next step reads why and how to split the work. Returns the pause when
   * the same tool was cut in the step before as well, else null.
   */
  private noteTruncatedToolCalls(
    steps: Array<StepResult<ToolSet>>,
  ): ToolExecutionContextImpl["reachedTruncatedToolCall"] {
    const step = steps.at(-1);
    if (!step) {
      return null;
    }
    const { truncated, pause } = this.loop.truncatedToolCalls.recordStep(step);
    if (truncated.length === 0) {
      return null;
    }
    const { ctx, logger, modelConfig, threadId } = this.p;
    logger.info("[AI Stream] Tool call cut off at the output limit", {
      model: modelConfig.id,
      apiProvider: modelConfig.apiProvider,
      threadId,
      steps: steps.length,
      toolNames: truncated.map((call) => call.toolName),
      outputTokens: step.usage.outputTokens ?? null,
      reasoningTokens: step.usage.outputTokenDetails.reasoningTokens ?? null,
      outputTokenCap: ctx.creditBudgetOutputTokens,
      pauses: pause !== null,
    });
    return pause;
  }

  /** The turn-end owner ended the tool loop (turn-end.ts afterToolStep). */
  apply(reason: TurnStopReason, steps: number): void {
    const { ctx } = this.p;
    if (reason === "aborted") {
      // The consumer may have ended the loop on an endLoop already: its abort
      // keeps that reason.
      ctx.sdkStopReason ??= "aborted";
      return;
    }
    ctx.sdkStopReason = reason;
    if (ctx.forceAnswerNextStep) {
      // A granted answer step that never went out.
      ctx.forceAnswerNextStep = false;
      ctx.limitAnswer = null;
    }
    if (reason === "rename-repairs-exhausted") {
      ctx.renameRepairsExhausted = true;
    } else if (reason === "drain-checkpoint") {
      const creditLimit = this.p.turnCreditLimit ?? 0;
      ctx.drainHandoffBudget = {
        remainingSteps:
          (this.p.turnStepLimit ?? DEFAULT_TURN_STEP_LIMIT) -
          (steps - ctx.turnStepOffset),
        remainingCredits:
          creditLimit > 0 ? creditLimit - this.budget.creditsUsed() : 0,
      };
    } else {
      this.recordLimitPause(reason, steps);
    }
  }

  /** The pause a limit shows below the turn (turn-pause.ts). */
  private recordLimitPause(
    reason: TurnStopReason | TurnLimit,
    steps: number,
  ): void {
    const { ctx, logger, modelConfig, threadId } = this.p;
    if (
      (reason === "turn-step-limit" || reason === "steps") &&
      ctx.reachedTurnStepLimit === null
    ) {
      ctx.reachedTurnStepLimit =
        this.p.turnStepLimit ?? DEFAULT_TURN_STEP_LIMIT;
    } else if (
      (reason === "turn-credit-limit" || reason === "credits") &&
      ctx.reachedTurnCreditLimit === null
    ) {
      const limit = this.p.turnCreditLimit ?? 0;
      const used = this.budget.creditsUsed();
      ctx.reachedTurnCreditLimit = { limit, used };
      logger.info("[AI Stream] Turn credit limit reached", {
        model: modelConfig.id,
        threadId,
        steps,
        creditLimit: limit,
        creditsUsed: used,
        answerStep: reason === "credits",
      });
    }
  }

  /**
   * The next step is the turn's last: tools off, the answer from the work so
   * far (turn-end.ts). `limit` null: the turn owes its answer after silent calls.
   */
  grantAnswerStep(
    limit: TurnLimit | null,
    steps: number,
    truncated?: ToolExecutionContextImpl["reachedTruncatedToolCall"],
  ): void {
    const { ctx } = this.p;
    ctx.forceAnswerNextStep = true;
    if (limit === null) {
      return;
    }
    ctx.limitAnswer = limit;
    if (limit === "truncated-tool-calls") {
      ctx.reachedTruncatedToolCall = truncated ?? null;
    } else {
      this.recordLimitPause(limit, steps);
    }
    this.p.logger.info("[AI Stream] Limit reached: the next step answers", {
      model: this.p.modelConfig.id,
      threadId: this.p.threadId,
      limit,
      steps,
    });
  }
}
