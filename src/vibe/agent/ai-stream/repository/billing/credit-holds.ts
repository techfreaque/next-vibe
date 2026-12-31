/**
 * Per-request credit holds for the turn loop.
 *
 * A turn bills its model usage once, at the end. Before holds, each request
 * was bounded only by the balance at turn start minus this turn's own spend,
 * so requests running against one pool at the same time (parallel turns,
 * sub-agents, a second tab) each saw the whole balance and the later
 * settlement was capped: an under-charge (prod 2026-11-27, threads 9924860c
 * and bdf189b9 of one free pool settled 13 + 26 credits against 27.54).
 *
 * Every provider call of the turn now reserves its worst-case cost first
 * (CreditRepository.reserveModelRequest: pool-wide, under the pool's lock,
 * counting every live hold). A grant below the request's minimum refuses it
 * (402 on the first request, end of the loop on a later one); a smaller grant
 * never caps the request's output (StreamLoop.stepOutputBudget). The next request
 * settles the previous hold to that request's actual cost, the turn's model
 * charge deletes the turn's holds inside its debit (settlesTurnHolds), and
 * the loop releases whatever is left when it exits.
 */

import "server-only";

import type { ErrorResponseType } from "next-vibe/core/route/response.schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import { ceilLedgerCredits } from "@/credits/precision";
import {
  CREDIT_HOLD_KEEPALIVE_MS,
  type CreditHoldHolder,
  CreditRepository,
} from "@/credits/repository";

import { upstreamCostToCredits } from "../../../models/models";
import type { ChatModelOption } from "../../models";
import type { StreamLoopState } from "../loop/state";
import {
  computeOutputCap,
  initialChatAdmissionCeiling,
  type OutputCap,
} from "./output-cost-cap";
import { stepOutputTokenLimit } from "./output-token-limit";
import { accruedModelCreditsForTask } from "./route-charges";
import {
  minAffordableOutputTokens,
  worstCaseInputCredits,
  worstCaseOutputCredits,
  worstCaseOutputTokenCost,
} from "./step-price";

/** An output cap the request can run with. */
export type AffordableCap = Exclude<OutputCap, { kind: "unaffordable" }>;

/**
 * Streamed characters per output token when sizing a request's hold at its
 * tool phase: deliberately low (real text is ~4), so the estimate errs high.
 */
const CONSERVATIVE_CHARS_PER_TOKEN = 2;

/**
 * Output tokens one request's hold reserves at most. Holds only gate
 * admission (a smaller grant never caps output), so the hold is what a real
 * step may write, not the route's theoretical limit: kimi-k3's 943,718-token
 * route limit made one request hold a Starter user's whole 794-credit wallet,
 * and the three threads they opened next were refused as "held by requests
 * in progress" (prod 2026-12-18, churned after one day). Prod replies,
 * 2026-12-16..19: median 1k, p90 6k, p99 37k output tokens per MESSAGE (all
 * its steps; a hold covers one step and is settled to the step's actual cost
 * before the next). 32k keeps four parallel kimi-k3 requests inside a
 * Starter wallet. A step that writes more is still billed in full at
 * settlement.
 */
export const REQUEST_HOLD_OUTPUT_TOKENS = 32_000;

/**
 * Credits one prepared request reserves: `desired` = worst case under its
 * output cap, at most REQUEST_HOLD_OUTPUT_TOKENS of output, `minimum` = the
 * smallest output worth starting it with. 0 for a free model (no hold).
 */
export function requestHoldCredits(params: {
  model: ChatModelOption;
  modelCost: number;
  inputTokens: number;
  cap: AffordableCap;
}): { desired: number; minimum: number } {
  const { model, modelCost, inputTokens, cap } = params;
  if (modelCost === 0) {
    return { desired: 0, minimum: 0 };
  }
  if (typeof model.creditCost === "number") {
    // Flat-priced: every request costs the full fee, whatever its length.
    return { desired: modelCost, minimum: modelCost };
  }
  const inputCredits = worstCaseInputCredits(model, inputTokens);
  const outputPrice = worstCaseOutputTokenCost(model, inputTokens);
  if (outputPrice === null || outputPrice <= 0) {
    return { desired: inputCredits, minimum: inputCredits };
  }
  const maxOutput =
    cap.kind === "capped"
      ? cap.maxOutputTokens
      : (stepOutputTokenLimit(model, inputTokens) ??
        Math.max(0, model.contextWindow - inputTokens));
  const minOutput = Math.min(minAffordableOutputTokens(model), maxOutput);
  const heldOutput = Math.max(
    minOutput,
    Math.min(maxOutput, REQUEST_HOLD_OUTPUT_TOKENS),
  );
  return {
    desired: ceilLedgerCredits(
      inputCredits + worstCaseOutputCredits(model, heldOutput, inputTokens),
    ),
    minimum: ceilLedgerCredits(
      inputCredits + worstCaseOutputCredits(model, minOutput, inputTokens),
    ),
  };
}

export type RequestHoldOutcome =
  /** Reserved: run the request with this cap (tighter when held elsewhere). */
  | { kind: "granted"; cap: AffordableCap }
  /** Other requests of the pool hold the credits this one needs. */
  | {
      kind: "refused";
      reservationDecision: "no-hold" | "insufficient-grant-released";
      requiredCredits: number;
      availableCredits: number;
      spendable: number;
      reserved: number;
      /** Total live holds when the reservation returned a refusal. */
      activeHolderCount?: number;
      /** Live holds refreshed within one keepalive tick (all, not sampled). */
      freshHolderCount?: number;
      freshHeldCredits?: number;
      /** A bounded sample of the pool's live holds, largest first. */
      holders: CreditHoldHolder[];
    }
  /** The hold could not be read or written (fail closed). */
  | {
      kind: "failed";
      error: ErrorResponseType;
    };

/** What a lost run reserved would count against the one that goes on. */
export function releaseLostHolds(
  runId: string,
  logger: EndpointLogger,
): Promise<void> {
  return CreditRepository.releaseRunHolds(runId, logger);
}

/** The holds of one StreamLoop run (ids live on the turn's db writer). */
export class TurnCreditHolds {
  /** Hold of the request in flight, and the turn's model charge before it. */
  private current: {
    holdId: string;
    spentBefore: number;
    granted: number;
    inputTokens: number;
    budgetModel: ChatModelOption;
    /** Output characters streamed by this request so far. */
    streamedChars: number;
    /** Lowered once at the tool phase (toolPhaseStarted). */
    shrunk: boolean;
  } | null = null;
  /** In-flight tool-phase shrink: settled before the next reservation. */
  private pendingShrink: Promise<void> | null = null;
  /** Re-extends the turn's live holds while the loop runs (releaseAll stops it). */
  private keepAliveTimer: ReturnType<typeof setInterval> | null = null;

  constructor(
    private readonly state: Pick<StreamLoopState, "servedRouteSwitches"> & {
      p: Pick<
        StreamLoopState["p"],
        | "ctx"
        | "model"
        | "modelConfig"
        | "modelCost"
        | "user"
        | "locale"
        | "logger"
      >;
    },
  ) {}

  /**
   * Reserve the next provider call before it is sent. Settles the previous
   * request's hold to its actual cost in the same transaction.
   */
  async reserve(params: {
    inputTokens: number;
    cap: AffordableCap;
    budgetModel: ChatModelOption;
    initialChatRequest?: boolean;
    /** What a later step is expected to cost; it decides instead of the worst case. */
    expectedCredits?: number;
  }): Promise<RequestHoldOutcome> {
    const { ctx, modelConfig, modelCost, model, user, locale, logger } =
      this.state.p;
    const { budgetModel, inputTokens } = params;
    const worstCase = requestHoldCredits({
      model: budgetModel,
      modelCost,
      inputTokens,
      cap: params.cap,
    });
    const { desired } = worstCase;
    const fullMinimum = params.expectedCredits ?? worstCase.minimum;
    if (desired <= 0) {
      return { kind: "granted", cap: params.cap };
    }
    const minimum = params.initialChatRequest
      ? Math.min(fullMinimum, initialChatAdmissionCeiling(budgetModel))
      : fullMinimum;
    // A late shrink must never undercut the settled actual cost below.
    await this.pendingShrink;
    this.pendingShrink = null;
    const holds = ctx.dbWriter.creditHoldIds;
    const spentNow = accruedModelCreditsForTask(this.state);
    const previous = this.current;
    const result = await CreditRepository.reserveModelRequest(
      {
        user,
        model,
        apiProvider: modelConfig.apiProvider,
        desired,
        minimum,
        minimumWithOtherHolds: fullMinimum,
        settle:
          previous && holds.includes(previous.holdId)
            ? {
                holdId: previous.holdId,
                amount: spentNow - previous.spentBefore,
              }
            : undefined,
        keepAlive: [...holds],
        runId: ctx.dbWriter.engine.recordedRunId,
      },
      logger,
      ctx.dbWriter.deps.creditsT,
      locale,
    );
    if (!result.success) {
      return {
        kind: "failed",
        error: result,
      };
    }
    const { holdId, granted, available, spendable, reserved } = result.data;
    const holders = result.data.holders ?? [];
    if (holdId === null) {
      return {
        kind: "refused",
        reservationDecision: "no-hold",
        requiredCredits:
          (result.data.activeHolderCount ?? 0) > 0 ? fullMinimum : minimum,
        availableCredits: available,
        spendable,
        reserved,
        activeHolderCount: result.data.activeHolderCount,
        freshHolderCount: result.data.freshHolderCount,
        freshHeldCredits: result.data.freshHeldCredits,
        holders,
      };
    }
    this.track(holdId);
    this.current = {
      holdId,
      spentBefore: spentNow,
      granted,
      inputTokens,
      budgetModel,
      streamedChars: 0,
      shrunk: false,
    };
    if (granted + 1e-9 >= desired || params.expectedCredits !== undefined) {
      return { kind: "granted", cap: params.cap };
    }
    // This request's own grant decides whether it can start at all.
    const cap = computeOutputCap({
      model: budgetModel,
      modelCost,
      remainingCredits: granted,
      inputTokens,
      initialChatRequest: params.initialChatRequest,
    });
    if (cap.kind === "unaffordable") {
      await this.release(holdId);
      return {
        kind: "refused",
        reservationDecision: "insufficient-grant-released",
        requiredCredits: cap.requiredCredits,
        availableCredits: available,
        spendable,
        reserved,
        holders,
      };
    }
    logger.debug("[AI Stream] Request hold below its worst-case cost", {
      model,
      desiredCredits: desired,
      grantedCredits: granted,
      maxOutputTokens: cap.kind === "capped" ? cap.maxOutputTokens : null,
    });
    return { kind: "granted", cap };
  }

  /** Keep a hold of this turn alive until it is settled or released. */
  track(holdId: string): void {
    this.state.p.ctx.dbWriter.creditHoldIds.push(holdId);
    this.startKeepAlive();
  }

  /** These holds no longer exist. */
  forget(holdIds: Iterable<string>): void {
    const { creditHoldIds } = this.state.p.ctx.dbWriter;
    for (const id of holdIds) {
      const index = creditHoldIds.indexOf(id);
      if (index >= 0) {
        creditHoldIds.splice(index, 1);
      }
    }
  }

  /** Output characters (text, reasoning, tool input) of the request in flight. */
  noteOutput(chars: number): void {
    if (this.current) {
      this.current.streamedChars += chars;
    }
  }

  /**
   * Free unused output capacity before handing control to tools. A nested
   * model call can need the same pool while this turn is waiting for it.
   * The provider's own cost decides, else reported usage at the route's dearest
   * price: that one kept 13.8 of 14 credits for a request of 1.9 and refused a
   * web search of 0.9. Without usage, keep the original minimum and price the
   * output conservatively. The next request settles the hold to the real cost.
   */
  toolPhaseStarted(usage?: {
    inputTokens?: number;
    outputTokens?: number;
    outputChars: number;
    /** What the provider says the request cost. */
    costUsd: number | null;
  }): Promise<void> | undefined {
    const current = this.current;
    if (!current || current.shrunk) {
      return this.pendingShrink ?? undefined;
    }
    current.shrunk = true;
    const { modelCost, logger } = this.state.p;
    const { budgetModel } = current;
    const { minimum } = requestHoldCredits({
      model: budgetModel,
      modelCost,
      inputTokens: current.inputTokens,
      cap: { kind: "uncapped" },
    });
    const inputTokens = Math.max(current.inputTokens, usage?.inputTokens ?? 0);
    const outputChars = Math.max(
      current.streamedChars,
      usage?.outputChars ?? 0,
    );
    const reported = usage?.outputTokens ? usage.outputTokens : null;
    const outputTokens =
      reported ??
      Math.ceil(outputChars / CONSERVATIVE_CHARS_PER_TOKEN) +
        minAffordableOutputTokens(budgetModel);
    const perToken = typeof budgetModel.creditCost !== "number";
    const costUsd = usage?.costUsd ?? null;
    const estimate =
      perToken && reported !== null && costUsd !== null
        ? ceilLedgerCredits(upstreamCostToCredits(costUsd, budgetModel))
        : Math.max(
            perToken && reported !== null ? 0 : minimum,
            ceilLedgerCredits(
              worstCaseInputCredits(budgetModel, inputTokens) +
                worstCaseOutputCredits(budgetModel, outputTokens, inputTokens),
            ),
          );
    if (estimate + 1e-9 >= current.granted) {
      return undefined;
    }
    this.pendingShrink = CreditRepository.shrinkCreditHold(
      current.holdId,
      estimate,
      logger,
    );
    return this.pendingShrink;
  }

  /** Free every hold the turn did not settle (the loop is exiting). */
  async releaseAll(): Promise<void> {
    const { ctx, logger } = this.state.p;
    await this.pendingShrink;
    this.pendingShrink = null;
    this.current = null;
    this.stopKeepAlive();
    await CreditRepository.releaseCreditHolds(
      ctx.dbWriter.creditHoldIds.splice(0),
      logger,
    );
  }

  /**
   * Holds expire after a short TTL so a killed process cannot block its pool
   * for long; a live turn (long reasoning, slow tools, a sub-agent) keeps its
   * holds by re-extending them on a timer until releaseAll.
   */
  private startKeepAlive(): void {
    if (this.keepAliveTimer) {
      return;
    }
    const { ctx, logger } = this.state.p;
    this.keepAliveTimer = setInterval(() => {
      void CreditRepository.extendCreditHolds(
        [...ctx.dbWriter.creditHoldIds],
        logger,
      );
    }, CREDIT_HOLD_KEEPALIVE_MS);
    // Never keeps the process alive on its own (shutdown drain).
    unrefTimer(this.keepAliveTimer);
  }

  private stopKeepAlive(): void {
    if (this.keepAliveTimer) {
      clearInterval(this.keepAliveTimer);
      this.keepAliveTimer = null;
    }
  }

  private async release(holdId: string): Promise<void> {
    const { logger } = this.state.p;
    this.forget([holdId]);
    if (this.current?.holdId === holdId) {
      this.current = null;
    }
    await CreditRepository.releaseCreditHolds([holdId], logger);
  }
}

/**
 * Node/Bun timers are objects with unref(). Taken as a parameter so the union
 * survives (a typed const narrows to whichever setInterval overload the active
 * lib picked).
 */
function unrefTimer(handle: number | { unref?: () => void }): void {
  if (typeof handle === "object") {
    handle.unref?.();
  }
}
