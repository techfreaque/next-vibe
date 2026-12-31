/**
 * What one model step costs: expected (nextStepCredits) and at the route's
 * worst-case prices, and the smallest output worth capping one at. Pure arithmetic without server imports: the
 * gates use it, and the chat offers only a model those gates let start.
 */

import { DEFAULT_OUTPUT_TOKENS } from "../../../models/constants";
import { ModelUtility } from "../../../models/enum";
import {
  ApiProvider,
  calculateCreditCost,
  calculateTokenCostUsd,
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

/**
 * Output of a usual answer: what a step is priced with before it is written.
 * Chat never caps the output, so the smallest cap worth sending is no measure.
 */
export function usualOutputTokens(
  model: Pick<ChatModelOption, "outputs">,
): number {
  return model.outputs.includes("image")
    ? Math.max(DEFAULT_OUTPUT_TOKENS, MIN_AFFORDABLE_IMAGE_OUTPUT_TOKENS)
    : DEFAULT_OUTPUT_TOKENS;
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
 * worst-case prices (no cache reads): the upper bound of every estimate.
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

/** The last finished step as the provider metered and billed it. */
export interface MeteredStep {
  /** Model credits the step was charged; null when not measured. */
  credits: number | null;
  inputTokens: number;
  outputTokens: number;
}

/**
 * Credits the next step of a turn costs, from what its last step was charged;
 * for the first step (null), from the listed prices: every check that starts a
 * message asks this. The worst case
 * (stepCredits) is the dearest of every host a route may pick: it stopped Kimi
 * K3 replies with 15 credits left before a step of 2.
 * - A dearer host than the listed price raises the whole estimate.
 * - The prompt already read keeps its cache price only on a route with one
 *   host: another host has no cache of it.
 * - New input is priced as a cache write.
 */
export function nextStepCredits(
  model: ChatModelOption,
  last: MeteredStep | null,
  inputTokens: number,
  outputTokens: number,
): number {
  const worstCase = stepCredits(model, inputTokens, outputTokens);
  if (typeof model.creditCost === "number") {
    return worstCase;
  }
  const { credits, ...used } = last ?? {
    credits: 0,
    inputTokens: 0,
    outputTokens: 0,
  };
  if (credits === null) {
    return worstCase;
  }
  const listed = (input: number, output: number, written = 0): number =>
    upstreamCostToCredits(
      calculateTokenCostUsd(model, input, output, 0, written),
      model,
    );
  const listedLast = listed(used.inputTokens, used.outputTokens);
  const read = Math.min(used.inputTokens, inputTokens);
  const cacheDiscount =
    settlementMultiplier(model) > 1
      ? 0
      : Math.min(listed(read, 0), Math.max(0, listedLast - credits));
  const dearerHost = listedLast > 0 ? Math.max(1, credits / listedLast) : 1;
  const estimate =
    dearerHost *
    (listed(inputTokens, outputTokens, inputTokens - read) - cacheDiscount);
  return Math.min(worstCase, estimate);
}
