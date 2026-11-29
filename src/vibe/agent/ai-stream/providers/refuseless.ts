/**
 * Refuseless Provider
 * Direct OpenAI-compatible API (https://api.refuseless.com/v1) for abliterated
 * open-weight models (GLM 5.3, GLM 5.3 Flash, DeepSeek V4.1 Flash, Kimi K3.1 Pro).
 * Native tool calling and streamed usage pass through untouched via
 * OpenAICompatibleChatLanguageModel (reasoning deltas surface, no OpenAI
 * strict-schema normalisation of tool schemas).
 *
 * Direct single-tariff provider: billed from the model route's verified token
 * rates and the exact token usage returned by each call.
 */

import "server-only";

import { OpenAICompatibleChatLanguageModel } from "@ai-sdk/openai-compatible";
import { safeParseJSON } from "@ai-sdk/provider-utils";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { agentEnv } from "../../env";
import { REFUSELESS_BASE_URL } from "../../models/model-prices/providers/refuseless";
import { ApiProvider } from "../../models/models";
import { applyClientCache, isJsonRecord } from "./openrouter/routing";
import { logProviderRequest } from "./shared/debug-file-logger";
import type { ClientPromptCache } from "./shared/prompt-cache";
import {
  summarizeUpstreamError,
  upstreamErrorResponse,
} from "./shared/upstream-error";

/**
 * Create a Refuseless provider using the OpenAI-compatible Chat API.
 */
export function createRefuseless(
  logger: EndpointLogger,
  // Explicit fetch - the fixture engine binds record/replay per execution
  // chain (createFixtureFetch); plain live fetch otherwise. Never global.
  fetchImpl: typeof globalThis.fetch,
  clientCache?: ClientPromptCache,
): {
  chat: (modelId: string) => OpenAICompatibleChatLanguageModel;
} {
  const customFetch = async (
    input: RequestInfo | URL,
    init?: RequestInit,
  ): Promise<Response> => {
    if (clientCache && typeof init?.body === "string") {
      const parsed = await safeParseJSON({ text: init.body, schema: z.json() });
      if (parsed.success && isJsonRecord(parsed.value)) {
        applyClientCache(parsed.value, clientCache);
        init = { ...init, body: JSON.stringify(parsed.value) };
      }
    }
    if (typeof init?.body === "string") {
      logProviderRequest("refuseless", init.body);
    }
    const response = await fetchImpl(input, init);
    if (!response.ok) {
      const upstreamError = summarizeUpstreamError(
        "Refuseless",
        response.status,
        response.headers,
        await response.text(),
      );
      const requestId = response.headers.get("x-request-id") ?? "";
      logger.error("[Refuseless] API Error", {
        status: response.status,
        statusText: response.statusText,
        body: upstreamError.summary,
        upstreamResponseKind: upstreamError.isHtmlPage ? "edge-html" : "api",
        cfRay: upstreamError.cfRay,
        requestId: /^[a-z0-9_.:-]{1,128}$/i.test(requestId)
          ? requestId
          : undefined,
        requestAborted: init?.signal?.aborted ?? false,
        retryAfter: response.headers.get("retry-after"),
      });
      return upstreamErrorResponse(response, upstreamError);
    }
    return response;
  };

  return {
    chat: (modelId: string): OpenAICompatibleChatLanguageModel =>
      new OpenAICompatibleChatLanguageModel(modelId, {
        provider: ApiProvider.REFUSELESS,
        headers: (): Record<string, string> => ({
          "Content-Type": "application/json",
          // eslint-disable-next-line i18next/no-literal-string
          Authorization: `Bearer ${agentEnv.REFUSELESS_API_KEY}`,
        }),
        includeUsage: true,
        url: ({ path }) => `${REFUSELESS_BASE_URL}${path}`,
        fetch: Object.assign(customFetch, {
          preconnect: fetchImpl.preconnect,
        }),
      }),
  };
}
