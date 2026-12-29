/**
 * Input estimate of one chat step (messages + system prompt + tools), the
 * number the output budget, the credit cap and the request hold reserve
 * against.
 */

import "server-only";

import type { ModelMessage } from "ai";
import type { CoreTool } from "next-vibe/platforms/ai/tools-loader";

import {
  estimateRequestInputTokens,
  type RequestInputRoute,
} from "../context/request-input";

export function estimateStepInputTokens(
  messages: ModelMessage[],
  systemPrompt: string,
  tools: Record<string, CoreTool> | undefined,
  route: RequestInputRoute,
): Promise<number> {
  return estimateRequestInputTokens({ messages, systemPrompt, tools, route });
}
