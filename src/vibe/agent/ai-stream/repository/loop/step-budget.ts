/**
 * May the next step of a turn run, and how large may it be: what the turn can
 * still pay, what the prompt costs, whether it fits the model's window.
 */
import type { ModelMessage, StepResult, ToolSet } from "ai";
import {
  type AllowanceRefusal,
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import {
  markHttpRefusalReported,
  withRouteFailureSource,
} from "next-vibe/logger/security-event";

import { scopedTranslation as publicCapTranslation } from "@/credits/public-cap/i18n";
import { PublicCapRepository } from "@/credits/public-cap/repository";
import { CREDIT_HOLD_KEEPALIVE_MS } from "@/credits/repository";
import { formatCreditAmount, formatCreditPrice } from "@/products/credit-money";

import { freeUseMessage } from "../../free-use-notice/notice";
import { type ChatModelOption } from "../../models";
import { getOpenUncensoredBudgetModel } from "../../providers/openuncensored/openuncensored";
import type { RequestHoldOutcome } from "../billing/credit-holds";
import { minimumInputCredits } from "../billing/input-cost-gate";
import {
  estimatedContextOutputRoom,
  stepOutputTokenLimit,
} from "../billing/output-token-limit";
import { accruedModelCreditsForTask } from "../billing/route-charges";
import type { RunMeter } from "../billing/run-meter";
import { estimateStepInputTokens } from "../billing/step-input-estimate";
import { type MeteredStep, nextStepCredits } from "../billing/step-price";
import { turnCreditsUsed } from "../billing/turn-meter";
import {
  minimumOutputTokens,
  promptFitsContextWindow,
} from "../context/token-budget";
import { StreamAbortError, StreamErrorType } from "../run-state/constants";
import type { StreamLoopParams, StreamLoopState } from "./state";
import {
  ANSWER_ADVANCE_CREDITS,
  beforeNextStep,
  expectedStepOutputTokens,
  expectedToolStepOutputTokens,
  type NextStepBudgetFacts,
} from "./turn-end";
import type { TurnRoute } from "./turn-route";

export class StepBudget {
  private readonly p: StreamLoopParams;

  constructor(
    private readonly loop: StreamLoopState,
    private readonly route: TurnRoute,
    private readonly meter: RunMeter,
  ) {
    this.p = loop.p;
  }

  /** The watchdog's stop, when it refused the last dispatch. */
  dispatchStop: StreamAbortError | null = null;
  taskModelAdmission?: StreamLoopState["taskModelAdmission"];

  /** Credits left for the next step: turn-start balance minus what this turn
   *  already spent (tools + compacting are deducted as they run; model steps
   *  are billed at turn end, so their charge so far is added here). */
  remainingCredits(): number {
    const { ctx, creditBalance } = this.p;
    return (
      creditBalance -
      ctx.dbWriter.totalCreditsDeducted -
      accruedModelCreditsForTask(this.loop) -
      this.route.finishedFailoverCredits()
    );
  }

  /** What the turn credit limit reads: this run and the turn's other runs. */
  creditsUsed(): number {
    return this.ownCreditsUsed() + (this.loop.spendSeat?.others() ?? 0);
  }

  /** Credits this run has spent so far: tools + compacting (deducted as
   *  they run) plus the model steps' charge (billed at turn end). */
  ownCreditsUsed(): number {
    return turnCreditsUsed(
      this.p.ctx,
      this.p.modelConfig,
      this.route.finishedFailoverCredits(),
      accruedModelCreditsForTask(this.loop),
    );
  }

  /** Re-read saved per-turn limits so mid-turn Settings changes take effect immediately. */
  async refreshLimits(): Promise<void> {
    const refresh = this.p.refreshTurnLimits;
    if (!refresh) {
      return;
    }
    try {
      const latest = await refresh();
      if (!latest) {
        return;
      }
      if (latest.turnStepLimit !== undefined) {
        this.p.turnStepLimit = latest.turnStepLimit;
      }
      if (latest.turnCreditLimit !== undefined) {
        this.p.turnCreditLimit = latest.turnCreditLimit;
      }
    } catch (error) {
      this.p.logger.warn("[AI Stream] Failed to refresh turn limits mid-turn", {
        threadId: this.p.threadId,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  async dispatchRefusal(
    dispatching: boolean,
    /** Prompt size of the step about to be sent, once it is prepared. */
    next?: { inputTokens: number; model: ChatModelOption },
  ): Promise<StreamAbortError | null> {
    const { ctx, logger, streamAbortController, toolExecutionContext } = this.p;
    const taskId = toolExecutionContext.cronTaskId;
    if (!taskId || streamAbortController.signal.aborted) {
      return null;
    }
    const { TaskGuard } = await import("next-vibe/tasks/watchdog/guard");
    // Compaction and tool spend is already in the watchdog ledger.
    const accruedModelCredits = accruedModelCreditsForTask(this.loop);
    const verdict = await TaskGuard.beforeModelDispatch(
      {
        taskId,
        accruedModelCredits,
        threadId: this.p.threadId,
        nextStepMinCredits: next
          ? minimumInputCredits(next.model, this.p.modelCost, next.inputTokens)
          : 0,
      },
      logger,
    );
    if (dispatching && verdict.ok && !streamAbortController.signal.aborted) {
      this.taskModelAdmission = {
        completedModelSteps: ctx.tokenStepCount,
        accruedModelCredits,
      };
    }
    return verdict.ok || streamAbortController.signal.aborted
      ? null
      : new StreamAbortError(verdict.abortReason);
  }

  async mayDispatch(
    dispatching: boolean,
    next?: { inputTokens: number; model: ChatModelOption },
  ): Promise<boolean> {
    this.dispatchStop = await this.dispatchRefusal(dispatching, next);
    return !this.dispatchStop && !this.p.streamAbortController.signal.aborted;
  }

  /** Estimated input of a step that sends `messages` (step-input-estimate.ts). */
  estimateInput(
    messages: ModelMessage[],
    systemPrompt: string = this.p.systemPrompt,
  ): Promise<number> {
    const { modelConfig, tools } = this.p;
    return estimateStepInputTokens(messages, systemPrompt, tools, modelConfig);
  }

  /**
   * Every step carries the route's full output limit. Balances (paid and
   * free) only gate admission: a free reply runs to completion, and what its
   * allowance did not cover is absorbed at settlement as free-tier-overshoot
   * (owner decision 2026-12-11 and 2026-12-18). A cap derived from the
   * allowance ends reasoning models before their answer: 5056d7f6bd brought
   * it back on 2026-12-22 and free replies stopped at 2,360 to 13,366 tokens
   * with no text. Spend limits belong in the admission gate, not here.
   */
  outputLimit(
    inputTokens: number,
    route: ChatModelOption = this.p.modelConfig,
  ): number | undefined {
    this.p.ctx.outputBudgetSource = {
      inputTokensEstimate: inputTokens,
      routeLimit: route.maxOutputTokens ?? null,
      contextRoom: estimatedContextOutputRoom(route.contextWindow, inputTokens),
    };
    return stepOutputTokenLimit(route, inputTokens);
  }

  /**
   * May the balance pay the next step: priced from what the last one was
   * charged (turn-end.ts), with the last reported prompt size correcting an
   * underestimate.
   */
  async checkNextStep(
    messages: ModelMessage[],
    systemPrompt: string,
    priorPromptEstimate: number,
    steps: readonly StepResult<ToolSet>[],
    budgetModel: ChatModelOption,
  ): Promise<{
    payable: boolean;
    inputTokens: number;
    expectedCredits: number;
  }> {
    const { modelConfig, modelCost, ctx, logger } = this.p;
    const inputTokens =
      (await this.estimateInput(messages, systemPrompt)) +
      Math.max(0, ctx.lastStepInputTokens - priorPromptEstimate);
    if (modelCost === 0) {
      return { payable: true, inputTokens, expectedCredits: 0 };
    }
    const remainingCredits = this.remainingCredits();
    const requiredCredits = nextStepCredits(
      budgetModel,
      this.lastStep(steps),
      inputTokens,
      expectedStepOutputTokens(budgetModel, this.writtenTokens(steps)),
    );
    const expectedCredits = Math.max(
      0,
      requiredCredits - ANSWER_ADVANCE_CREDITS,
    );
    if (remainingCredits + 1e-9 >= expectedCredits) {
      return { payable: true, inputTokens, expectedCredits };
    }
    ctx.creditBudgetStopped = true;
    ctx.creditBudgetNextStep = {
      inputTokens,
      requiredCredits,
      remainingCredits,
    };
    logger.info("[AI Stream] Balance cannot pay another step - ending loop", {
      model: modelConfig.id,
      threadId: this.p.threadId,
      steps: steps.length,
      remainingCredits,
      nextInputTokens: inputTokens,
      requiredCredits,
    });
    return { payable: false, inputTokens, expectedCredits };
  }

  /** The model meter when a finished step was first priced (lastStep). */
  private lastReading: {
    steps: number;
    modelCredits: number;
    route: string;
    /** The meter's growth over that step; null when not read before it. */
    credits: number | null;
  } | null = null;

  /**
   * The last finished step and what it was charged. Unmeasured when the
   * decision before it did not read the meter, when the turn's tokens were
   * billed already, or when another route serves the next step.
   */
  private lastStep(steps: readonly StepResult<ToolSet>[]): MeteredStep | null {
    if (steps.length === 0) {
      return null;
    }
    const { modelConfig, ctx } = this.p;
    const usage = steps.at(-1)?.usage;
    const route = `${modelConfig.apiProvider}:${modelConfig.providerModel}`;
    if (this.lastReading?.steps !== steps.length && !ctx.tokensBilled) {
      const modelCredits = accruedModelCreditsForTask(this.loop);
      const before =
        steps.length === 1
          ? 0
          : this.lastReading?.steps === steps.length - 1
            ? this.lastReading.modelCredits
            : null;
      this.lastReading = {
        steps: steps.length,
        modelCredits,
        route,
        credits: before === null ? null : modelCredits - before,
      };
    }
    const reading = this.lastReading;
    return {
      credits:
        reading?.steps === steps.length &&
        reading.route === route &&
        usage?.inputTokens
          ? reading.credits
          : null,
      inputTokens: usage?.inputTokens ?? 0,
      outputTokens: usage?.outputTokens ?? 0,
    };
  }

  /** Output tokens of every step of this turn so far. */
  private writtenTokens(steps: readonly StepResult<ToolSet>[]): number[] {
    return steps
      .slice(this.p.ctx.turnStepOffset)
      .map((step) => step.usage.outputTokens ?? 0);
  }

  /** What the next request and an answer after it would cost (turn-end.ts). */
  nextStepFacts(
    steps: readonly StepResult<ToolSet>[],
    inputTokens: number,
    previousInputTokens: number,
    budgetModel: ChatModelOption,
  ): NextStepBudgetFacts {
    const { ctx, modelCost } = this.p;
    const written = this.writtenTokens(steps);
    const answerTokens = expectedStepOutputTokens(budgetModel, written);
    const last = this.lastStep(steps);
    // The answer after the next step also reads that step's results: assume
    // they grow the prompt as much as the last step's did.
    const growth = Math.max(0, inputTokens - previousInputTokens);
    const price = (input: number, output: number): number =>
      nextStepCredits(budgetModel, last, input, output);
    const cost = {
      answerNow: price(inputTokens, answerTokens),
      toolStep: price(inputTokens, expectedToolStepOutputTokens(written)),
      answerAfter: price(inputTokens + growth, answerTokens),
    };
    const creditLimit = this.p.turnCreditLimit;
    return {
      creditLimit:
        creditLimit !== undefined && creditLimit > 0
          ? { room: creditLimit - this.creditsUsed(), ...cost }
          : null,
      // modelCost 0: no wallet pays this turn (the wallet gate is open too).
      balance:
        modelCost === 0 ? null : { room: this.remainingCredits(), ...cost },
      answering: ctx.forceAnswerNextStep,
    };
  }

  async refuseOversized(
    inputTokens: number,
  ): Promise<ErrorResponseType | undefined> {
    const { ctx, logger, modelConfig, threadId, user, t } = this.p;
    const reservedOutputTokens = minimumOutputTokens(
      modelConfig.maxOutputTokens,
    );
    if (
      promptFitsContextWindow(
        inputTokens,
        modelConfig.contextWindow,
        reservedOutputTokens,
      )
    ) {
      return undefined;
    }
    const error = fail({
      message: t("errors.contextTooLong"),
      errorType: ErrorResponseTypes.INVALID_REQUEST_ERROR,
    });
    logger.warn(
      "[AI Stream] Prepared prompt exceeds the route context window",
      {
        threadId,
        model: modelConfig.id,
        apiProvider: modelConfig.apiProvider,
        inputTokens,
        contextWindow: modelConfig.contextWindow,
        reservedOutputTokens,
        providerRequestSent: false,
      },
    );
    await ctx.dbWriter.emitErrorMessage({
      threadId,
      user,
      content: error.message,
      error,
      errorType: StreamErrorType.STREAM_ERROR,
      parentId: ctx.lastParentId,
      sequenceId: ctx.lastSequenceId,
      causeKey: "errors.contextTooLong",
    });
    return error;
  }

  /** The credits of the next step could not be held; an error is shown and returned only when access was refused. */
  async holdRefused(
    held: Exclude<RequestHoldOutcome, { kind: "granted" }>,
    inputTokens: number,
    stepNumber: number,
  ): Promise<ErrorResponseType | undefined> {
    const { ctx, logger, modelConfig, threadId, user } = this.p;
    if (held.kind === "failed") {
      if (held.error.errorType.errorCode === 402) {
        await ctx.dbWriter.emitErrorMessage({
          threadId,
          user,
          content: held.error.message,
          error: held.error,
          errorType: StreamErrorType.STREAM_ERROR,
          parentId: ctx.lastParentId,
          sequenceId: ctx.lastSequenceId,
        });
        return held.error;
      }
      const errorType = held.error.errorType.errorKey;
      // The turn must not end silently: finalize pauses it with Continue.
      ctx.nextStepUnavailable = true;
      logger.warn("[AI Stream] Credit hold unavailable - ending loop", {
        model: modelConfig.id,
        steps: stepNumber,
        errorType,
        ...(errorType !== ErrorResponseTypes.NOT_FOUND.errorKey && {
          threadId,
        }),
      });
      return undefined;
    }
    const turnRemainingCredits = this.remainingCredits();
    const remainingCredits = Math.min(
      turnRemainingCredits,
      held.availableCredits,
    );
    ctx.creditBudgetStopped = true;
    ctx.creditBudgetNextStep = {
      inputTokens,
      requiredCredits: held.requiredCredits,
      remainingCredits,
      poolRefusal: {
        turnRemainingCredits,
        poolSpendableCredits: held.spendable,
        poolReservedCredits: held.reserved,
        poolAvailableCredits: held.availableCredits,
      },
    };
    logger.info(
      "[AI Stream] Credits held by other requests cannot pay another step - ending loop",
      {
        model: modelConfig.id,
        threadId,
        steps: stepNumber,
        remainingCredits,
        nextInputTokens: inputTokens,
        requiredCredits: held.requiredCredits,
      },
    );
    return undefined;
  }

  /** The balance cannot pay the first request: tell the reader why. */
  async startRefused({
    requiredCredits,
    inputTokens,
    remainingCredits,
    spendableCredits,
    poolRefusal,
  }: {
    requiredCredits: number;
    inputTokens: number;
    remainingCredits: number;
    /** `remainingCredits`, or less when other requests of the pool hold some. */
    spendableCredits: number;
    poolRefusal: Extract<RequestHoldOutcome, { kind: "refused" }> | undefined;
  }): Promise<ErrorResponseType> {
    const { modelConfig, ctx, threadId, user, locale, t, dailyLimit } = this.p;
    // Setup may have narrowed the turn's budget to today's allowance. If
    // the wallet lock rejected this call, that earlier ceiling did not stop it.
    // The pool HAS the credits; other in-flight requests hold them. Not a
    // balance problem: "costs 0.2, your balance is 0" misled a user with
    // 20 credits (prod 2026-11-28/29), for paid and free pools alike.
    const heldByOtherReply = Boolean(
      poolRefusal &&
      poolRefusal.spendable >= requiredCredits &&
      poolRefusal.reserved > 0,
    );
    const isInFlightHold =
      heldByOtherReply && Boolean(this.p.freeTierReservationId);
    const inFlight: AllowanceRefusal = {
      scope: "inFlight",
      remaining: Math.max(0, spendableCredits),
      resetsAt: PublicCapRepository.nextReset().toISOString(),
    };
    const limitingMessage = poolRefusal
      ? isInFlightHold
        ? freeUseMessage(inFlight, locale)
        : heldByOtherReply
          ? publicCapTranslation
              .scopedT(locale)
              .t("repository.heldByRunningReply")
          : undefined
      : dailyLimit?.message;
    const message =
      limitingMessage ??
      t("route.errors.insufficientCredits", {
        cost: formatCreditPrice(requiredCredits, locale),
        balance: formatCreditAmount(Math.max(0, spendableCredits), locale),
      });
    const error = fail({
      message,
      errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
      allowance: isInFlightHold
        ? inFlight
        : poolRefusal
          ? undefined
          : dailyLimit?.allowance,
    });
    await ctx.dbWriter.emitErrorMessage({
      threadId,
      user,
      content: message,
      error,
      errorType: StreamErrorType.STREAM_ERROR,
      parentId: ctx.lastParentId,
      sequenceId: ctx.lastSequenceId,
    });
    if (poolRefusal && heldByOtherReply) {
      const holders = poolRefusal.holders.map((holder) => ({
        ...holder,
        belongsToThisTurn: ctx.dbWriter.creditHoldIds.includes(holder.holdId),
      }));
      const freshConcurrentHolds = holders.filter(
        (holder) =>
          !holder.belongsToThisTurn &&
          holder.lastRefreshAgeMs >= 0 &&
          holder.lastRefreshAgeMs < CREDIT_HOLD_KEEPALIVE_MS &&
          holder.expiresInMs > 0,
      );
      const freshHeldCredits = freshConcurrentHolds.reduce(
        (total, holder) => total + holder.amount,
        0,
      );
      // A running reply can keep its hold across many renewals. The latest
      // refresh and the complete locked snapshot establish concurrency.
      // Paid wallets too (prod 12-10 QCOIvw_3: a paid user's long GLM run
      // kept 31 fresh step holds = the whole 133-credit balance; a second
      // thread was refused correctly). The repository counts fresh holds
      // over ALL rows, so a sample capped at 24 no longer reads as stale.
      const allHoldsFresh =
        poolRefusal.freshHolderCount !== undefined &&
        poolRefusal.freshHeldCredits !== undefined
          ? poolRefusal.freshHolderCount === poolRefusal.activeHolderCount &&
            Math.abs(poolRefusal.freshHeldCredits - poolRefusal.reserved) < 1e-6
          : holders.length === poolRefusal.activeHolderCount &&
            holders.length === freshConcurrentHolds.length &&
            Math.abs(freshHeldCredits - poolRefusal.reserved) < 1e-9;
      const expectedConcurrency =
        poolRefusal.reservationDecision === "no-hold" &&
        ctx.dbWriter.creditHoldIds.length === 0 &&
        allHoldsFresh;
      const log = expectedConcurrency
        ? this.p.logger.info.bind(this.p.logger)
        : this.p.logger.warn.bind(this.p.logger);
      log(
        expectedConcurrency
          ? OperationalOutcome.CONCURRENT_CHAT_CREDIT_HOLD
          : "[AI Stream] Request refused - pool credits held by another in-flight reply",
        {
          refusalDetail: {
            model: modelConfig.id,
            threadId,
            inputTokens,
            requiredCredits,
            poolSpendableCredits: poolRefusal.spendable,
            heldCredits: poolRefusal.reserved,
            availableCredits: poolRefusal.availableCredits,
            reservationDecision: poolRefusal.reservationDecision,
            completedModelSteps: ctx.tokenStepCount,
            turnRemainingCredits: remainingCredits,
            ownTurnHoldIds: [...ctx.dbWriter.creditHoldIds],
            activeHolderCount: poolRefusal.activeHolderCount,
            freshHolderCount: poolRefusal.freshHolderCount,
            freshHeldCredits: poolRefusal.freshHeldCredits,
            freshSampledHeldCredits: freshHeldCredits,
            holders,
            freeTier: isInFlightHold,
          },
        },
      );
      // The hold decision above already records the reason and the locked snapshot.
      const reportedRefusal = withRouteFailureSource(
        error,
        "handler-result",
        "ai-stream-credit-pool-hold",
      );
      markHttpRefusalReported(reportedRefusal);
      return reportedRefusal;
    }
    this.p.logger.info("[AI Stream] Balance refused prepared model request", {
      // requiredCredits > remainingCredits proves the refusal; the model and
      // amounts are per occurrence (outside the fingerprint).
      refusalDetail: {
        model: modelConfig.id,
        inputTokens,
        requiredCredits,
        remainingCredits: spendableCredits,
        gate: poolRefusal ? "pool-reservation" : "turn-budget",
        turnRemainingCredits: remainingCredits,
        poolSpendableCredits: poolRefusal?.spendable ?? null,
        heldElsewhereCredits: poolRefusal?.reserved ?? 0,
        preparationCredits: ctx.dbWriter.totalCreditsDeducted,
        threadId,
      },
      dailyLimit: !poolRefusal && dailyLimit !== undefined,
    });
    return error;
  }

  async prepareAnswerStep(
    recoveryMessages: ModelMessage[],
    steps: readonly StepResult<ToolSet>[],
    nextRoute: ChatModelOption | undefined,
    lastPrompt: { messages: readonly ModelMessage[]; system: string },
  ): Promise<{
    maxOutputTokens: number | undefined;
    inputTokens: number;
    /** A tool step would leave no room for the answer after it. */
    answerOnly: boolean;
  } | null> {
    if (!(await this.mayDispatch(false))) {
      return null;
    }
    const priorPromptEstimate = await this.estimateInput(
      [...lastPrompt.messages],
      lastPrompt.system,
    );
    const route = nextRoute ?? this.p.modelConfig;
    const budgetModel =
      this.route.wireModel && !nextRoute
        ? await getOpenUncensoredBudgetModel(
            this.route.wireModel,
            route,
            this.p.streamAbortController.signal,
          )
        : route;
    const { payable, inputTokens, expectedCredits } = await this.checkNextStep(
      recoveryMessages,
      lastPrompt.system,
      priorPromptEstimate,
      steps,
      budgetModel,
    );
    if (!payable) {
      return null;
    }
    if (!promptFitsContextWindow(inputTokens, route.contextWindow)) {
      return null;
    }
    const held = await this.meter.holds.reserve({
      inputTokens,
      budgetModel,
      expectedCredits,
      remainingCredits: this.remainingCredits(),
    });
    if (held.kind !== "granted") {
      return null;
    }
    if (
      !(await this.mayDispatch(true, {
        inputTokens,
        model: budgetModel,
      }))
    ) {
      return null;
    }
    return {
      maxOutputTokens: this.outputLimit(inputTokens, route),
      inputTokens,
      answerOnly:
        beforeNextStep(
          this.nextStepFacts(
            steps,
            inputTokens,
            Math.max(priorPromptEstimate, this.p.ctx.lastStepInputTokens),
            budgetModel,
          ),
        ) !== null,
    };
  }
}
