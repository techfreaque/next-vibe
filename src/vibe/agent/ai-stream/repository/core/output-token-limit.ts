/**
 * Output budget of one model request: the longest output the route can write.
 *
 * A request without max_tokens gets the HOST's default output limit, which
 * can sit far below what the model writes: GLM 5.3 Uncensored on
 * OpenUncensored cut three cortex-write tool calls at exactly 16,384 output
 * tokens (prod 2026-12-08 10:18-10:24 UTC, host uncensuredai) while the model
 * writes 131,072. Every request therefore carries an explicit budget: the
 * route's own maximum (catalog value, else the model's), clamped so prompt +
 * output still fits the context window.
 *
 * An ordinary wallet uses this limit as-is. The chat loop may lower it to
 * enforce an explicit free-tier allowance.
 */

import type { ModelOptionBase } from "../../../models/models";
import { minimumOutputTokens } from "../context/token-budget";

/**
 * Prompt estimates are heuristics (chars per token by script); a host counts
 * exactly and rejects prompt + max_tokens above its window. Keep this share of
 * the estimate plus a fixed margin free so the budget never overflows it.
 */
const PROMPT_ESTIMATE_SAFETY_SHARE = 0.1;
const PROMPT_ESTIMATE_SAFETY_TOKENS = 1024;

/** Output room after allowing for the provider's exact input token count. */
export function estimatedContextOutputRoom(
  contextWindow: number,
  inputTokens: number,
): number {
  return Math.max(
    0,
    Math.floor(
      contextWindow -
        inputTokens * (1 + PROMPT_ESTIMATE_SAFETY_SHARE) -
        PROMPT_ESTIMATE_SAFETY_TOKENS,
    ),
  );
}

/**
 * Output budget for one request with `inputTokens` of prompt (messages +
 * system prompt + tools). Undefined when the route's limit is unknown: the
 * request then carries no budget, as before.
 *
 * Never below minimumOutputTokens (the reserve, or the route's own limit when
 * that is lower): a prompt that leaves less room is refused before the call
 * (promptFitsContextWindow), so the floor only applies where the estimate is
 * already known to fit.
 */
export function stepOutputTokenLimit(
  model: Pick<ModelOptionBase, "maxOutputTokens" | "contextWindow">,
  inputTokens: number,
): number | undefined {
  const routeLimit = model.maxOutputTokens;
  if (routeLimit === undefined || routeLimit <= 0) {
    return undefined;
  }
  const room = estimatedContextOutputRoom(model.contextWindow, inputTokens);
  const floor = minimumOutputTokens(routeLimit);
  return Math.max(floor, Math.min(routeLimit, room));
}
