/**
 * A run on the person's own subscription. The agent sends many model requests
 * inside one SDK request, so it measures them itself (native-run-meter.ts).
 * The pacing policy admits the run, one credit grant bounds the whole turn
 * and the measured usage is the charge.
 */

import "server-only";

import { eq, inArray } from "drizzle-orm";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { CoreTool } from "next-vibe/platforms/ai/tools-loader";

import type { UsageRequestType } from "@/credits/db";
import { creditHolds } from "@/credits/db";
import { nativeWalletRunKey } from "@/credits/native-wallet/identity";
import { CreditRepository } from "@/credits/repository";
import { CREDIT_VALUE_USD } from "@/products/constants";

import type { PacingRunKey } from "../../../../usage-policy/reservations";
import {
  type RequestHoldOutcome,
  TurnCreditHolds,
} from "../../../repository/billing/credit-holds";
import type {
  CreateRunMeter,
  RunMeter,
  RunMeterState,
  RunReservation,
  StepTokens,
} from "../../../repository/billing/run-meter";
import {
  AbortReason,
  StreamAbortError,
} from "../../../repository/run-state/constants";
import type { OpenUncensoredCharge } from "../../openuncensored/openuncensored";
import {
  checkNativeTurnAdmission,
  finishNativePacingReservation,
} from "./native-admission";
import { nativeQuotaProvider } from "./native-quota";
import {
  type NativeChunkResult,
  type NativeGrantStop,
  nativeRequestMinimumCredits,
  NativeRunGrant,
} from "./native-run-grant";
import {
  type NativeMeterReading,
  type NativeRunMeter,
  takeNativeWireCharge,
} from "./native-run-meter";

/** The meter of a run whose agent reports to `usage`. */
export function subscriptionRunMeter(usage: NativeRunMeter): CreateRunMeter {
  return (state) => new SubscriptionRunMeter(state, usage);
}

export class SubscriptionRunMeter implements RunMeter {
  readonly holds: TurnCreditHolds;
  /** One reservation for the turn, renewed as the measured usage climbs. */
  private grant: NativeRunGrant | null = null;
  private grantHoldIds: string[] = [];
  /** Set only while this run owns a durable reservation of its source. */
  private pacing: PacingRunKey | null = null;
  private measuredCharge?: Promise<OpenUncensoredCharge | null>;

  constructor(
    private readonly state: RunMeterState,
    private readonly usage: NativeRunMeter,
  ) {
    this.holds = new TurnCreditHolds(state);
  }

  async admit(): Promise<ErrorResponseType | null> {
    const admission = await checkNativeTurnAdmission(this.state.p);
    if (!admission.success) {
      return admission;
    }
    this.pacing = admission.data.reservation ?? null;
    this.usage.claudeAccount = admission.data.claudeAccount;
    return null;
  }

  measured(): NativeMeterReading {
    return this.usage.reading();
  }

  observeStep(usage: StepTokens): void {
    // Fixture replay has no agent events: a step's usage is the only report.
    this.usage.observeStepUsage(usage);
  }

  /**
   * A first chunk now, renewed under the pool lock as the agent reports
   * spend, never above what the turn can pay. A renewal the pool refuses, or
   * a ceiling that cannot pay another request, stops the agent.
   */
  async reserve({
    inputTokens,
    remainingCredits,
    turnCreditsRemaining,
  }: RunReservation): Promise<RequestHoldOutcome> {
    const { usage } = this;
    const { modelConfig, modelCost, ctx, maxToolCalls, t } = this.state.p;
    if (maxToolCalls) {
      usage.enforceStepLimit(maxToolCalls, () => {
        ctx.reachedTurnStepLimit = maxToolCalls;
      });
    }
    const onStop = (stop: NativeGrantStop): void =>
      this.stopAgent(stop, inputTokens);
    const execution = ctx.dbWriter.toolExecutionContext;
    const ownerUsage = execution.ownerUsageRun;
    // An own subscription (Codex, agy, Claude Code) spends quota, not money:
    // the pacing policy limits it, so the owner's credit limit per turn never
    // applies to its list value.
    const ownSubscription =
      nativeQuotaProvider(modelConfig.providerModel) !== null;
    const ownerTurnCap =
      ownerUsage && !ownSubscription && turnCreditsRemaining !== undefined
        ? turnCreditsRemaining * CREDIT_VALUE_USD
        : undefined;
    if (ownerTurnCap === 0) {
      return {
        kind: "failed",
        error: fail({
          message: t("errors.insufficientCredits"),
          errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
        }),
      };
    }
    if (ownerUsage) {
      ownerUsage.bindNativeMeter(() => usage.reading());
      await ownerUsage.noteNativeStarted(usage.claudeAccount);
    }
    const maxValueUsd =
      ownerTurnCap === undefined
        ? execution.nativeMaxValueUsd
        : Math.min(ownerTurnCap, execution.nativeMaxValueUsd ?? Infinity);
    if (
      maxValueUsd !== undefined &&
      Number.isFinite(maxValueUsd) &&
      maxValueUsd > 0
    ) {
      usage.enforceListValueLimit(maxValueUsd, () => {
        onStop({
          kind: "overrun",
          ceilingCredits: maxValueUsd / CREDIT_VALUE_USD,
          spentCredits: usage.reading().usd / CREDIT_VALUE_USD,
        });
      });
    }
    if (modelCost === 0) {
      return { kind: "granted", cap: { kind: "uncapped" } };
    }
    const ceiling = Math.max(
      0,
      Math.min(remainingCredits, turnCreditsRemaining ?? remainingCredits),
    );
    usage.setSpendCap(ceiling);
    const grant = new NativeRunGrant({
      meter: usage,
      ceiling,
      minimum: nativeRequestMinimumCredits(modelConfig, modelCost, inputTokens),
      reserve: (desired, minimum): Promise<NativeChunkResult> =>
        this.reserveChunk(desired, minimum),
      shrink: (keepCredits): Promise<number | null> =>
        this.shrinkGrant(keepCredits),
      onStop,
    });
    const outcome = await grant.start();
    if (outcome.kind === "granted") {
      this.grant = grant;
    }
    return outcome;
  }

  /**
   * The run cannot pay another request: record the budget stop, which finalize
   * shows like a stopped tool loop. The agent is asked to interrupt; past the
   * ceiling the stream is aborted too, so one that ignores the request cannot
   * keep spending. Either way the measured usage is billed.
   */
  private stopAgent(stop: NativeGrantStop, inputTokens: number): void {
    const { ctx, logger, modelConfig, threadId, streamAbortController } =
      this.state.p;
    ctx.creditBudgetStopped = true;
    ctx.creditBudgetNextStep = {
      inputTokens,
      requiredCredits:
        stop.kind === "overrun" ? stop.ceilingCredits : stop.requiredCredits,
      remainingCredits:
        stop.kind === "refused"
          ? stop.availableCredits
          : stop.kind === "ceiling"
            ? stop.remainingCredits
            : 0,
    };
    logger.info("[AI Stream] Native run credits exhausted - stopping the CLI", {
      model: modelConfig.id,
      threadId,
      ...stop,
    });
    if (stop.kind === "overrun" && !streamAbortController.signal.aborted) {
      streamAbortController.abort(
        new StreamAbortError(AbortReason.BUDGET_EXCEEDED),
      );
    }
  }

  private async reserveChunk(
    desired: number,
    minimum: number,
  ): Promise<NativeChunkResult> {
    const { ctx, model, modelConfig, user, locale, logger } = this.state.p;
    const execution = ctx.dbWriter.toolExecutionContext;
    const result = await CreditRepository.reserveModelRequest(
      {
        user,
        model,
        apiProvider: modelConfig.apiProvider,
        desired,
        minimum,
        continuingNativeRun: this.grant !== null,
        keepAlive: [...ctx.dbWriter.creditHoldIds],
        nativeRun:
          execution.ownerUsageRun?.actorId === user.id
            ? undefined
            : nativeWalletRunKey(execution, user),
      },
      logger,
      ctx.dbWriter.deps.creditsT,
      locale,
    );
    if (!result.success) {
      return {
        kind: "refused",
        outcome: { kind: "failed", error: result },
      };
    }
    const { holdId, granted, available, spendable, reserved } = result.data;
    if (holdId === null) {
      return {
        kind: "refused",
        outcome: {
          kind: "refused",
          reservationDecision: "no-hold",
          requiredCredits: minimum,
          availableCredits: available,
          spendable,
          reserved,
          activeHolderCount: result.data.activeHolderCount,
          freshHolderCount: result.data.freshHolderCount,
          freshHeldCredits: result.data.freshHeldCredits,
          holders: result.data.holders ?? [],
        },
      };
    }
    this.grantHoldIds.push(holdId);
    this.holds.track(holdId);
    logger.debug("[AI Stream] Native run credit grant", {
      model,
      desiredCredits: desired,
      grantedCredits: granted,
    });
    return { kind: "granted", granted };
  }

  /** Run after gateway validation and approval, before the route reserves its own credits. */
  wrapTool(tool: CoreTool): CoreTool {
    const { execute } = tool;
    if (!execute) {
      return tool;
    }
    return {
      ...tool,
      execute: async (input, options) => {
        const { t, streamAbortController } = this.state.p;
        const cancelled = (): boolean =>
          options.abortSignal?.aborted === true ||
          streamAbortController.signal.aborted;
        const declined = (): ReturnType<typeof fail> =>
          fail({
            message: t("errors.userDeclinedTool"),
            errorType: ErrorResponseTypes.BAD_REQUEST,
          });
        if (cancelled()) {
          return declined();
        }
        this.usage.noteGatewayToolStarted();
        const ready = this.grant
          ? await this.grant.startGatewayCall(options.toolCallId)
          : true;
        if (cancelled()) {
          if (!streamAbortController.signal.aborted) {
            await this.toolFinished(options.toolCallId, false);
          }
          return declined();
        }
        if (!ready) {
          return fail({
            message: t("errors.toolExecutionFailed"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        }
        return await execute(input, options);
      },
    };
  }

  async toolFinished(toolCallId: string, stopping: boolean): Promise<void> {
    await this.grant?.finishGatewayCall(
      toolCallId,
      stopping || this.state.p.streamAbortController.signal.aborted,
    );
  }

  /** Bills what the agent measured, finished or not. */
  charge(requestType: UsageRequestType): Promise<OpenUncensoredCharge | null> {
    this.measuredCharge ??= this.settle(requestType);
    return this.measuredCharge;
  }

  private async settle(
    requestType: UsageRequestType,
  ): Promise<OpenUncensoredCharge | null> {
    await this.usage.endLiveTurn();
    const reserved = await this.grant?.settle();
    await this.finishPacing();
    const measured = this.usage.liveCredits();
    if (reserved !== undefined && reserved + 1e-9 < measured) {
      const { logger, model, threadId } = this.state.p;
      logger.warn(
        "[AI Stream] Native run usage exceeded its final reservation",
        {
          model,
          threadId,
          measuredCredits: measured,
          reservedCredits: reserved,
          uncollectedCredits: measured - reserved,
        },
      );
    }
    return takeNativeWireCharge(this.usage, requestType, reserved);
  }

  async finish(): Promise<void> {
    // A renewal still in flight must not leave a hold behind.
    await this.grant?.close();
    this.grant = null;
    await this.holds.releaseAll();
    await this.finishPacing();
  }

  private async finishPacing(): Promise<void> {
    if (!this.pacing) {
      return;
    }
    const { logger, locale } = this.state.p;
    await this.usage.endLiveTurn();
    const reading = this.usage.reading();
    const persisted = await finishNativePacingReservation(
      this.pacing,
      this.usage.hasLiveTurn && reading.requestCount === 0 ? null : reading,
      locale,
      logger,
    );
    if (persisted) {
      this.pacing = null;
    }
  }

  /** Only decreases the parent's own holds, atomically across all chunks. */
  private async shrinkGrant(keepCredits: number): Promise<number | null> {
    const { logger } = this.state.p;
    try {
      const result = await db.transaction(async (tx) => {
        const now = new Date();
        // Lock in id order like every other multi-hold write (keepalive,
        // reservation, settlement), then keep the oldest holds first.
        const locked = await tx
          .select({
            id: creditHolds.id,
            amount: creditHolds.amount,
            expiresAt: creditHolds.expiresAt,
            createdAt: creditHolds.createdAt,
          })
          .from(creditHolds)
          .where(inArray(creditHolds.id, this.grantHoldIds))
          .orderBy(creditHolds.id)
          .for("update");
        const rows = locked.toSorted(
          (a, b) =>
            a.createdAt.getTime() - b.createdAt.getTime() ||
            (a.id < b.id ? -1 : 1),
        );
        let retained = 0;
        const released = new Set(this.grantHoldIds);
        for (const { id, amount, expiresAt } of rows) {
          const keep = Math.min(amount, keepCredits - retained);
          if (keep <= 0 || expiresAt <= now) {
            continue;
          }
          if (keep + 1e-9 < amount) {
            await tx
              .update(creditHolds)
              .set({ amount: keep })
              .where(eq(creditHolds.id, id));
          }
          released.delete(id);
          retained += keep;
        }
        if (released.size > 0) {
          await tx
            .delete(creditHolds)
            .where(inArray(creditHolds.id, [...released]));
        }
        return { retained, released };
      });
      this.holds.forget(result.released);
      this.grantHoldIds = this.grantHoldIds.filter(
        (id) => !result.released.has(id),
      );
      return result.retained;
    } catch (error) {
      logger.error(
        "[AI Stream] Failed to resize native run credit holds before a gateway call",
        parseError(error),
      );
      return null;
    }
  }
}
