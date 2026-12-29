/**
 * Output affordability: what the wallet can pay of one model step's OUTPUT.
 *
 * Per step: remaining credits - worst-case input credits = output budget,
 * converted to tokens at the model's output price (reasoning tokens bill as
 * output). For flat-priced models, the wallet must cover the full request.
 *
 * Chat uses this as an admission GATE only, paid and free alike: a step whose
 * wallet cannot pay the input plus a minimal answer is refused (402) or ends
 * the tool loop. It never caps the output sent to the model (owner decision
 * 2026-12-11 and 2026-12-18): a reply that costs more than the balance takes
 * the wallet to 0, and settlement absorbs what a free allowance did not cover
 * (free-tier-overshoot). The API can use the cap for its explicit limits.
 */

import { ceilLedgerCredits } from "@/credits/precision";

import { ModelUtility } from "../../../models/enum";
import { ApiProvider, providerUsdToCredits } from "../../../models/models";
import { activeTokenRates } from "../../../models/pricing/token-tariffs";
import { ChatModelId, type ChatModelOption } from "../../models";
import { OPENROUTER_TOKEN_FALLBACK_MULTIPLIER } from "../../providers/openrouter/pricing";
import { OPENUNCENSORED_SETTLEMENT_MULTIPLIER } from "../../providers/openuncensored/openuncensored-pricing";
import { worstCaseInputCredits } from "./input-cost-gate";
import { stepOutputTokenLimit } from "./output-token-limit";

/**
 * Smallest output a step is allowed to start with. Below this the turn is
 * refused (402) up-front, or the tool loop stops before the next step.
 */
export const MIN_AFFORDABLE_OUTPUT_TOKENS = 256;

/**
 * Reasoning models spend the first hundreds of output tokens thinking: a
 * 256-400 token cap bought only reasoning and no answer, billed anyway
 * (prod 2026-11-17: deepseek-v4-pro guests, "Turn ended without answer
 * text" / empty streams). They need room for a short thought plus a reply.
 */
export const MIN_AFFORDABLE_REASONING_OUTPUT_TOKENS = 2048;

/**
 * Image-output chat models write the picture as output tokens: a 1K/2K
 * Gemini image is 1120 tokens at the image rate, plus a short caption. A
 * smaller cap bought only the model's thinking, no image, billed anyway (prod
 * 2026-11-26: gemini-3-pro-image-preview with 14.7 credits, capped at ~900
 * tokens, finish "length", empty answer, charged 0.54).
 */
export const MIN_AFFORDABLE_IMAGE_OUTPUT_TOKENS = 1536;

/** Smallest output worth starting a step with on this model. */
export function minAffordableOutputTokens(
  model: Pick<ChatModelOption, "utilities" | "outputs">,
): number {
  const base = model.utilities.includes(ModelUtility.REASONING)
    ? MIN_AFFORDABLE_REASONING_OUTPUT_TOKENS
    : MIN_AFFORDABLE_OUTPUT_TOKENS;
  return model.outputs.includes("image")
    ? Math.max(base, MIN_AFFORDABLE_IMAGE_OUTPUT_TOKENS)
    : base;
}

/**
 * USD per 1M output tokens the step may be billed at. Image-output models
 * bill image tokens at their (higher) image rate. null = not token-priced.
 */
export function worstCaseOutputTokenCost(
  model: ChatModelOption,
  promptTokens?: number,
): number | null {
  if (typeof model.outputTokenCost !== "number") {
    return null;
  }
  const imageRate =
    model.outputs.includes("image") && "imageOutputTokenCost" in model
      ? (model.imageOutputTokenCost ?? 0)
      : 0;
  const listed = Math.max(
    activeTokenRates(model, promptTokens).outputTokenCost ??
      model.outputTokenCost,
    imageRate,
  );
  const multiplier =
    model.apiProvider === ApiProvider.OPENROUTER
      ? OPENROUTER_TOKEN_FALLBACK_MULTIPLIER
      : model.apiProvider === ApiProvider.OPENUNCENSORED
        ? OPENUNCENSORED_SETTLEMENT_MULTIPLIER
        : 1;
  return listed * multiplier;
}

/** Credits (with platform markup) that `outputTokens` cost at worst case */
export function worstCaseOutputCredits(
  model: ChatModelOption,
  outputTokens: number,
  promptTokens?: number,
): number {
  const perMillion = worstCaseOutputTokenCost(model, promptTokens);
  if (perMillion === null || perMillion <= 0 || outputTokens <= 0) {
    return 0;
  }
  return providerUsdToCredits((perMillion / 1_000_000) * outputTokens, model);
}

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

/** Owner-approved ceiling on charging admission for the first Kimi K3 request. */
export function initialChatAdmissionCeiling(model: ChatModelOption): number {
  return model.id === ChatModelId.KIMI_K3 ? 10 : Infinity;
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
  initialChatRequest?: boolean;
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
  const admissionCeiling = params.initialChatRequest
    ? initialChatAdmissionCeiling(model)
    : Infinity;
  const outputPrice = worstCaseOutputTokenCost(model, inputTokens);
  const inputCredits = worstCaseInputCredits(model, inputTokens);
  if (outputPrice === null || outputPrice <= 0) {
    const requiredCredits = Math.min(inputCredits, admissionCeiling);
    return remainingCredits + 1e-9 >= requiredCredits
      ? { kind: "uncapped" }
      : { kind: "unaffordable", requiredCredits };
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
    const fullMinimum = ceilLedgerCredits(
      inputCredits + worstCaseOutputCredits(model, minOutput, inputTokens),
    );
    const requiredCredits = Math.min(fullMinimum, admissionCeiling);
    if (
      requiredCredits < fullMinimum &&
      remainingCredits + 1e-9 >= requiredCredits
    ) {
      // Chat sends the route's allowed output. The wallet collects what it
      // can at settlement and the instance books any remaining provider cost.
      return { kind: "uncapped" };
    }
    return { kind: "unaffordable", requiredCredits };
  }
  return { kind: "capped", maxOutputTokens: affordable };
}
