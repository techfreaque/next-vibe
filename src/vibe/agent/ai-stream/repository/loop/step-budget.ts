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
import { computeOutputCap, type OutputCap } from "../billing/output-cost-cap";
import {
  estimatedContextOutputRoom,
  stepOutputTokenLimit,
} from "../billing/output-token-limit";
import { accruedModelCreditsForTask } from "../billing/route-charges";
import type { RunMeter } from "../billing/run-meter";
import { estimateStepInputTokens } from "../billing/step-input-estimate";
import { turnCreditsUsed } from "../billing/turn-meter";
import {
  minimumOutputTokens,
  promptFitsContextWindow,
} from "../context/token-budget";
import { StreamAbortError, StreamErrorType } from "../run-state/constants";
import type { StreamLoopParams, StreamLoopState } from "./state";
import {
  estimatedStepCredits,
  expectedStepOutputTokens,
  measuredInputShare,
  type NextStepBudgetFacts,
  stepCredits,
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

  /** Credits this turn has spent so far: tools + compacting (deducted as
   *  they run) plus the model steps' charge (billed at turn end). */
  creditsUsed(): number {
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

  /** Price a follow-up using the last reported prompt size to correct underestimates. */
  async checkNextStep(
    messages: ModelMessage[],
    systemPrompt: string,
    priorPromptEstimate: number,
    stepNumber: number,
    budgetModel: ChatModelOption,
  ): Promise<{ cap: OutputCap; inputTokens: number }> {
    const { modelConfig, modelCost, ctx, logger } = this.p;
    const inputTokens =
      (await this.estimateInput(messages, systemPrompt)) +
      Math.max(0, ctx.lastStepInputTokens - priorPromptEstimate);
    const remainingCredits = this.remainingCredits();
    const cap = computeOutputCap({
      model: budgetModel,
      modelCost,
      remainingCredits,
      inputTokens,
    });
    if (cap.kind === "unaffordable") {
      ctx.creditBudgetStopped = true;
      ctx.creditBudgetNextStep = {
        inputTokens,
        requiredCredits: cap.requiredCredits,
        remainingCredits,
      };
      logger.info("[AI Stream] Balance cannot pay another step - ending loop", {
        model: modelConfig.id,
        threadId: this.p.threadId,
        steps: stepNumber,
        remainingCredits,
        nextInputTokens: inputTokens,
        requiredCredits: cap.requiredCredits,
      });
    }
    return { cap, inputTokens };
  }

  /** The model meter at the last budget decision (nextStepFacts). */
  private lastBudgetReading: { steps: number; modelCredits: number } | null =
    null;

  /**
   * Model credits the last finished step was charged: the meter's growth
   * since the decision before it. null when that decision did not read it
   * (or the turn's tokens were billed already).
   */
  private lastStepModelCredits(stepCount: number): number | null {
    if (this.p.ctx.tokensBilled) {
      return null;
    }
    const modelCredits = accruedModelCreditsForTask(this.loop);
    const previous = this.lastBudgetReading;
    this.lastBudgetReading = { steps: stepCount, modelCredits };
    if (stepCount === 1) {
      return modelCredits;
    }
    return previous?.steps === stepCount - 1
      ? modelCredits - previous.modelCredits
      : null;
  }

  /** What the next request and an answer after it would cost (turn-end.ts). */
  nextStepFacts(
    steps: Array<StepResult<ToolSet>>,
    inputTokens: number,
    previousInputTokens: number,
    budgetModel: ChatModelOption,
  ): NextStepBudgetFacts {
    const { ctx, modelCost } = this.p;
    const outputTokens = expectedStepOutputTokens(
      budgetModel,
      steps
        .slice(ctx.turnStepOffset)
        .map((step) => step.usage.outputTokens ?? 0),
    );
    // The answer after the next step also reads that step's results: assume
    // they grow the prompt as much as the last step's did.
    const growth = Math.max(0, inputTokens - previousInputTokens);
    const answerInputTokens = inputTokens + growth;
    const measured = this.lastStepModelCredits(steps.length);
    const creditLimit = this.p.turnCreditLimit;
    const lastUsage = steps.at(-1)?.usage;
    const readTokens = lastUsage?.inputTokens ?? 0;
    // The credit limit counts what steps are charged: the prompt the last
    // step read costs what it cost, only the new tokens the worst case.
    const share = measuredInputShare(budgetModel, {
      credits: measured,
      inputTokens: readTokens,
      outputTokens: lastUsage?.outputTokens ?? 0,
    });
    return {
      creditLimit:
        creditLimit !== undefined && creditLimit > 0
          ? {
              room: creditLimit - this.creditsUsed(),
              nextStep: estimatedStepCredits(
                budgetModel,
                share,
                readTokens,
                inputTokens,
                outputTokens,
              ),
              answerAfter: estimatedStepCredits(
                budgetModel,
                share,
                readTokens,
                answerInputTokens,
                outputTokens,
              ),
            }
          : null,
      // modelCost 0: no wallet pays this turn (the wallet gate is open too).
      // The wallet gate admits at the worst case, so the balance does too.
      balance:
        modelCost === 0
          ? null
          : {
              room: this.remainingCredits(),
              nextStep: stepCredits(budgetModel, inputTokens, outputTokens),
              answerAfter: stepCredits(
                budgetModel,
                answerInputTokens,
                outputTokens,
              ),
            },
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
    stepNumber: number,
    nextRoute: ChatModelOption | undefined,
    lastPrompt: { messages: readonly ModelMessage[]; system: string },
  ): Promise<{
    maxOutputTokens: number | undefined;
    inputTokens: number;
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
    const { cap, inputTokens } = await this.checkNextStep(
      recoveryMessages,
      lastPrompt.system,
      priorPromptEstimate,
      stepNumber,
      budgetModel,
    );
    if (cap.kind === "unaffordable") {
      return null;
    }
    if (!promptFitsContextWindow(inputTokens, route.contextWindow)) {
      return null;
    }
    const held = await this.meter.holds.reserve({
      inputTokens,
      cap,
      budgetModel,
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
    };
  }
}
