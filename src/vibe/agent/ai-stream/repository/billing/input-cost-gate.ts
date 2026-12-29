/**
 * Pre-flight input-cost gate.
 *
 * The flat credit check (credit-validator-handler) prices a fixed 16k/1k
 * token turn at the model's LISTED price. OpenRouter lists the cheapest
 * endpoint but routes across all of them: kimi-k3 lists $0.20/M input while
 * most endpoints charge $3-4.50/M. One 20-credit guest prompt routed to
 * Amazon Bedrock cost $1.94 (251.7 credits) and only 17.8 could be charged.
 *
 * This gate prices the ACTUAL prompt (system prompt + tools + messages) at
 * the buffered input price and refuses when the wallet cannot
 * cover the input alone. Output is not capped here.
 */

import type { ModelMessage } from "ai";
import type { CoreTool } from "next-vibe/platforms/ai/tools-loader";

import { ApiProvider, upstreamCostToCredits } from "../../../models/models";
import { activeTokenRates } from "../../../models/pricing/token-tariffs";
import type { ChatModelOption } from "../../models";
import { OPENROUTER_TOKEN_FALLBACK_MULTIPLIER } from "../../providers/openrouter/pricing";
import { OPENUNCENSORED_SETTLEMENT_MULTIPLIER } from "../../providers/openuncensored/openuncensored-pricing";
import {
  estimateRequestInputTokens,
  estimateRequestMessageTokens,
  type RequestInputRoute,
} from "../context/request-input";

/**
 * Project input at setup, before compacting can replace older history.
 * System messages and the newest user message always count in full.
 * Final admission and the request hold measure the prepared prompt.
 */
export async function estimatePreflightInputTokens(params: {
  messages: ModelMessage[];
  systemPrompt: string;
  tools: Record<string, CoreTool> | undefined;
  compactTrigger: number;
  route?: RequestInputRoute;
}): Promise<number> {
  const { messages, systemPrompt, tools, compactTrigger, route } = params;
  const overhead = await estimateRequestInputTokens({
    messages: [],
    systemPrompt,
    tools,
    route,
  });
  const historyTokens = estimateRequestMessageTokens(messages, route);
  const lastUser = messages.findLastIndex((message) => message.role === "user");
  const newest = lastUser >= 0 ? lastUser : messages.length - 1;
  const protectedTokens = estimateRequestMessageTokens(
    messages.filter(
      (message, index) => message.role === "system" || index === newest,
    ),
    route,
  );
  const sentHistory = Math.min(historyTokens, compactTrigger + protectedTokens);
  return overhead + sentHistory;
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
  const multiplier =
    model.apiProvider === ApiProvider.OPENROUTER
      ? OPENROUTER_TOKEN_FALLBACK_MULTIPLIER
      : model.apiProvider === ApiProvider.OPENUNCENSORED
        ? OPENUNCENSORED_SETTLEMENT_MULTIPLIER
        : 1;
  return Math.max(
    model.maxInputTokenCost ?? 0,
    multiplier *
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
 * The least a request with this prompt can cost: every token at the lowest
 * input price the route lists (its cache-read price when it has one). A step
 * that does not fit at this price fits at no other; 0 for flat-priced models.
 */
export function minimumInputCredits(
  model: ChatModelOption,
  modelCost: number,
  inputTokens: number,
): number {
  if (
    modelCost === 0 ||
    inputTokens <= 0 ||
    typeof model.inputTokenCost !== "number"
  ) {
    return 0;
  }
  const rates = activeTokenRates(model, inputTokens);
  const perMillion = Math.min(
    rates.inputTokenCost ?? model.inputTokenCost,
    rates.cacheReadTokenCost ?? Number.POSITIVE_INFINITY,
  );
  return upstreamCostToCredits((perMillion / 1_000_000) * inputTokens, model);
}

export interface InputCostGateResult {
  allowed: boolean;
  inputTokens: number;
  inputCredits: number;
}

/**
 * Can the wallet cover the request's input at the worst-case price?
 * Free models (flat cost 0) always pass.
 */
export async function checkInputCost(params: {
  model: ChatModelOption;
  modelCost: number;
  balance: number;
  messages: ModelMessage[];
  systemPrompt: string;
  tools: Record<string, CoreTool> | undefined;
  compactTrigger: number;
}): Promise<InputCostGateResult> {
  const { model, modelCost, balance } = params;
  const inputTokens = await estimatePreflightInputTokens({
    ...params,
    route: model,
  });
  const inputCredits =
    modelCost === 0 ? 0 : worstCaseInputCredits(model, inputTokens);
  return {
    allowed: inputCredits <= balance,
    inputTokens,
    inputCredits,
  };
}
