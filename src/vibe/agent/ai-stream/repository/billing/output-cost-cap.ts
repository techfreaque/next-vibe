/**
 * Output affordability: what the wallet can pay of one model step's OUTPUT.
 *
 * Per step: remaining credits - worst-case input credits = output budget,
 * converted to tokens at the model's output price (reasoning tokens bill as
 * output). For flat-priced models, the wallet must cover the full request.
 *
 * For the API, which sends explicit output limits. Chat never caps the output
 * (owner decision 2026-12-11 and 2026-12-18) and admits a step at what it is
 * expected to cost (step-price.ts nextStepCredits): a reply that costs more
 * than the balance takes the wallet to 0, and settlement absorbs the rest
 * (free-tier-overshoot).
 */

import { ceilLedgerCredits } from "@/credits/precision";

import { ApiProvider, providerUsdToCredits } from "../../../models/models";
import type { ChatModelOption } from "../../models";
import { stepOutputTokenLimit } from "./output-token-limit";
import {
  minAffordableOutputTokens,
  worstCaseInputCredits,
  worstCaseOutputCredits,
  worstCaseOutputTokenCost,
} from "./step-price";

/** Whole output tokens `credits` can pay for. Infinity when output is free. */
export function affordableOutputTokens(
  model: ChatModelOption,
  credits: number,
  promptTokens?: number,
): number {
  const perMillion = worstCaseOutputTokenCost(model, promptTokens);
  if (perMillion === null || perMillion <= 0) {
    return Number.POSITIVE_INFINITY;
  }
  if (credits <= 0) {
    return 0;
  }
  const creditsPerMillion = providerUsdToCredits(perMillion, model);
  return Math.floor((credits / creditsPerMillion) * 1_000_000);
}

/**
 * Upstream USD that `credits` pay for after markup: the spend cap of a native
 * agent turn (one SDK request that hides many model requests).
 */
export function upstreamBudgetUsd(credits: number): number {
  return (
    Math.max(0, credits) / providerUsdToCredits(1, ApiProvider.NATIVE_AGENT)
  );
}

/** A flat-priced summary and the answer each incur a full request fee. */
export function canFundCompaction(
  model: ChatModelOption,
  modelCost: number,
  remainingCredits: number,
): boolean {
  return (
    typeof model.creditCost !== "number" ||
    remainingCredits + 1e-9 >= 2 * modelCost
  );
}

export type OutputCap =
  /** The wallet covers any output the model can produce: pass nothing. */
  | { kind: "uncapped" }
  /** Pass maxOutputTokens to the model call. */
  | { kind: "capped"; maxOutputTokens: number }
  /** The wallet cannot cover the request or its minimum token budget. */
  | { kind: "unaffordable"; requiredCredits: number };

/**
 * Output cap for one model step.
 * @param remainingCredits spendable credits left for THIS step (balance at
 *   turn start minus everything this turn already spent)
 * @param inputTokens the step's input (estimated or reported)
 */
export function computeOutputCap(params: {
  model: ChatModelOption;
  modelCost: number;
  remainingCredits: number;
  inputTokens: number;
}): OutputCap {
  const { model, modelCost, remainingCredits, inputTokens } = params;
  if (modelCost === 0) {
    return { kind: "uncapped" };
  }
  if (typeof model.creditCost === "number") {
    return remainingCredits + 1e-9 >= modelCost
      ? { kind: "uncapped" }
      : { kind: "unaffordable", requiredCredits: modelCost };
  }
  const outputPrice = worstCaseOutputTokenCost(model, inputTokens);
  const inputCredits = worstCaseInputCredits(model, inputTokens);
  if (outputPrice === null || outputPrice <= 0) {
    return remainingCredits + 1e-9 >= inputCredits
      ? { kind: "uncapped" }
      : { kind: "unaffordable", requiredCredits: inputCredits };
  }
  const affordable = affordableOutputTokens(
    model,
    remainingCredits - inputCredits,
    inputTokens,
  );
  // The model can never write more than its route allows (output-token-limit)
  // or, with no known route limit, than the context window leaves.
  const maxPossibleOutput =
    stepOutputTokenLimit(model, inputTokens) ??
    Math.max(0, model.contextWindow - inputTokens);
  if (remainingCredits >= inputCredits && affordable >= maxPossibleOutput) {
    return { kind: "uncapped" };
  }
  const minOutput = minAffordableOutputTokens(model);
  if (affordable < minOutput) {
    return {
      kind: "unaffordable",
      requiredCredits: ceilLedgerCredits(
        inputCredits + worstCaseOutputCredits(model, minOutput, inputTokens),
      ),
    };
  }
  return { kind: "capped", maxOutputTokens: affordable };
}
