/**
 * compute.cheap chat provider: OpenAI-compatible chat completions at
 * https://api.compute.cheap/v1 with native tool calling.
 *
 * It serves DeepSeek V4.1 Flash 1214 Uncensored (`deepseek-v4.1-flash-1214-uncensored`) below
 * every other route's price (scratchpad evidence 2026-12-18: tools, refusal
 * probes and a 35k-token prompt passed).
 *
 * Text only: an image part is dropped silently and the model answers from the
 * text alone (2026-12-18 probe: 29 prompt tokens for a prompt with a 256 px
 * image, the answer described a different picture). The catalog route
 * declares `inputs: ["text"]`, so image turns run on the model's image routes.
 *
 * Billing: the response reports usage (with `prompt_tokens_details.
 * cached_tokens`) but no cost, so calls bill the route's listed token price.
 *
 * Errors: every non-2xx answer is an ERROR log naming the provider and
 * reaches the AI SDK unchanged. By status: 402 (or a 401/403 whose body names
 * the balance) holds the provider account (insufficient balance) and mails
 * ops once per UTC day, since compute.cheap has no balance API to watch;
 * 401/403 otherwise hold the route for everyone (key or account refused);
 * 429 holds the route (rate limited); 5xx and network failures hold it for
 * the requester. The chat request then fails over to the model's next route
 * (classifyComputeCheapRouteRefusal, core/route-refusal-failover.ts). Their
 * API answers 403 to some library User-Agents (Python's default), so every
 * request names this client.
 */

import "server-only";

import {
  OpenAICompatibleChatLanguageModel,
  type ProviderErrorStructure,
} from "@ai-sdk/openai-compatible";
import { APICallError } from "@ai-sdk/provider";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { agentEnv } from "../../env";
import { ApiProvider } from "../../models/models";
import type { RouteRefusalKind } from "./routing/content-refusal-failover";
import type { RouteChatRequest } from "./routing/route-failover";
import {
  PROVIDER_BALANCE_REPROBE_MS,
  recordProviderAccountHold,
  recordRouteStall,
  routeStallRequester,
} from "./routing/route-stall-breaker";
import { logProviderRequest } from "./wire/debug-file-logger";
import { readNativeChatResponse } from "./wire/native-chat-response";
import { wireMediaChars } from "./wire/request-media";
import {
  summarizeUpstreamError,
  upstreamErrorResponse,
} from "./wire/upstream-error";

export const COMPUTE_CHEAP_BASE_URL = "https://api.compute.cheap/v1";

const COMPUTE_CHEAP_LABEL = "compute.cheap";

/** Sent on every request: their edge blocks some default library agents. */
const COMPUTE_CHEAP_USER_AGENT = "next-vibe/1.0";

/** OpenAI error body: `{ error: { code, message, param, type } }`. */
const computeCheapErrorSchema = z.object({
  error: z.object({
    message: z.string(),
    type: z.string().nullish(),
    code: z.union([z.string(), z.number()]).nullish(),
  }),
});

type ComputeCheapErrorData = z.infer<typeof computeCheapErrorSchema>;

const computeCheapErrorStructure = {
  errorSchema: computeCheapErrorSchema,
  errorToMessage: (error: ComputeCheapErrorData): string => error.error.message,
} satisfies ProviderErrorStructure<ComputeCheapErrorData>;

function computeCheapHeaders(): Record<string, string> {
  return {
    "Content-Type": "application/json",
    "User-Agent": COMPUTE_CHEAP_USER_AGENT,
    // eslint-disable-next-line i18next/no-literal-string
    Authorization: `Bearer ${agentEnv.COMPUTE_CHEAP_API_KEY}`,
  };
}

export type ComputeCheapUnavailableKind =
  | "insufficient-balance"
  | "key-refused"
  | "upstream-overloaded"
  | "provider-unreachable";

/** A 401/403 body that names money, not the key: treated as a 402. */
const BALANCE_BODY_PATTERN =
  /insufficient|balance|credit|fund|quota|payment|top.?up/i;

/**
 * Which unavailability a compute.cheap HTTP status means. Null for any other
 * status (a bad request stays the caller's error).
 */
export function computeCheapUnavailableKind(
  status: number,
  body = "",
): ComputeCheapUnavailableKind | null {
  if (status === 402) {
    return "insufficient-balance";
  }
  if (status === 401 || status === 403) {
    return BALANCE_BODY_PATTERN.test(body)
      ? "insufficient-balance"
      : "key-refused";
  }
  if (status === 429) {
    return "upstream-overloaded";
  }
  return status >= 500 && status <= 599 ? "provider-unreachable" : null;
}

/**
 * Route refusal of a compute.cheap request before any output: its HTTP
 * status (computeCheapUnavailableKind) or no answer at all. A user abort is
 * never a refusal.
 */
export function classifyComputeCheapRouteRefusal(
  error: Error | APICallError,
): RouteRefusalKind | null {
  if (isAbort(error)) {
    return null;
  }
  if (!APICallError.isInstance(error)) {
    // The fetch itself failed (connection refused / reset, DNS, TLS).
    return error instanceof TypeError ? "provider-unreachable" : null;
  }
  if (error.statusCode === undefined) {
    return "provider-unreachable";
  }
  const kind = computeCheapUnavailableKind(
    error.statusCode,
    error.responseBody ?? "",
  );
  // A refused key cannot serve anyone: the request moves like an outage.
  return kind === "key-refused" ? "provider-unreachable" : kind;
}

/**
 * Create a compute.cheap chat provider for the AI SDK.
 */
export function createComputeCheap(
  logger: EndpointLogger,
  // Explicit fetch: the fixture engine binds record/replay per execution
  // chain (createFixtureFetch); plain live fetch otherwise. Never global.
  fetchImpl: typeof globalThis.fetch,
): {
  chat: (modelId: string) => OpenAICompatibleChatLanguageModel;
  chatCompletionRequest: RouteChatRequest;
} {
  const customFetch = async (
    input: RequestInfo | URL,
    init?: RequestInit,
    requestModel?: string,
  ): Promise<Response> => {
    const body = typeof init?.body === "string" ? init.body : undefined;
    if (body !== undefined) {
      logProviderRequest("compute-cheap", body);
    }
    const model = requestModel ?? readRequestModel(body);
    const fetched = await fetchImpl(input, init).then(
      (response) => ({ ok: true as const, response }),
      (error: Error) => ({ ok: false as const, error }),
    );
    if (!fetched.ok) {
      if (!isAbort(fetched.error)) {
        logger.error(`[${COMPUTE_CHEAP_LABEL}] Network error`, {
          error: fetched.error.message,
          model,
          requestChars: wireMediaChars(body ?? ""),
        });
        holdRoute(model, "provider-unreachable", null);
      }
      return Promise.reject(fetched.error);
    }
    const response = fetched.response;
    if (response.ok) {
      return readNativeChatResponse(response, {
        logger,
        provider: COMPUTE_CHEAP_LABEL,
        model,
        signal: init?.signal,
      });
    }
    const upstreamError = summarizeUpstreamError(
      COMPUTE_CHEAP_LABEL,
      response.status,
      response.headers,
      await response.text(),
    );
    const requestId = response.headers.get("x-request-id");
    const kind = computeCheapUnavailableKind(
      response.status,
      upstreamError.body,
    );
    logger.error(`[${COMPUTE_CHEAP_LABEL}] API Error`, {
      apiProvider: ApiProvider.COMPUTE_CHEAP,
      status: response.status,
      statusText: response.statusText,
      body: upstreamError.summary,
      cfRay: upstreamError.cfRay,
      requestId,
      kind,
      model,
      requestChars: wireMediaChars(body ?? ""),
    });
    if (kind === "insufficient-balance") {
      holdAccount(response, upstreamError.body);
    } else if (kind !== null) {
      holdRoute(model, kind, requestId);
    }
    return upstreamErrorResponse(response, upstreamError);
  };

  /**
   * Our prepaid balance cannot cover requests: every compute.cheap route is
   * skipped until the re-probe. compute.cheap has no balance API, so the
   * first refusal of an episode is the low-balance alert.
   */
  const holdAccount = (response: Response, body: string): void => {
    const { opened } = recordProviderAccountHold(ApiProvider.COMPUTE_CHEAP, {
      reason: "insufficient-balance",
      until: Date.now() + PROVIDER_BALANCE_REPROBE_MS,
      refusal: {
        status: response.status,
        statusText: response.statusText,
        body,
        contentType: response.headers.get("content-type"),
      },
    });
    if (!opened) {
      return;
    }
    // Ops mail (once per provider, reason and UTC day).
    void import("@/analytics/api-reliability/provider-cap-alert/repository")
      .then(({ ProviderCapAlertRepository }) =>
        ProviderCapAlertRepository.notifyExhausted(
          ApiProvider.COMPUTE_CHEAP,
          logger,
          new Date(),
          "insufficient-balance",
        ),
      )
      .catch((error: Error) => {
        logger.error(`[${COMPUTE_CHEAP_LABEL}] Provider hold alert failed`, {
          error: error.message,
        });
      });
  };

  /** New turns skip the route while it cannot serve (route-stall-breaker). */
  const holdRoute = (
    model: string | null,
    kind: Exclude<ComputeCheapUnavailableKind, "insufficient-balance">,
    providerRequestId: string | null,
  ): void => {
    if (model === null) {
      return;
    }
    recordRouteStall(ApiProvider.COMPUTE_CHEAP, model, {
      // 429 and a refused key hold the route for everyone; 5xx and network
      // failures may be one request's: held for its requester first.
      kind: kind === "provider-unreachable" ? "provider-unavailable" : kind,
      providerRequestId,
      requester: routeStallRequester(logger),
    });
  };

  return {
    chatCompletionRequest: (model, body, signal) =>
      customFetch(
        `${COMPUTE_CHEAP_BASE_URL}/chat/completions`,
        {
          method: "POST",
          headers: computeCheapHeaders(),
          body,
          signal,
        },
        model,
      ),
    chat: (modelId: string): OpenAICompatibleChatLanguageModel =>
      new OpenAICompatibleChatLanguageModel(modelId, {
        provider: ApiProvider.COMPUTE_CHEAP,
        headers: computeCheapHeaders,
        // Sends stream_options.include_usage on streamed requests.
        includeUsage: true,
        errorStructure: computeCheapErrorStructure,
        url: ({ path }) => `${COMPUTE_CHEAP_BASE_URL}${path}`,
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

/** A caller abort (user stop, closed client), never a provider failure. */
function isAbort(error: Error): boolean {
  return error.name === "AbortError" || error.name === "ResponseAborted";
}
