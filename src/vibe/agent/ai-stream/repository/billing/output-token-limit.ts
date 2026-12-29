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
 * Chat uses this context-bound limit once a request passes the credit gate.
 * API callers can request a smaller maximum.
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
 * system prompt + tools). An explicit client limit is also bounded by the room.
 * Undefined when neither the caller nor the route supplies an output limit.
 *
 * Use the reserved output as a floor only within the unpadded context room.
 * Callers refuse an input that cannot leave their required output room.
 */
export function stepOutputTokenLimit(
  model: Pick<ModelOptionBase, "maxOutputTokens" | "contextWindow">,
  inputTokens: number,
  requestedMaxOutputTokens?: number,
): number | undefined {
  const outputLimit = Math.min(
    model.maxOutputTokens ?? Number.POSITIVE_INFINITY,
    requestedMaxOutputTokens ?? Number.POSITIVE_INFINITY,
  );
  if (!Number.isFinite(outputLimit) || outputLimit <= 0) {
    return undefined;
  }
  const room = estimatedContextOutputRoom(model.contextWindow, inputTokens);
  const floor = minimumOutputTokens(outputLimit);
  return Math.min(
    outputLimit,
    Math.max(0, Math.floor(model.contextWindow - inputTokens)),
    Math.max(floor, room),
  );
}
