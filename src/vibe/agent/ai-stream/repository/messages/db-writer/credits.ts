/**
 * Credits - DB deduction + running total tracking for the db-writer.
 * MessageDbWriter.deductAndEmitCredits delegates here; tool and compacting
 * modules call it directly.
 */

import "server-only";

import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";

import type { ChargeWaiver } from "@/credits/charge-waiver";
import type {
  UsageAttribution,
  UsageCacheTokens,
  UsageUpstreamCost,
} from "@/credits/db";
import { nativeWalletRunKey } from "@/credits/native-wallet/identity";
import { CREDIT_VALUE_USD } from "@/products/constants";

import {
  ApiProvider,
  getProviderMarkupFactor,
} from "../../../../models/models";
import type { UsageTokens } from "../../../../usage-meter/measurement";
import { isOwnerMetered } from "../../../../usage-meter/policy";
import { AgentUsageMeterRepository } from "../../../../usage-meter/repository";
import type { OwnerUsageRun } from "../../../../usage-meter/stream-meter";
import type { ChatModelId } from "../../../models";
import type {
  AudioVisionModelId,
  ImageVisionModelId,
  VideoVisionModelId,
} from "../../../vision-models";
import { type RecordedCharge, wasTakenOver } from "../../run-state/turn-record";
import type { DbWriterState } from "./shared";

/** Params for deductAndEmitCredits - model usage or tool usage. */
export type DeductAndEmitCreditsParams = (
  | {
      user: JwtPayloadType;
      amount: number;
      feature: string;
      type: "model";
      model:
        | ChatModelId
        | ImageVisionModelId
        | VideoVisionModelId
        | AudioVisionModelId;
      /** Real upstream cost behind this charge, stored on the ledger rows. */
      upstreamCost?: UsageUpstreamCost;
      tokenUsage?: UsageCacheTokens;
      /** Complete token usage for the list tariff when settling outside the step tracker. */
      meterTokens?: UsageTokens;
      /** The delivered assistant message that receives the turn's usage. */
      assistantMessageId?: string | null;
      apiProvider?: UsageAttribution["apiProvider"];
      turnBudget?: {
        startingCredits: number;
        trackedModelSteps: number;
        settlement: "completed-turn" | "ended-early";
        lastStepOutputTokenLimit: number | null;
        totalInputTokens: number;
        totalOutputTokens: number;
        taskModelAdmission?: {
          completedModelSteps: number;
          accruedModelCredits: number;
        };
      };
      /**
       * This charge bills the turn's model requests: it settles (deletes)
       * the turn's live credit holds in the same transaction as the debit.
       */
      settlesTurnHolds?: boolean;
      /** Books this charge once, whichever server gets to it first. */
      recordedCharge?: RecordedCharge;
      /**
       * Holds of a request outside the turn's own list (a compaction
       * summary) that this charge bills: deleted inside the same debit.
       */
      settlesHoldIds?: readonly string[];
      /**
       * Nobody pays this charge: the ledger row costs 0 and keeps the
       * provider's cost and this reason. Owner runs still meter what they used.
       */
      waived?: ChargeWaiver;
      /** Provider request/generation ID(s) for matching provider dashboard charges. */
      providerJob?: {
        providerJobId?: string;
        providerJobIds?: string[];
      };
    }
  | {
      user: JwtPayloadType;
      amount: number;
      feature: string;
      type: "tool";
      model: ChatModelId | undefined;
    }
) & {
  meterChargeKey?: string;
  meterMessageId?: string;
};

/**
 * Background-task streams (cronTaskId) log every billed step to the task spend
 * ledger and check run limits + budget caps right away. A breach aborts the
 * stream before the next billed step. Interactive chat has no cronTaskId and
 * skips this entirely.
 */
async function guardTaskStep(
  w: DbWriterState,
  params: DeductAndEmitCreditsParams,
  budgetCredits = params.amount,
): Promise<void> {
  const taskId = w.toolExecutionContext.cronTaskId;
  if (!taskId) {
    return;
  }
  const { TaskGuard } = await import("next-vibe/tasks/watchdog/guard");
  const { SpendKind } = await import("next-vibe/tasks/watchdog/enum");
  const verdict = await TaskGuard.afterBilledStep(
    {
      taskId,
      threadId: w.lastThreadId,
      kind: params.type === "model" ? SpendKind.MODEL : SpendKind.TOOL,
      amount: budgetCredits,
    },
    w.deps.logger,
  );
  if (!verdict.ok) {
    w.deps.logger.warn(
      "[MessageDbWriter] Task guard tripped - stopping stream",
      {
        taskId,
        threadId: w.lastThreadId,
        abortReason: verdict.abortReason,
        incidentType: verdict.incidentType,
        reason: verdict.reason,
        streamFailureEvidence: {
          chargeKind: params.type,
          billedStepCredits: budgetCredits,
          modelRequestsInCharge:
            params.type === "model"
              ? (params.turnBudget?.trackedModelSteps ?? null)
              : null,
          modelChargeSettlement:
            params.type === "model"
              ? (params.turnBudget?.settlement ?? null)
              : null,
          model: params.model ?? null,
          apiProvider:
            params.type === "model" ? (params.apiProvider ?? null) : null,
          billingBasis:
            params.type === "model"
              ? (params.upstreamCost?.billingBasis ?? null)
              : null,
          taskModelAdmission:
            params.type === "model"
              ? (params.turnBudget?.taskModelAdmission ?? null)
              : null,
          cancelHandlerRegistered: w.onTaskGuardTripped !== null,
          streamAlreadyAborted: w.toolExecutionContext.abortSignal.aborted,
        },
      },
    );
    w.onTaskGuardTripped?.(verdict.abortReason, verdict.reason);
  }
}

/** Pause before the single deduction retry */
const BILLING_RETRY_DELAY_MS = 250;

/** Price and persist the charge without touching a wallet or its allowance. */
async function meterOwnerCharge(
  w: DbWriterState,
  run: OwnerUsageRun,
  params: DeductAndEmitCreditsParams,
): Promise<void> {
  const modelCharge = params.type === "model" ? params : undefined;
  const messageId = params.meterMessageId ?? w.lastAssistantMessageId;
  const providerRequestIds =
    modelCharge?.providerJob?.providerJobIds ??
    (modelCharge?.providerJob?.providerJobId
      ? [modelCharge.providerJob.providerJobId]
      : undefined);
  const mainTurn = modelCharge?.turnBudget !== undefined;
  const measured = await run.measure({
    modelId: params.model ?? null,
    provider: modelCharge?.apiProvider ?? null,
    providerRequestIds,
    requestCount: modelCharge?.turnBudget?.trackedModelSteps,
    upstreamCost: modelCharge?.upstreamCost,
    tokens:
      modelCharge?.meterTokens ??
      (modelCharge?.turnBudget
        ? {
            inputTokens: modelCharge.turnBudget.totalInputTokens,
            outputTokens: modelCharge.turnBudget.totalOutputTokens,
            cachedInputTokens: modelCharge.tokenUsage?.cachedInputTokens ?? 0,
            cacheWriteTokens: modelCharge.tokenUsage?.cacheWriteTokens ?? 0,
          }
        : undefined),
    settlement:
      modelCharge?.turnBudget?.settlement ??
      (modelCharge?.settlesTurnHolds ? "ended-early" : "nested"),
    listedCredits: params.amount,
    mainTurn,
  });
  const result = await AgentUsageMeterRepository.record({
    runId: run.runId,
    actorId: run.actorId,
    chargeKey:
      params.meterChargeKey ??
      (mainTurn
        ? "turn"
        : [
            params.type,
            params.feature,
            modelCharge?.apiProvider,
            ...(providerRequestIds ?? []),
            params.meterMessageId ?? w.toolExecutionContext.callerToolCallId,
          ]
            .filter(Boolean)
            .join(":")),
    threadId: w.lastThreadId,
    messageId: w.deps.isIncognito ? null : messageId,
    feature: params.feature,
    modelId: params.model ?? null,
    measurement: measured,
  });
  if (messageId && w.lastThreadId) {
    w.deps.wsEmit("tokens-updated", {
      urlPathParams: { threadId: w.lastThreadId },
      responseData: {
        messages: [
          { id: messageId, metadata: { usageMeter: result.metadata } },
        ],
      },
    });
  }
  if (result.inserted) {
    const budgetCredits = run.noteBudgetCharge(measured);
    await guardTaskStep(w, params, budgetCredits);
  }
}

/** What a charge cost us by the route's list price, when nothing measured it. */
export function listedUpstreamCost(
  credits: number,
  apiProvider: UsageAttribution["apiProvider"] | undefined,
): UsageUpstreamCost {
  return {
    upstreamCostUsd: 0,
    // Gab bills a flat plan, no single request.
    fallbackCostUsd:
      apiProvider && apiProvider !== ApiProvider.GAB_AI
        ? (credits * CREDIT_VALUE_USD) / getProviderMarkupFactor(apiProvider)
        : 0,
    upstreamProvider: null,
    billingBasis: "token_price",
  };
}

/** The cost a waived charge books: the measured one, else the route's price. */
function waivedCost(
  measured: UsageUpstreamCost | undefined,
  charge: { amount: number; apiProvider?: UsageAttribution["apiProvider"] },
  waived: ChargeWaiver,
): UsageUpstreamCost {
  return {
    ...(measured ?? listedUpstreamCost(charge.amount, charge.apiProvider)),
    waived,
  };
}

/**
 * Deduct credits in DB (one retry). On final failure the writer is marked
 * billingFailed and the owning stream is aborted — fail closed.
 */
export async function deductAndEmitCredits(
  w: DbWriterState,
  params: DeductAndEmitCreditsParams,
): Promise<number | null> {
  // Taken once: the retry below settles the same holds (already deleted
  // holds are a no-op), and a later charge never re-settles them.
  const holdIds =
    params.type === "model"
      ? [
          ...(params.settlesTurnHolds ? w.creditHoldIds.splice(0) : []),
          ...(params.settlesHoldIds ?? []),
        ]
      : [];
  const { CreditRepository } = await import("@/credits/repository");

  // A background summary bills at use (compacting/background-summary.ts):
  // the charge is kept as it would run, without its holds, and the turn that
  // uses the summary replays it. The summary's own hold ends here.
  if (w.deferredCharges) {
    await CreditRepository.releaseCreditHolds(holdIds, w.deps.logger);
    w.deferredCharges.push(
      params.type === "model"
        ? { ...params, settlesTurnHolds: false, settlesHoldIds: undefined }
        : params,
    );
    return null;
  }

  const execution = w.toolExecutionContext;
  const executionLoad =
    execution.relayReceiver ||
    execution.remoteHttpDispatch ||
    execution.remoteOriginInstanceId
      ? "inbound-remote"
      : "local";
  const run = execution.ownerUsageRun;
  if (
    run &&
    run.actorId === params.user.id &&
    isOwnerMetered(params.user, executionLoad)
  ) {
    try {
      await meterOwnerCharge(w, run, params);
      return 0;
    } catch (error) {
      w.billingFailed = true;
      w.deps.logger.error("[MessageDbWriter] Could not persist owner usage", {
        runId: run.runId,
        feature: params.feature,
        error: parseError(error),
      });
      w.onBillingFailed?.();
      return null;
    } finally {
      await CreditRepository.releaseCreditHolds(holdIds, w.deps.logger);
    }
  }

  const nativeRun =
    params.type === "model" &&
    params.turnBudget &&
    params.settlesTurnHolds &&
    !w.deps.isIncognito &&
    (params.apiProvider === ApiProvider.NATIVE_AGENT ||
      params.apiProvider === ApiProvider.CLAUDE_CODE)
      ? nativeWalletRunKey(execution, params.user)
      : undefined;
  if (params.amount <= 0 && !nativeRun) {
    await CreditRepository.releaseCreditHolds(holdIds, w.deps.logger);
    // Free steps still count toward a task's turn / tool-call ceilings.
    await guardTaskStep(w, params);
    return 0;
  }

  // One id for both attempts: the first may have committed before it failed,
  // and a charge both could not place is settled later under the same id.
  const recordedCharge =
    params.type === "model" ? params.recordedCharge : undefined;
  if (
    recordedCharge &&
    (await wasTakenOver(recordedCharge.threadId, recordedCharge.id))
  ) {
    await CreditRepository.releaseCreditHolds(holdIds, w.deps.logger);
    return 0;
  }
  const chargeId = recordedCharge?.id ?? crypto.randomUUID();
  const firstAttemptAt = new Date();
  const deduct = (
    attemptedSince?: Date,
  ): ReturnType<typeof CreditRepository.deductCreditsForFeature> =>
    params.type === "model"
      ? CreditRepository.deductCreditsForModelUsage(
          params.user,
          params.amount,
          params.model,
          w.deps.logger,
          w.deps.creditsT,
          w.deps.locale,
          params.waived
            ? waivedCost(params.upstreamCost, params, params.waived)
            : params.upstreamCost,
          params.apiProvider,
          params.tokenUsage,
          params.providerJob,
          holdIds,
          nativeRun,
          undefined,
          executionLoad,
          !w.deps.isIncognito &&
            params.assistantMessageId &&
            w.runMessages.get(params.assistantMessageId)?.landed !== false
            ? params.assistantMessageId
            : undefined,
          { id: chargeId, attemptedSince },
        )
      : CreditRepository.deductCreditsForFeature(
          params.user,
          params.amount,
          params.feature,
          w.deps.logger,
          w.deps.creditsT,
          w.deps.locale,
          undefined,
          undefined,
          undefined,
          undefined,
          executionLoad,
        );

  // One retry absorbs transient DB failures (pool hiccup, lock timeout).
  let deductResult = await deduct(recordedCharge?.attemptedSince);
  const firstDeductionError = deductResult.success
    ? null
    : deductResult.errorType.errorKey;
  const retriedDeduction =
    firstDeductionError !== null &&
    firstDeductionError !== ErrorResponseTypes.NOT_FOUND.errorKey;
  if (retriedDeduction) {
    await new Promise<void>((resolve) => {
      setTimeout(resolve, BILLING_RETRY_DELAY_MS);
    });
    deductResult = await deduct(
      recordedCharge?.attemptedSince ?? firstAttemptAt,
    );
  }

  if (deductResult.success) {
    const deducted = deductResult.data.deducted ?? params.amount;
    const charged = deductResult.data.charged;
    if (
      nativeRun &&
      deductResult.data &&
      "replayed" in deductResult.data &&
      deductResult.data.replayed
    ) {
      if (retriedDeduction) {
        w.totalCreditsDeducted += deducted;
        w.totalCreditsCharged += charged;
      }
      return charged;
    }
    if (
      params.type === "model" &&
      !params.waived &&
      deducted + 1e-9 < params.amount
    ) {
      // Provider usage is already incurred. Output is never capped by the
      // balance (StreamLoop.stepOutputBudget), so a reply can cost more than
      // the wallet holds: the debit takes it to 0 and the rest is a counted
      // outcome with its amount, model and route (Max 2026-12-11).
      const turnBudget = params.turnBudget;
      const creditsDeductedBeforeCharge = w.totalCreditsDeducted;
      w.deps.logger.info(OperationalOutcome.MODEL_CHARGE_OVER_BALANCE, {
        model: params.model,
        apiProvider: params.apiProvider,
        threadId: w.lastThreadId,
        requestedCredits: params.amount,
        deductedCredits: deducted,
        shortfallCredits: params.amount - deducted,
        creditsDeductedBeforeCharge,
        turnBudget,
        balanceEvidence: {
          settlesTurnHolds: params.settlesTurnHolds ?? false,
          submittedHoldCount: holdIds.length,
          retriedDeduction,
          firstDeductionError,
          billingLedgerMessageId: deductResult.data?.messageId ?? null,
          ledgerReportedPartial: deductResult.data?.partialDeduction ?? null,
          billingBasis: params.upstreamCost?.billingBasis ?? "listed-price",
          upstreamCostUsd: params.upstreamCost?.upstreamCostUsd ?? null,
          fallbackCostUsd: params.upstreamCost?.fallbackCostUsd ?? null,
          cachedInputTokens: params.tokenUsage?.cachedInputTokens ?? null,
          cacheWriteTokens: params.tokenUsage?.cacheWriteTokens ?? null,
          providerRequestCount:
            params.providerJob?.providerJobIds?.length ??
            (params.providerJob?.providerJobId ? 1 : 0),
          providerRequestIds: (
            params.providerJob?.providerJobIds ??
            (params.providerJob?.providerJobId
              ? [params.providerJob.providerJobId]
              : [])
          )
            .filter((id) => /^[\w.:-]{1,128}$/.test(id))
            .slice(-4),
        },
        ...(turnBudget
          ? {
              chargeExceedsTurnBudget:
                creditsDeductedBeforeCharge + params.amount >
                turnBudget.startingCredits + 1e-9,
              // The capped debit took everything left, so whatever the turn
              // started with and neither this turn nor this charge used was
              // spent elsewhere while it ran (a parallel turn, a tool or
              // memory charge on the same wallet). 2026-11-27: 13 of 28.2
              // went to two other requests at the same second.
              spentElsewhereDuringTurn:
                Math.round(
                  (turnBudget.startingCredits -
                    creditsDeductedBeforeCharge -
                    deducted) *
                    100,
                ) / 100,
            }
          : {}),
      });
    }
    w.totalCreditsDeducted += deducted;
    w.totalCreditsCharged += charged;
    // A waived charge spends nothing of the task's budget.
    await guardTaskStep(
      w,
      params,
      params.type === "model" && params.waived ? 0 : params.amount,
    );
    return charged;
  }

  // The failed debit did not delete the holds it was to settle, and they
  // already left creditHoldIds (the loop's releaseAll no longer sees them):
  // free them now or they block the pool until they expire.
  await CreditRepository.releaseCreditHolds(holdIds, w.deps.logger);

  // Fail closed: an unbilled turn must not become a free loop. The output
  // already streamed cannot be recalled, so stop the stream before any
  // further billed step/tool. A model charge the database could not take is
  // kept under `chargeId` and settled once it answers (kept-charge.ts).
  w.billingFailed = true;
  const missingAccount =
    deductResult.errorType.errorKey === ErrorResponseTypes.NOT_FOUND.errorKey;
  w.deps.logger.error(
    missingAccount
      ? "[MessageDbWriter] Credit deduction refused for a missing account, stopping stream"
      : "[MessageDbWriter] Credit deduction failed after retry — stopping stream (fail closed)",
    {
      amount: params.amount,
      ...(params.type === "model" && !missingAccount ? { chargeId } : {}),
      feature: params.feature,
      type: params.type,
      model: params.type === "model" ? params.model : (params.model ?? null),
      ...(!missingAccount && {
        userId: params.user.isPublic ? null : params.user.id,
        leadId: params.user.leadId,
        threadId: w.lastThreadId,
        messageId: w.lastAssistantMessageId,
      }),
      totalCreditsDeductedSoFar: w.totalCreditsDeducted,
      firstDeductionError,
      error: deductResult.message,
      errorType: deductResult.errorType?.errorKey ?? null,
    },
  );
  w.onBillingFailed?.();
  return null;
}
