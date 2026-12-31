/**
 * What one model step costs at the route's worst-case prices, and the smallest
 * output worth starting one with. Pure arithmetic without server imports: the
 * gates use it, and the chat offers only a model those gates let start.
 */

import { ModelUtility } from "../../../models/enum";
import {
  ApiProvider,
  calculateCreditCost,
  providerUsdToCredits,
  upstreamCostToCredits,
} from "../../../models/models";
import { activeTokenRates } from "../../../models/pricing/token-tariffs";
import type { ChatModelOption } from "../../models";
import { OPENROUTER_TOKEN_FALLBACK_MULTIPLIER } from "../../providers/openrouter/pricing";
import { OPENUNCENSORED_SETTLEMENT_MULTIPLIER } from "../../providers/openuncensored/openuncensored-pricing";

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

/** Buffer on listed prices of a route that picks among several hosts; else 1. */
export function settlementMultiplier(
  model: Pick<ChatModelOption, "apiProvider">,
): number {
  return model.apiProvider === ApiProvider.OPENROUTER
    ? OPENROUTER_TOKEN_FALLBACK_MULTIPLIER
    : model.apiProvider === ApiProvider.OPENUNCENSORED
      ? OPENUNCENSORED_SETTLEMENT_MULTIPLIER
      : 1;
}

/**
 * USD per 1M input tokens reserved for the call: the largest applicable
 * tariff, including OpenRouter's observed maximum and fallback buffer.
 * null for flat-priced models (no token pricing: the flat check covers them).
 */
export function worstCaseInputTokenCost(
  model: ChatModelOption,
  inputTokens = 0,
): number | null {
  if (typeof model.inputTokenCost !== "number") {
    return null;
  }
  const rates = activeTokenRates(model, inputTokens);
  const input = rates.inputTokenCost ?? model.inputTokenCost;
  return Math.max(
    model.maxInputTokenCost ?? 0,
    settlementMultiplier(model) *
      Math.max(
        input,
        rates.cacheReadTokenCost ?? 0,
        rates.cacheWriteTokenCost ?? 0,
        rates.cacheWrite1hTokenCost ?? 0,
      ),
  );
}

/** Credits (with platform markup) for `inputTokens` at the worst-case price */
export function worstCaseInputCredits(
  model: ChatModelOption,
  inputTokens: number,
): number {
  const perMillion = worstCaseInputTokenCost(model, inputTokens);
  if (perMillion === null || inputTokens <= 0) {
    return 0;
  }
  return upstreamCostToCredits((perMillion / 1_000_000) * inputTokens, model);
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
  return listed * settlementMultiplier(model);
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

/**
 * Credits one model step costs with this prompt and output, at the route's
 * worst-case prices (no cache reads): what the wallet gate admits at.
 */
export function stepCredits(
  model: ChatModelOption,
  inputTokens: number,
  outputTokens: number,
): number {
  if (typeof model.creditCost === "number") {
    // The fee as it is charged: creditCost is what the provider takes.
    return calculateCreditCost(model, inputTokens, outputTokens);
  }
  return (
    worstCaseInputCredits(model, inputTokens) +
    worstCaseOutputCredits(model, outputTokens, inputTokens)
  );
}
