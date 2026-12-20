/**
 * The turn meter: the credits a turn has spent so far, as the live turn
 * credit limit reads it, and its check against what the turn is charged.
 *
 * prod 2026-12-19 T-159: the meter priced OpenUncensored steps at another
 * route's tariff while settlement billed the wire receipt ("paused after
 * 52.7 credits", charged 33.6). Nothing compared the two, so only a user
 * ticket showed it. Every settlement now stores the meter next to the
 * charge and logs an error when they differ by more than rounding.
 */

import { REFUSAL_DETAIL_LOG_KEY } from "next-vibe/logger/refusal-detail";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CREDIT_DECIMAL_PLACES, toLedgerCredits } from "@/credits/precision";

import { settledBudgetCredits } from "../../../usage-meter/budget";
import type { ChatModelOption } from "../../models";
import { TokenAccumulator, type TokenCounters } from "./token-accumulator";

/** Individual requests and settlement rows can land on adjacent ledger units. */
const LEDGER_UNIT = 10 ** -CREDIT_DECIMAL_PLACES;

/** The counters the meter reads. */
export type TurnMeterCounters = TokenCounters & {
  dbWriter: Parameters<typeof settledBudgetCredits>[0];
  turnCreditOffset: number;
};

/** What a settled turn stores next to its timing. */
export interface TurnMeterMetadata {
  /** The meter at settlement: what the turn credit limit compared against. */
  turnCreditsUsed: number;
  /** The same span as the ledger charges it (tools, compacting and model). */
  turnCreditsCharged: number;
  /** The turn's credit limit; null when none was set. */
  turnCreditLimit: number | null;
  /** The debit includes work before a queued message reset the live limit. */
  includesEarlierTurns?: true;
}

/**
 * Credits this turn has spent so far: tools and compacting (deducted as they
 * run) plus the model steps' charge and the finished mid-stream route
 * failover requests (both billed at turn end). The one formula the turn
 * credit limit and the settlement check both read.
 */
export function turnCreditsUsed(
  ctx: TurnMeterCounters,
  modelConfig: ChatModelOption,
  /** Finished route-failover requests, billed as their own rows. */
  failoverCredits: number,
  stepCredits = TokenAccumulator.spentCredits(ctx, modelConfig),
): number {
  return (
    settledBudgetCredits(ctx.dbWriter) +
    stepCredits +
    failoverCredits -
    ctx.turnCreditOffset
  );
}

/**
 * Read the meter at settlement, before the model charge is deducted, and
 * compare its model part with the model credits the turn is charged (before
 * any empty-answer markup waiver or balance cap, which are separate,
 * logged outcomes). A difference beyond rounding is an error with both
 * values and the route.
 */
export function settleTurnMeter(params: {
  ctx: TurnMeterCounters;
  modelConfig: ChatModelOption;
  turnCreditLimit: number | undefined;
  logger: EndpointLogger;
  model: string;
  threadId: string | null;
  settlement: "completed-turn" | "ended-early";
  /** Model credits of every charge row of the turn (own row + other routes). */
  chargedModelCredits: number;
  /** A user stop may settle the current request without a metered step. */
  userStoppedCredits?: number;
  /**
   * Mid-stream route failover requests of the turn: billed as their own rows
   * and counted by the live meter, outside the step counters.
   */
  meterFailoverCredits: number;
  /** Finished steps priced on the routes that actually served them. */
  meterStepCredits?: number;
  /** Provider requests priced into those rows. */
  pricedRequests: number;
  /** Charge rows the model credits are split into. */
  chargeRows: number;
  billingBasis: string | null;
  wireReceipt: boolean;
  /** A native CLI turn: its own meter, not the step counters. */
  nativeMeter: boolean;
}): TurnMeterMetadata {
  const { ctx, modelConfig } = params;
  const meterModelCredits =
    (params.meterStepCredits ??
      TokenAccumulator.spentCredits(ctx, modelConfig)) +
    params.meterFailoverCredits;
  const before = settledBudgetCredits(ctx.dbWriter) - ctx.turnCreditOffset;
  const reading: TurnMeterMetadata = {
    turnCreditsUsed: toLedgerCredits(before + meterModelCredits),
    turnCreditsCharged: toLedgerCredits(before + params.chargedModelCredits),
    ...(ctx.turnCreditOffset > 0 && { includesEarlierTurns: true }),
    turnCreditLimit:
      params.turnCreditLimit !== undefined && params.turnCreditLimit > 0
        ? params.turnCreditLimit
        : null,
  };
  const tolerance =
    LEDGER_UNIT *
    (Math.max(1, params.pricedRequests) + Math.max(1, params.chargeRows));
  const userStoppedCredits = params.userStoppedCredits ?? 0;
  const drift =
    meterModelCredits - (params.chargedModelCredits - userStoppedCredits);
  // The limit reads the meter only between AI SDK steps: a turn whose steps
  // never reached the counters (one request without onStepFinish, a native
  // CLI turn with its own meter) had no meter reading to drift.
  const meterWasRead = ctx.tokenStepCount > 0 && !params.nativeMeter;
  if (meterWasRead && Math.abs(drift) > tolerance + 1e-9) {
    params.logger.error(
      "[AI Stream] Turn meter disagrees with the turn charge",
      {
        model: params.model,
        apiProvider: modelConfig.apiProvider,
        settlement: params.settlement,
        billingBasis: params.billingBasis,
        wireReceipt: params.wireReceipt,
        direction: drift > 0 ? "meter-above-charge" : "meter-below-charge",
        [REFUSAL_DETAIL_LOG_KEY]: {
          threadId: params.threadId,
          providerModel: modelConfig.providerModel,
          meterModelCredits: toLedgerCredits(meterModelCredits),
          chargedModelCredits: toLedgerCredits(params.chargedModelCredits),
          ...(userStoppedCredits > 0 && {
            userStoppedCredits: toLedgerCredits(userStoppedCredits),
          }),
          driftCredits: toLedgerCredits(drift),
          toleranceCredits: toLedgerCredits(tolerance),
          pricedRequests: params.pricedRequests,
          chargeRows: params.chargeRows,
          steps: ctx.tokenStepCount,
          upstreamCostSteps: ctx.upstreamCostSteps,
          upstreamCostMissingSteps: ctx.upstreamCostMissingSteps,
          ...reading,
        },
      },
    );
  }
  return reading;
}
