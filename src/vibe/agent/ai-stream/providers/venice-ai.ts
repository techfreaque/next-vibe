/**
 * Venice.ai Provider
 * OpenAI-compatible endpoint that emulates tool calling via prompt engineering
 * (native tool calling unsupported for uncensored models). Token-billed, so the
 * streaming processor waits for usage; the real per-call cost it reports
 * (`cost.usd`) is billed x markup. See the shared factory.
 */

import "server-only";

import type { OpenAICompatibleChatLanguageModel } from "@ai-sdk/openai-compatible";
import type { EndpointLogger } from "next-vibe/logger/types";

import { agentEnv } from "../../env";
import { ApiProvider } from "../../models/models";
import type { UnreportedChatAttemptRecorder } from "../provider-costs/estimated-attempts";
import type { RouteChatRequest } from "./route-failover";
import {
  claude55ReasoningFields,
  isVeniceClaude55,
} from "./shared/claude-55-reasoning";
import {
  createPromptEngineeredProvider,
  type JSONValue,
} from "./shared/openai-compatible-provider";
import type { ClientPromptCache } from "./shared/prompt-cache";
import { veniceCostExtractor } from "./shared/upstream-cost";

/**
 * Create a Venice.ai provider compatible with AI SDK V2
 */
export function createVeniceAI(
  logger: EndpointLogger,
  // Explicit fetch — the fixture engine binds record/replay per execution
  // chain (createFixtureFetch); plain live fetch otherwise. Never global.
  fetchImpl: typeof globalThis.fetch,
  clientCache?: ClientPromptCache,
  recordUnreportedAttempt?: UnreportedChatAttemptRecorder,
): {
  chat: (modelId: string) => OpenAICompatibleChatLanguageModel;
  chatCompletionRequest: RouteChatRequest;
} {
  const provider = createPromptEngineeredProvider(logger, fetchImpl, {
    label: "Venice.ai",
    clientCache,
    provider: ApiProvider.VENICE_AI,
    apiKey: agentEnv.VENICE_AI_API_KEY,
    logTag: "venice-ai",
    url: ({ path }) => `https://api.venice.ai/api/v1${path}`,
    waitForUsage: true, // token-based model
    // Reasoning-only stops on Obliteratus followed a user turn ending in
    // system context. Keep that context while ending the prompt with the ask.
    placeTrailingSystemBeforeUser: (modelId) =>
      modelId === "obliteratus-kimi-k3-1-pro",
    // Venice reports each call's real cost (cost.usd): bill it x markup.
    upstreamCostProvider: ApiProvider.VENICE_AI,
    // A stream that ends without that cost (stopped, cut) is still billed.
    recordUnreportedAttempt,
    nativeTools: {
      supports: isVeniceClaude55,
      metadataExtractor: veniceCostExtractor,
    },
    extraBodyFields: (parsedBody): Record<string, JSONValue> => ({
      ...(isVeniceClaude55(parsedBody.model)
        ? claude55ReasoningFields(parsedBody)
        : {}),
      // Request usage data in streaming responses (omit the key otherwise, to
      // match the prior wire format where `undefined` was dropped by stringify).
      ...(parsedBody.stream ? { stream_options: { include_usage: true } } : {}),
      // Disable Venice.ai's own system prompt + web search — we bring our own tools.
      venice_parameters: {
        include_venice_system_prompt: false,
        enable_web_search: "off",
      },
    }),
  });
  return {
    chat: provider.compatibleChat,
    chatCompletionRequest: provider.chatCompletionRequest,
  };
}
