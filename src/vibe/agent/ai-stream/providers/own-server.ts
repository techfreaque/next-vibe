/**
 * Chat on a server the installation connected itself: any endpoint that
 * speaks OpenAI's chat completions, such as vLLM, Ollama or a rented one.
 */

import "server-only";

import { OpenAICompatibleChatLanguageModel } from "@ai-sdk/openai-compatible";
import type { EndpointLogger } from "next-vibe/logger/types";

import { ownModelConnection } from "../../models/access/store.server";
import { ApiProvider } from "../../models/models";
import {
  recordRouteStall,
  routeStallRequester,
} from "./routing/route-stall-breaker";
import { logProviderRequest } from "./wire/debug-file-logger";
import { readNativeChatResponse } from "./wire/native-chat-response";
import {
  summarizeUpstreamError,
  upstreamErrorResponse,
} from "./wire/upstream-error";

export function ownServerHeaders(
  apiKey: string | null,
): Record<string, string> {
  return {
    "Content-Type": "application/json",
    // eslint-disable-next-line i18next/no-literal-string
    ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
  };
}

export function createOwnServer(
  logger: EndpointLogger,
  // Explicit fetch: the fixture engine binds record/replay per execution chain.
  fetchImpl: typeof globalThis.fetch,
  place: string,
): { chat: (modelId: string) => OpenAICompatibleChatLanguageModel } {
  const connection = ownModelConnection(place);
  const label = connection?.serverName ?? "own server";

  const request = async (
    model: string,
    input: RequestInfo | URL,
    init?: RequestInit,
  ): Promise<Response> => {
    if (typeof init?.body === "string") {
      logProviderRequest(ApiProvider.OWN_SERVER, init.body);
    }
    const holdForRequester = (): void => {
      recordRouteStall(ApiProvider.OWN_SERVER, model, {
        kind: "provider-unavailable",
        providerRequestId: null,
        requester: routeStallRequester(logger),
      });
    };
    const fetched = await fetchImpl(input, init).then(
      (response) => ({ ok: true as const, response }),
      (error: Error) => ({ ok: false as const, error }),
    );
    if (!fetched.ok) {
      if (
        fetched.error.name !== "AbortError" &&
        fetched.error.name !== "ResponseAborted"
      ) {
        logger.error("[Own server] Not reachable", {
          server: label,
          model,
          error: fetched.error.message,
        });
        holdForRequester();
      }
      return Promise.reject(fetched.error);
    }
    const { response } = fetched;
    if (response.ok) {
      return readNativeChatResponse(response, {
        logger,
        provider: label,
        model,
        signal: init?.signal,
        requestBody: init?.body,
      });
    }
    const upstreamError = summarizeUpstreamError(
      label,
      response.status,
      response.headers,
      await response.text(),
    );
    logger.error("[Own server] API Error", {
      server: label,
      model,
      status: response.status,
      body: upstreamError.summary,
    });
    if (response.status >= 500) {
      holdForRequester();
    }
    return upstreamErrorResponse(response, upstreamError);
  };

  return {
    chat: (modelId) =>
      new OpenAICompatibleChatLanguageModel(connection?.remoteId ?? modelId, {
        provider: ApiProvider.OWN_SERVER,
        headers: () => ownServerHeaders(connection?.apiKey ?? null),
        includeUsage: true,
        url: ({ path }) => `${connection?.baseUrl ?? ""}${path}`,
        fetch: Object.assign(
          (input: RequestInfo | URL, init?: RequestInit) =>
            request(modelId, input, init),
          { preconnect: fetchImpl.preconnect },
        ),
      }),
  };
}
