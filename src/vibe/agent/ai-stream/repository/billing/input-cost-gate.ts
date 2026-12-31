/** The input of a request before it is sent: its size, and the least it can cost. */

import type { ModelMessage } from "ai";
import type { CoreTool } from "next-vibe/platforms/ai/tools-loader";

import { upstreamCostToCredits } from "../../../models/models";
import { activeTokenRates } from "../../../models/pricing/token-tariffs";
import type { ChatModelOption } from "../../models";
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
