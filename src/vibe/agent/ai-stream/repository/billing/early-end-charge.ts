/** The charge of a turn that ends before its answer is complete. */

import "server-only";

import type { ChargeWaiver } from "@/credits/charge-waiver";
import { toLedgerCredits } from "@/credits/precision";
import { CreditUsageChannel } from "@/credits/usage-channel";
import { currentCreditUsageChannel } from "@/credits/usage-channel-context";

import { mergeProviderJobIds } from "../../../media/shared/provider-job-id";
import type { StreamLoopState } from "../loop/state";
import { deliveredBy } from "../loop/step-outcome";
import {
  AbortReason,
  cutOffFinish,
  isProviderTimeoutAbort,
  isReplaced,
  isStreamAbort,
} from "../run-state/constants";
import { kindOfCall } from "../tools/tool-work";
import {
  accruedModelCreditsForTask,
  deductRouteFailoverCharges,
  remainderCharge,
  type RouteChargeRow,
  routeFailoverCharges,
  routeFailoverCredits,
  splitServedRoutes,
  withTurnTiming,
} from "./route-charges";
import { TokenAccumulator } from "./token-accumulator";
import { settleTurnMeter } from "./turn-meter";

/**
 * Whether the turn left the person nothing: no answer text, no media and no
 * tool that saved, changed, sent or started something or put search results in
 * the chat. When a fault ended such a turn, its finished tool steps are our
 * cost too (prod 2026-12-28 Fj49NVqi: two tool steps, the answer step came
 * back empty, 4.65 credits charged). Reasoning and reads for the model count
 * as nothing; an API call keeps its price.
 */
export async function leftNothing({ p }: StreamLoopState): Promise<boolean> {
  const { ctx } = p;
  if (
    // Work before a message queued into this turn was answered already.
    ctx.turnCreditOffset !== 0 ||
    currentCreditUsageChannel()?.channel === CreditUsageChannel.API
  ) {
    return false;
  }
  const delivery = deliveredBy({
    answerText: ctx.turnHasAnswerText,
    mediaCount:
      ctx.stepImageCount + (ctx.dbWriter.lastGeneratedMediaUrl ? 1 : 0),
    calls: await Promise.all(
      ctx.dbWriter.finishedCalls.map(async (call) => ({
        kind: await kindOfCall(call),
        succeeded: call.succeeded,
      })),
    ),
  });
  return delivery === "lookup" || delivery === "nothing";
}

/** The provider or our side ended the turn, not the person or a planned stop. */
function endedByFailure(error: Error | undefined): boolean {
  if (error === undefined) {
    return false;
  }
  return isStreamAbort(error)
    ? isProviderTimeoutAbort(error)
    : error.name !== "AbortError";
}

/**
 * Bill the steps that already finished when a turn ends without complete():
 * endLoop / approve / wait park-aborts, user stop, client disconnect,
 * superseded, provider error. The provider charged for every finished step;
 * before this, all of them were dropped. A new thread's first turn ends with
 * rename-thread + endLoop, so it was never billed at all.
 * Idempotent via ctx.tokensBilled (complete() sets it too).
 */
export async function billCompletedSteps(
  state: StreamLoopState,
  abort?: Error,
  /** The row that shows the charge, when the last one is still being written. */
  chargedMessageId?: string | null,
): Promise<{ messageId: string | null; creditCost: number } | null> {
  const { ctx, modelConfig, model, user, logger } = state.p;
  if (!state.meter?.measured()) {
    // The AI SDK posts finish-step before onStepFinish accumulates its usage.
    // Native turns wait for CLI settlement in takeWireCharge instead.
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 0);
    });
  }
  if (ctx.tokensBilled) {
    return null;
  }
  const wireCharge = (await state.takeWireCharge?.()) ?? null;
  const servedSplit = wireCharge ? null : splitServedRoutes(state);
  const failoverRequests = await routeFailoverCharges(state, wireCharge);
  const failoverCharges: RouteChargeRow[] = [
    ...(servedSplit?.charges ?? []),
    ...failoverRequests,
  ];
  const failoverCredits = routeFailoverCredits(failoverCharges);
  const steps = TokenAccumulator.unbilledCompletedSteps(ctx);
  const metered = state.meter?.measured();
  if (
    !steps &&
    !wireCharge?.credits &&
    !failoverCredits &&
    !metered?.requestCount
  ) {
    return null;
  }
  const tokens = metered ??
    steps ?? {
      inputTokens: 0,
      outputTokens: 0,
      cachedInputTokens: 0,
      cacheWriteTokens: 0,
    };
  const { credits: creditCost, upstreamCost } =
    wireCharge ??
    (servedSplit && !metered
      ? remainderCharge(state, servedSplit)
      : TokenAccumulator.resolveCharge(ctx, modelConfig, tokens));
  logger.info("[AI Stream] Billing finished steps of a turn ended early", {
    model,
    ...tokens,
    upstreamCostUsd: upstreamCost?.upstreamCostUsd,
    fallbackCostUsd: upstreamCost?.fallbackCostUsd,
    upstreamProvider: upstreamCost?.upstreamProvider,
    billingBasis: upstreamCost?.billingBasis,
    creditCost,
    ...(failoverCredits > 0 ? { routeFailoverCredits: failoverCredits } : {}),
  });
  const waived: ChargeWaiver | undefined =
    endedByFailure(abort) && (await leftNothing(state))
      ? "nothing-delivered"
      : undefined;
  if (ctx.tokensBilled) {
    return null;
  }
  const turnMeter = settleTurnMeter({
    ctx,
    modelConfig,
    turnCreditLimit: state.p.turnCreditLimit,
    logger,
    model,
    threadId: state.p.threadId,
    settlement: "ended-early",
    chargedModelCredits: creditCost + failoverCredits,
    userStoppedCredits: wireCharge?.userStoppedCredits,
    meterFailoverCredits: routeFailoverCredits(failoverRequests),
    meterStepCredits: accruedModelCreditsForTask(state),
    pricedRequests:
      (wireCharge?.requestCount ?? ctx.tokenStepCount) + failoverCharges.length,
    chargeRows: 1 + failoverCharges.length,
    billingBasis: upstreamCost?.billingBasis ?? null,
    wireReceipt: wireCharge !== null,
    selfMeasured: Boolean(state.meter?.measured()),
  });
  ctx.tokensBilled = true;
  const messageId =
    chargedMessageId ??
    ctx.lastAssistantMessageId ??
    ctx.currentAssistantMessageId;
  const assistantMessageId =
    ctx.turnHasAnswerText || ctx.dbWriter.lastGeneratedMediaUrl
      ? messageId
      : null;
  let charged = 0;
  await ctx.dbWriter.deductAndEmitCredits({
    onSettled: (debit) => {
      charged = debit;
    },
    user,
    waived,
    amount: creditCost,
    feature: model,
    type: "model",
    model,
    assistantMessageId,
    tokenUsage:
      wireCharge?.tokenUsage ??
      (servedSplit && !metered
        ? TokenAccumulator.billableTokens(servedSplit.remainder)
        : tokens),
    upstreamCost: withTurnTiming(upstreamCost, state, turnMeter),
    apiProvider: modelConfig.apiProvider,
    turnBudget: {
      startingCredits: state.p.creditBalance,
      trackedModelSteps: wireCharge?.requestCount ?? ctx.tokenStepCount,
      settlement: "ended-early",
      lastStepOutputTokenLimit: ctx.creditBudgetOutputTokens,
      totalInputTokens: tokens.inputTokens,
      totalOutputTokens: tokens.outputTokens,
      taskModelAdmission: state.taskModelAdmission,
    },
    settlesTurnHolds: true,
    recordedCharge: ctx.dbWriter.recordedCharge,
    providerJob:
      wireCharge?.providerJob ??
      mergeProviderJobIds(servedSplit?.providerJobIds ?? ctx.providerJobIds),
  });
  const chargedFailover = await deductRouteFailoverCharges(
    state,
    failoverCharges,
    assistantMessageId,
    waived,
  );
  const turnCreditCost = toLedgerCredits(charged + chargedFailover);
  if (messageId) {
    // A native tool result can flush the answer before the user stops the run.
    // That message still carries the settled usage and the interrupted finish.
    const finishReason =
      metered &&
      abort &&
      isStreamAbort(abort) &&
      (abort.reason === AbortReason.USER_CANCELLED || isReplaced(abort))
        ? cutOffFinish(abort)
        : null;
    const metadata = {
      promptTokens: metered?.inputTokens ?? ctx.tokenLastInput,
      completionTokens: tokens.outputTokens,
      finishReason,
      cachedInputTokens: tokens.cachedInputTokens,
      cacheWriteTokens: tokens.cacheWriteTokens,
      creditCost: turnCreditCost,
    };
    await ctx.dbWriter.writeTokenMetadataOnly(messageId, {
      ...metadata,
      turnTiming: state.p.timing?.snapshot(),
      turnMeter,
    });
    ctx.dbWriter.emitTokensUpdated({
      ...metadata,
      turnMeter,
      messageId,
      totalTokens: tokens.inputTokens + tokens.outputTokens,
      timeToFirstToken: null,
      streamingTime: null,
    });
  }
  return { messageId, creditCost: turnCreditCost };
}
