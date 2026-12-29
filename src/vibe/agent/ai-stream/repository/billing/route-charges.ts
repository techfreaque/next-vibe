/** What each route a turn used is charged for. */

import "server-only";

import type { ChargeWaiver } from "@/credits/charge-waiver";
import type { UsageUpstreamCost } from "@/credits/db";
import { toLedgerCredits } from "@/credits/precision";

import { mergeProviderJobIds } from "../../../media/shared/provider-job-id";
import type { OpenUncensoredCharge } from "../../providers/openuncensored/openuncensored";
import type { RouteFailoverCharge } from "../../providers/routing/route-failover";
import type { StreamLoopState } from "../loop/state";
import { TokenAccumulator, type TokenCounters } from "./token-accumulator";
import type { TurnMeterMetadata } from "./turn-meter";

/**
 * The requests a mid-stream route failover sent to the model's next route:
 * from the wire charge (OpenUncensored), else from the step-billed model
 * (NanoGPT).
 */
export async function routeFailoverCharges(
  state: StreamLoopState,
  wireCharge: OpenUncensoredCharge | null,
): Promise<RouteFailoverCharge[]> {
  return (
    wireCharge?.failoverCharges ??
    (await state.takeRouteFailoverCharges?.()) ??
    []
  );
}

/** Credits of the requests a mid-stream route failover sent to the next route. */
export function routeFailoverCredits(
  charges: readonly RouteChargeRow[],
): number {
  const credits = charges.reduce((sum, charge) => sum + charge.credits, 0);
  return toLedgerCredits(credits);
}

/** A charge row of the turn billed to a route other than the turn's own. */
export type RouteChargeRow = Pick<
  RouteFailoverCharge,
  "apiProvider" | "credits" | "tokenUsage" | "providerJob"
> & { upstreamCost?: UsageUpstreamCost };

/**
 * One charge row per request a mid-stream route failover sent to the model's
 * next route (route-failover.ts), and one per route a refusal failover moved
 * the turn off (splitServedRoutes), with that route's provider: each
 * provider is billed for what it served. Runs after the turn's own charge,
 * which settles the turn's credit holds.
 */
export async function deductRouteFailoverCharges(
  state: StreamLoopState,
  charges: readonly RouteChargeRow[],
  assistantMessageId: string | null,
  waived: ChargeWaiver | undefined,
): Promise<number> {
  const { ctx, model, user } = state.p;
  let charged = 0;
  for (const [index, charge] of charges.entries()) {
    await ctx.dbWriter.deductAndEmitCredits({
      onSettled: (debit) => {
        charged += debit;
      },
      user,
      amount: charge.credits,
      feature: model,
      type: "model",
      model,
      assistantMessageId,
      tokenUsage: charge.tokenUsage,
      upstreamCost: charge.upstreamCost,
      apiProvider: charge.apiProvider,
      providerJob: charge.providerJob,
      waived,
      meterChargeKey: `failover:${index}`,
    });
  }
  return charged;
}

/** A turn's finished steps split by the route that served them. */
interface ServedRouteSplit {
  /** One row per earlier route that finished steps, oldest first. */
  readonly charges: RouteChargeRow[];
  /** The steps the turn's current route (state.p.modelConfig) served. */
  readonly remainder: TokenCounters;
  /** Provider request ids of the current route's requests. */
  readonly providerJobIds: string[];
}

type ServedRouteState = Pick<StreamLoopState, "servedRouteSwitches"> & {
  p: Pick<StreamLoopState["p"], "ctx" | "modelConfig">;
};

/**
 * A refusal failover (route-refusal-failover.ts) moves the rest of a turn to
 * the model's next route. The steps finished before each switch were served
 * and priced by the route the turn left: they become that route's own charge
 * row, and the turn's own row keeps only what its current route served.
 * null when no switch happened after a finished step (one row, as before).
 */
export function splitServedRoutes(
  state: ServedRouteState,
): ServedRouteSplit | null {
  const switches = state.servedRouteSwitches ?? [];
  const { ctx } = state.p;
  const charges: RouteChargeRow[] = [];
  let base = TokenAccumulator.emptyCounters();
  let jobStart = 0;
  for (const routeSwitch of switches) {
    const served = TokenAccumulator.since(routeSwitch.counters, base);
    if (served.tokenStepCount > 0) {
      const tokens = TokenAccumulator.billableTokens(served);
      const charge = TokenAccumulator.resolveCharge(
        served,
        routeSwitch.modelConfig,
        tokens,
      );
      charges.push({
        apiProvider: routeSwitch.modelConfig.apiProvider,
        credits: charge.credits,
        upstreamCost: charge.upstreamCost,
        tokenUsage: {
          cachedInputTokens: tokens.cachedInputTokens,
          cacheWriteTokens: tokens.cacheWriteTokens,
        },
        providerJob: mergeProviderJobIds(
          ctx.providerJobIds.slice(jobStart, routeSwitch.providerJobCount),
        ),
      });
    }
    base = routeSwitch.counters;
    jobStart = routeSwitch.providerJobCount;
  }
  if (charges.length === 0) {
    return null;
  }
  return {
    charges,
    remainder: TokenAccumulator.since(ctx, base),
    providerJobIds: ctx.providerJobIds.slice(jobStart),
  };
}

/** Price admitted work with the same route split used by settlement. */
export function accruedModelCreditsForTask(state: ServedRouteState): number {
  const { ctx, modelConfig } = state.p;
  if (ctx.tokensBilled) {
    return 0;
  }
  const split = splitServedRoutes(state);
  const currentCredits = TokenAccumulator.spentCredits(
    split?.remainder ?? ctx,
    modelConfig,
  );
  return currentCredits + routeFailoverCredits(split?.charges ?? []);
}

/**
 * The turn's model debit carries its request timing (route per attempt,
 * first output) on the ledger row: the only latency record an incognito
 * turn keeps.
 */
export function withTurnTiming(
  upstreamCost: UsageUpstreamCost | undefined,
  state: StreamLoopState,
  turnMeter: TurnMeterMetadata,
): UsageUpstreamCost | undefined {
  const timing = state.p.timing;
  return upstreamCost
    ? {
        ...upstreamCost,
        ...(timing ? { turnTiming: timing.ledgerSummary() } : {}),
        turnMeter,
      }
    : upstreamCost;
}

/** Credits of the turn's current route: 0 when it finished no step. */
export function remainderCharge(
  state: StreamLoopState,
  split: ServedRouteSplit,
): ReturnType<typeof TokenAccumulator.resolveCharge> {
  if (split.remainder.tokenStepCount === 0) {
    return { credits: 0, upstreamCost: undefined };
  }
  return TokenAccumulator.resolveCharge(
    split.remainder,
    state.p.modelConfig,
    TokenAccumulator.billableTokens(split.remainder),
  );
}
