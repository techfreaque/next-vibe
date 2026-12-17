/**
 * Venice.ai Provider
 * OpenAI-compatible endpoint that emulates tool calling via prompt engineering
 * (native tool calling unsupported for uncensored models). Token-billed, so the
 * streaming processor waits for usage; the real per-call cost it reports
 * (`cost.usd`) is billed x markup. See the shared factory.
 */

import "server-only";

import type {
  OpenAICompatibleChatLanguageModel,
  OpenAICompatibleErrorData,
  ProviderErrorStructure,
} from "@ai-sdk/openai-compatible";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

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

const VENICE_OVERLOAD_MESSAGE =
  "The model is currently overloaded. Please try again later.";

const veniceErrorStructure: ProviderErrorStructure<OpenAICompatibleErrorData> =
  {
    errorSchema: z.union([
      z.object({
        error: z.object({
          message: z.string(),
          type: z.string().nullish(),
          param: z.json().nullish(),
          code: z.union([z.string(), z.number()]).nullish(),
        }),
      }),
      z
        .object({
          error: z.literal(VENICE_OVERLOAD_MESSAGE),
          venice_request_id: z.string().uuid(),
        })
        .transform(({ error, venice_request_id }) => ({
          error: { message: error, code: "model_overloaded" },
          venice_request_id,
        })),
    ]),
    errorToMessage: ({ error }) => error.message,
    isRetryable: (response, data) =>
      response.status === 429 && data?.error.code === "model_overloaded"
        ? false
        : response.status === 408 ||
          response.status === 409 ||
          response.status === 429 ||
          response.status >= 500,
  };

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
    errorStructure: veniceErrorStructure,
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
