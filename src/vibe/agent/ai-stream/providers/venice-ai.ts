/**
 * Venice.ai Provider
 * OpenAI-compatible endpoint. Models Venice lists function calling for get
 * tool definitions natively; the others read them in the prompt. Token-billed, so
 * the streaming processor waits for usage; the real per-call cost it reports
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

import { resolveWalletProviderApiKey } from "../../env";
import { parseRetryAfterMs } from "../../media/shared/retry-after";
import { ApiProvider } from "../../models/models";
import { chatModelOptionsPool } from "../models";
import type { UnreportedChatAttemptRecorder } from "../provider-costs/estimated-attempts";
import { parseJsonValue } from "./openrouter/routing";
import type { RouteChatRequest } from "./routing/route-failover";
import {
  activeProviderModelHold,
  providerAccountHoldRetryAfterSeconds,
  recordProviderModelHold,
} from "./routing/route-stall-breaker";
import {
  claudeReasoningFields,
  isVeniceReasoningClaude,
} from "./wire/claude-reasoning";
import {
  createPromptEngineeredProvider,
  type JSONValue,
} from "./wire/openai-compatible-provider";
import type { ClientPromptCache } from "./wire/prompt-cache";
import { markResponseFailureLogged } from "./wire/provider-failure-receipt";
import { veniceCostExtractor } from "./wire/upstream-cost";

/**
 * Venice lists function calling for its own Venice Uncensored builds, but they
 * announce a native call instead of making it: 1 of 12 turns called a tool,
 * against 9 of 12 with the tools in the prompt (2027-01-01).
 */
const CALLS_ONLY_FROM_PROMPT: ReadonlySet<string> = new Set([
  "venice-uncensored-1-2",
  "venice-uncensored-role-play",
]);

/**
 * Whether Venice's own catalog lists function calling for the model (the
 * price refresh writes it into the route). Tools described in the prompt fail
 * on such a host: it takes the model's own call syntax out of the stream, so
 * Kimi K3.2 Flash ended with reasoning only, or passes it on as text, as on
 * DeepSeek V4.1 Flash 1214 Obliteratus (bench 2027-01-01, GLM 5.3 Flash in
 * T-226).
 */
function hasNativeVeniceTools(modelId: string): boolean {
  return chatModelOptionsPool.some(
    (route) =>
      route.apiProvider === ApiProvider.VENICE_AI &&
      route.providerModel === modelId &&
      !CALLS_ONLY_FROM_PROMPT.has(modelId) &&
      "nativeTools" in route &&
      route.nativeTools === true,
  );
}

const VENICE_OVERLOAD_MESSAGE =
  "The model is currently overloaded. Please try again later.";

const veniceModelOverloadSchema = z.object({
  error: z.literal(VENICE_OVERLOAD_MESSAGE),
  venice_request_id: z.string().uuid(),
});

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
      veniceModelOverloadSchema.transform(({ error, venice_request_id }) => ({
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

function observeModelOverload(
  model: string,
  response: Response,
  body: string,
): Record<string, string | number | null> | undefined {
  if (response.status !== 429) {
    return undefined;
  }
  const refusal = veniceModelOverloadSchema.safeParse(
    parseJsonValue(body),
  ).data;
  if (!refusal) {
    return undefined;
  }
  const now = Date.now();
  const delay = parseRetryAfterMs(response.headers, now);
  const retryAfterMs =
    delay !== null && Number.isFinite(delay) && delay > 0 ? delay : null;
  if (
    retryAfterMs !== null &&
    now + retryAfterMs >
      (activeProviderModelHold(ApiProvider.VENICE_AI, model, now)?.until ?? 0)
  ) {
    recordProviderModelHold(
      ApiProvider.VENICE_AI,
      model,
      {
        code: "model_overloaded",
        holdMs: retryAfterMs,
        refusal: {
          status: response.status,
          statusText: response.statusText,
          body: JSON.stringify(refusal),
          contentType: "application/json",
        },
      },
      now,
    );
  }
  return {
    providerRequestId: refusal.venice_request_id,
    status: response.status,
    upstreamErrorCode: "model_overloaded",
    retryAfterMs,
  };
}

function heldModelResponse(model: string): Response | undefined {
  const now = Date.now();
  const hold = activeProviderModelHold(ApiProvider.VENICE_AI, model, now);
  if (!hold) {
    return undefined;
  }
  return markResponseFailureLogged(
    new Response(hold.refusal.body, {
      status: hold.refusal.status,
      statusText: hold.refusal.statusText,
      headers: {
        "content-type": "application/json",
        "retry-after": String(providerAccountHoldRetryAfterSeconds(hold, now)),
      },
    }),
  );
}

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
    apiKey: resolveWalletProviderApiKey("veniceAI"),
    logTag: "venice-ai",
    url: ({ path }) => `https://api.venice.ai/api/v1${path}`,
    waitForUsage: true, // token-based model
    errorStructure: veniceErrorStructure,
    heldResponse: heldModelResponse,
    observeHttpError: observeModelOverload,
    // Every Venice model except Claude expects the final message to be the
    // user/tool turn so chat templates do not terminate in a
    // trailing system block and stop after reasoning or echo tool results
    // (seen on Obliteratus, Venice Uncensored, GLM 5.3 Flash, and Abliterated
    // Large Flash v2). Moving trailing system notes ahead of the last user
    // turn also lets injectToolInstructions attach the tool format reminder.
    placeTrailingSystemBeforeUser: (modelId) =>
      !isVeniceReasoningClaude(modelId),
    // Venice reports each call's real cost (cost.usd): bill it x markup.
    upstreamCostProvider: ApiProvider.VENICE_AI,
    // A stream that ends without that cost (stopped, cut) is still billed.
    recordUnreportedAttempt,
    nativeTools: {
      supports: hasNativeVeniceTools,
      metadataExtractor: veniceCostExtractor,
    },
    extraBodyFields: (parsedBody): Record<string, JSONValue> => ({
      ...(isVeniceReasoningClaude(parsedBody.model)
        ? claudeReasoningFields(parsedBody)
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
