/** Before the first request of a turn: does it fit, can it be paid, is it reserved. */

import "server-only";

import type { ModelMessage } from "ai";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";

import { formatCreditAmount, formatCreditPrice } from "@/products/credit-money";

import { getOpenUncensoredBudgetModel } from "../../providers/openuncensored/openuncensored";
import type { RequestHoldOutcome } from "../billing/credit-holds";
import { computeOutputCap } from "../billing/output-cost-cap";
import type { RunMeter } from "../billing/run-meter";
import { stepCredits } from "../billing/step-price";
import { abortInterruptionMessage } from "../errors/abort-message";
import { StreamErrorType } from "../run-state/constants";
import type { StreamLoopParams, StreamLoopState } from "./state";
import type { StepBudget } from "./step-budget";
import { sanitizeStepMessages } from "./step-message-normalization";
import {
  beforeNextStep,
  expectedStepOutputTokens,
  limitAnswerInstructions,
} from "./turn-end";
import type { TurnRoute } from "./turn-route";
import type { TurnStop } from "./turn-stop";
import { answerUnansweredToolCalls } from "./unanswered-tool-calls";

export async function admitTurn(
  { p }: StreamLoopState,
  route: TurnRoute,
  meter: RunMeter,
  budget: StepBudget,
  turnStop: TurnStop,
): Promise<
  ResponseType<{
    languageModel: ReturnType<StreamLoopParams["provider"]["chat"]>;
    messages: ModelMessage[];
    inputTokens: number;
  }>
> {
  const { modelConfig, modelCost, ctx, threadId, user, t } = p;
  // JSON-reparse sanitizes tool results containing Drizzle dates before the
  // SDK validates messages. Price the same prompt we will actually send.
  const cleaned = sanitizeStepMessages(p.messages, (phase) =>
    p.timing?.phase(phase),
  );
  const messages = p.tools
    ? answerUnansweredToolCalls(p, { messages: cleaned }, cleaned, 0).messages
    : cleaned;
  let inputTokens = await budget.estimateInput(messages);
  const switchedInitialModel = await route.widen(inputTokens, messages, false);
  if (switchedInitialModel) {
    inputTokens = await budget.estimateInput(messages);
  }
  const languageModel = switchedInitialModel ?? route.build();
  const budgetModel = await getOpenUncensoredBudgetModel(
    languageModel,
    p.modelConfig,
    p.streamAbortController.signal,
  );
  const remainingCredits = budget.remainingCredits();
  ctx.estimatedInputTokens = inputTokens;
  const contextRefusal = await budget.refuseOversized(inputTokens);
  if (contextRefusal) {
    return contextRefusal;
  }
  const turnLimit = p.turnCreditLimit ?? 0;
  const turnCreditsRemaining =
    turnLimit > 0 ? Math.max(0, turnLimit - budget.creditsUsed()) : undefined;
  if (
    turnCreditsRemaining !== undefined &&
    modelCost > 0 &&
    !meter.measured()
  ) {
    const estimate = stepCredits(
      budgetModel,
      inputTokens,
      expectedStepOutputTokens(budgetModel, []),
    );
    if (estimate > turnCreditsRemaining) {
      const error = fail({
        message: t("errors.turnCreditLimitBeforeStart", {
          cost: formatCreditPrice(estimate, p.locale),
          remaining: formatCreditAmount(turnCreditsRemaining, p.locale),
        }),
        errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
      });
      await ctx.dbWriter.emitErrorMessage({
        threadId,
        user,
        content: error.message,
        error,
        errorType: StreamErrorType.TURN_CREDIT_LIMIT,
        parentId: ctx.lastParentId,
        sequenceId: ctx.lastSequenceId,
      });
      return error;
    }
  }
  let cap = computeOutputCap({
    model: budgetModel,
    modelCost,
    remainingCredits,
    inputTokens,
    initialChatRequest: !meter.measured(),
  });
  // What the refusal below reports: the turn budget, or less when other
  // in-flight requests of the pool hold part of it.
  let spendableCredits = remainingCredits;
  let poolRefusal: Extract<RequestHoldOutcome, { kind: "refused" }> | undefined;
  const admissionRefusal = await meter.admit();
  if (admissionRefusal) {
    return admissionRefusal;
  }
  if (cap.kind !== "unaffordable") {
    const endHold = p.timing?.phase("initialCreditHold");
    const held = await meter.reserve({
      inputTokens,
      cap,
      budgetModel,
      remainingCredits,
      turnCreditsRemaining,
    });
    endHold?.();
    if (held.kind === "failed") {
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
    if (held.kind === "refused") {
      poolRefusal = held;
      cap = { kind: "unaffordable", requiredCredits: held.requiredCredits };
      spendableCredits = Math.min(remainingCredits, held.availableCredits);
    } else {
      cap = held.cap;
    }
  }
  if (cap.kind === "unaffordable") {
    return budget.startRefused({
      requiredCredits: cap.requiredCredits,
      inputTokens,
      remainingCredits,
      spendableCredits,
      poolRefusal,
    });
  }
  const taskRefusal = await budget.dispatchRefusal(true, {
    inputTokens,
    model: modelConfig,
  });
  if (taskRefusal) {
    const message = abortInterruptionMessage(taskRefusal, t);
    const error = fail({
      message,
      errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
    });
    await ctx.dbWriter.emitErrorMessage({
      threadId,
      user,
      content: message,
      error,
      errorType: StreamErrorType.STREAM_INTERRUPTED,
      parentId: ctx.lastParentId,
      sequenceId: ctx.lastSequenceId,
    });
    return error;
  }
  // Whoever can pay only one step gets that step as the answer. A native run
  // meters itself.
  const decision =
    p.tools && Object.keys(p.tools).length > 0 && !meter.measured()
      ? beforeNextStep(
          budget.nextStepFacts([], inputTokens, inputTokens, budgetModel),
        )
      : null;
  if (decision?.kind !== "answer" || decision.limit === null) {
    return success({ languageModel, messages, inputTokens });
  }
  turnStop.grantAnswerStep(decision.limit, 0);
  return success({
    languageModel,
    messages: [
      ...messages,
      {
        role: "system" as const,
        content: limitAnswerInstructions(decision.limit, true),
      },
    ],
    inputTokens,
  });
}
