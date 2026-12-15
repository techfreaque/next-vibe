/**
 * AI/ML API (aimlapi.com) chat provider: OpenAI-compatible chat completions
 * at https://api.aimlapi.com/v1 with native tool calling.
 *
 * It serves first-party OpenAI and Google models that OpenRouter refuses for
 * our account (403 provider ToS since 2026-12-08), e.g. GPT-5.x Pro and
 * Gemini 2.5 / 3.x Flash Lite.
 *
 * Billing: the response reports the real charge of the call in
 * `meta.usage.usd_spent`, on the body and on the final usage stream chunk
 * (the same field matched the wallet delta on every image/video trial). It is
 * billed x markup; a step without it bills the route's listed token price
 * and logs the missing cost (token-accumulator.ts).
 *
 * Errors: every non-2xx answer is an ERROR log with the provider's body
 * (their validation errors name the failing field in `error.details`) and
 * reaches the AI SDK unchanged.
 */

import "server-only";

import {
  OpenAICompatibleChatLanguageModel,
  type ProviderErrorStructure,
} from "@ai-sdk/openai-compatible";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { agentEnv } from "../../env";
import { ApiProvider } from "../../models/models";
import { logProviderRequest } from "./shared/debug-file-logger";
import { aimlApiCostExtractor } from "./shared/upstream-cost";
import {
  summarizeUpstreamError,
  upstreamErrorResponse,
} from "./shared/upstream-error";

export const AIML_API_BASE_URL = "https://api.aimlapi.com/v1";

const AIML_API_LABEL = "AI/ML API";

/**
 * Error body: `{ status, message, error: { name, type, message, details:
 * [{ path, reason, code }] } }` (validation 400, 2026-12-15).
 */
const aimlApiErrorSchema = z.object({
  error: z.object({
    message: z.string(),
    type: z.string().nullish(),
    details: z
      .array(
        z.object({
          path: z.string().nullish(),
          reason: z.string().nullish(),
        }),
      )
      .nullish(),
  }),
});

type AimlApiErrorData = z.infer<typeof aimlApiErrorSchema>;

/** The provider message plus each failing field, so the log names the cause. */
export function aimlApiErrorMessage(error: AimlApiErrorData): string {
  const details = (error.error.details ?? [])
    .map(({ path, reason }) =>
      [path, reason].filter((part) => part !== null && part !== undefined),
    )
    .filter((parts) => parts.length > 0)
    .map((parts) => parts.join(": "));
  return details.length > 0
    ? `${error.error.message} (${details.join("; ")})`
    : error.error.message;
}

const aimlApiErrorStructure = {
  errorSchema: aimlApiErrorSchema,
  errorToMessage: aimlApiErrorMessage,
} satisfies ProviderErrorStructure<AimlApiErrorData>;

function aimlApiHeaders(): Record<string, string> {
  return {
    "Content-Type": "application/json",
    // eslint-disable-next-line i18next/no-literal-string
    Authorization: `Bearer ${agentEnv.AIMLAPI_API_KEY}`,
  };
}

/**
 * Create an AI/ML API chat provider for the AI SDK.
 */
export function createAimlApi(
  logger: EndpointLogger,
  // Explicit fetch: the fixture engine binds record/replay per execution
  // chain (createFixtureFetch); plain live fetch otherwise. Never global.
  fetchImpl: typeof globalThis.fetch,
): {
  chat: (modelId: string) => OpenAICompatibleChatLanguageModel;
} {
  const customFetch = async (
    input: RequestInfo | URL,
    init?: RequestInit,
  ): Promise<Response> => {
    const body = typeof init?.body === "string" ? init.body : undefined;
    if (body !== undefined) {
      logProviderRequest("aiml-api", body);
    }
    const response = await fetchImpl(input, init);
    if (response.ok) {
      return response;
    }
    const upstreamError = summarizeUpstreamError(
      AIML_API_LABEL,
      response.status,
      response.headers,
      await response.text(),
    );
    logger.error(`[${AIML_API_LABEL}] API Error`, {
      status: response.status,
      statusText: response.statusText,
      body: upstreamError.summary,
      cfRay: upstreamError.cfRay,
      model: readRequestModel(body),
      requestChars: body?.length ?? 0,
    });
    return upstreamErrorResponse(response, upstreamError);
  };

  return {
    chat: (modelId: string): OpenAICompatibleChatLanguageModel =>
      new OpenAICompatibleChatLanguageModel(modelId, {
        provider: ApiProvider.AIMLAPI,
        headers: aimlApiHeaders,
        // Sends stream_options.include_usage on streamed requests.
        includeUsage: true,
        errorStructure: aimlApiErrorStructure,
        // Real per-call charge (meta.usage.usd_spent) -> provider metadata,
        // so the call bills real cost x markup.
        metadataExtractor: aimlApiCostExtractor,
        url: ({ path }) => `${AIML_API_BASE_URL}${path}`,
        fetch: Object.assign(customFetch, {
          preconnect: fetchImpl.preconnect,
        }),
      }),
  };
}

const requestModelSchema = z.object({ model: z.string() });

function readRequestModel(body: string | undefined): string | null {
  if (body === undefined) {
    return null;
  }
  try {
    return requestModelSchema.safeParse(JSON.parse(body)).data?.model ?? null;
  } catch {
    return null;
  }
}
