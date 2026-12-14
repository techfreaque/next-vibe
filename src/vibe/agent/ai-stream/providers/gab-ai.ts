/**
 * Gab AI Provider (https://gab.ai/v1, OpenAI-compatible, flat-rate Gab Plus
 * plan credits).
 *
 * - Gab AI Arya (`arya`): tool calling emulated via prompt engineering
 *   (shared factory), fixed-cost model (no usage wait).
 * - Every other model (Claude, GPT, Gemini routes, `quotaFirst` in the
 *   catalog): native OpenAI tool calls pass through untouched, like NanoGPT.
 *   Probed 2026-12-09 (scratchpad report freedomgpt-gab-quota-1209): native
 *   tool calls answered on all 7 frontier/open models tried. The OpenAI-
 *   compatible chat model surfaces `reasoning` deltas and keeps tool schemas
 *   as sent.
 *
 * An error status or an upstream stall holds the route for new turns
 * (route-stall-breaker.ts), so they take the model's next route (NanoGPT)
 * instead of Gab until the hold ends.
 */

import "server-only";

import { OpenAICompatibleChatLanguageModel } from "@ai-sdk/openai-compatible";
import type { LanguageModelV4 } from "@ai-sdk/provider";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { agentEnv } from "../../env";
import { ApiProvider } from "../../models/models";
import { pollDelay } from "../../shared/poll-delay";
import { GARBLED_REPLACE_HEADER } from "./openrouter/garbled-guard";
import { isJsonRecord } from "./openrouter/routing";
import { recordRouteStall } from "./route-stall-breaker";
import { logProviderRequest } from "./shared/debug-file-logger";
import { createPromptEngineeredProvider } from "./shared/openai-compatible-provider";
import { withBufferedToolCalls } from "./shared/tool-call-delta-buffer";
import {
  summarizeUpstreamError,
  upstreamErrorResponse,
} from "./shared/upstream-error";

const GAB_AI_BASE_URL = "https://gab.ai/v1";
const GAB_RESERVATION_RETRY_DELAY_MS = 2500;
const GAB_RESERVATION_OVERLOAD_HOLD_MS = 60_000;
const GAB_TEMP_AUTH_CONTENTION_PATTERN =
  /other running requests have reserved credits|temporary authorization of \d+ credits/i;
const GAB_MAX_OUTPUT_CREDITS_PATTERN =
  /can use up to (\d+) credits based on its maximum output setting,?\s*but only (\d+) credits are available/i;

/**
 * Gab AI pre-authorizes `max_tokens * output_rate` credits per in-flight turn.
 * Sending 128k max output on Claude Sonnet / GPT-6.1 Terra reserves 127-268
 * credits per request, rejecting turns when the plan bucket dips below 268
 * credits and causing concurrent reservation contention (prod 2026-12-14
 * B2E1JMUQW7gKpLYP, 18bkjLZPHx4mYSo9, _5QoCLW5OsFNykwN, oc3mqhLy998hDdOT).
 * Capping per-turn output at 16k cuts temporary authorizations ~8x while
 * keeping long replies intact (Continue handles anything longer).
 */
export const GAB_AI_MAX_OUTPUT_TOKENS = 16_384;
const MIN_GAB_AI_AFFORDABLE_TOKENS = 1024;

/** Gab's own models: no native tool calls, prompt-engineered instead. */
const PROMPT_ENGINEERED_MODELS: ReadonlySet<string> = new Set(["arya"]);

function gabHeaders(): Record<string, string> {
  return {
    "Content-Type": "application/json",
    // eslint-disable-next-line i18next/no-literal-string
    Authorization: `Bearer ${agentEnv.GAB_AI_API_KEY}`,
  };
}

function stripReplaceHeader(init?: RequestInit): {
  readonly init: RequestInit | undefined;
  readonly replaceVisible: boolean;
} {
  if (!init?.headers) {
    return { init, replaceVisible: false };
  }
  const outgoing = new Headers(init.headers);
  if (!outgoing.has(GARBLED_REPLACE_HEADER)) {
    return { init, replaceVisible: false };
  }
  const replaceVisible = outgoing.get(GARBLED_REPLACE_HEADER) === "1";
  outgoing.delete(GARBLED_REPLACE_HEADER);
  return { init: { ...init, headers: outgoing }, replaceVisible };
}

function parseJsonObject(text: string): Record<string, z.infer<ReturnType<typeof z.json>>> | null {
  try {
    const parsed = z.json().safeParse(JSON.parse(text));
    if (!parsed.success || !isJsonRecord(parsed.data)) {
      return null;
    }
    return { ...parsed.data };
  } catch {
    return null;
  }
}

function capGabMaxTokens(body: string): string {
  const parsed = parseJsonObject(body);
  if (!parsed) {
    return body;
  }
  let changed = false;
  const maxTokens = parsed["max_tokens"];
  const maxCompletionTokens = parsed["max_completion_tokens"];
  if (
    typeof maxTokens === "number" &&
    maxTokens > GAB_AI_MAX_OUTPUT_TOKENS
  ) {
    parsed["max_tokens"] = GAB_AI_MAX_OUTPUT_TOKENS;
    changed = true;
  }
  if (
    typeof maxCompletionTokens === "number" &&
    maxCompletionTokens > GAB_AI_MAX_OUTPUT_TOKENS
  ) {
    parsed["max_completion_tokens"] = GAB_AI_MAX_OUTPUT_TOKENS;
    changed = true;
  }
  if (
    typeof maxTokens !== "number" &&
    typeof maxCompletionTokens !== "number"
  ) {
    parsed["max_tokens"] = GAB_AI_MAX_OUTPUT_TOKENS;
    changed = true;
  }
  return changed ? JSON.stringify(parsed) : body;
}

function fitGabAffordableMaxTokens(
  body: string,
  errorText: string,
): {
  readonly body: string;
  readonly neededCredits: number;
  readonly availableCredits: number;
  readonly previousMaxTokens: number;
  readonly nextMaxTokens: number;
} | null {
  const match = GAB_MAX_OUTPUT_CREDITS_PATTERN.exec(errorText);
  if (!match) {
    return null;
  }
  const neededCredits = Number(match[1]);
  const availableCredits = Number(match[2]);
  if (
    !Number.isFinite(neededCredits) ||
    !Number.isFinite(availableCredits) ||
    neededCredits <= 0 ||
    availableCredits <= 0 ||
    availableCredits >= neededCredits
  ) {
    return null;
  }
  const parsed = parseJsonObject(body);
  if (!parsed) {
    return null;
  }
  const maxTokens = parsed["max_tokens"];
  const maxCompletionTokens = parsed["max_completion_tokens"];
  const key =
    typeof maxCompletionTokens === "number"
      ? "max_completion_tokens"
      : "max_tokens";
  const previousMaxTokens =
    typeof maxCompletionTokens === "number"
      ? maxCompletionTokens
      : typeof maxTokens === "number"
        ? maxTokens
        : GAB_AI_MAX_OUTPUT_TOKENS;
  const nextMaxTokens = Math.floor(
    previousMaxTokens * (availableCredits / neededCredits) * 0.85,
  );
  if (
    nextMaxTokens < MIN_GAB_AI_AFFORDABLE_TOKENS ||
    nextMaxTokens >= previousMaxTokens
  ) {
    return null;
  }
  parsed[key] = nextMaxTokens;
  return {
    body: JSON.stringify(parsed),
    neededCredits,
    availableCredits,
    previousMaxTokens,
    nextMaxTokens,
  };
}

/**
 * Create a Gab AI provider: native tool calls for catalog routes of other
 * vendors' models, prompt-engineered tools for Gab's own Arya.
 */
export function createGabAI(
  logger: EndpointLogger,
  // Explicit fetch — the fixture engine binds record/replay per execution
  // chain (createFixtureFetch); plain live fetch otherwise. Never global.
  fetchImpl: typeof globalThis.fetch,
  options?: { readonly reservationRetryDelayMs?: number },
): {
  chat: (modelId: string) => LanguageModelV4;
  /**
   * One streamed chat-completions request outside the AI SDK, through the
   * same wrapper as the native `chat()` (error log, stall breaker, tool-call
   * buffer). A mid-stream route failover sends a request here
   * (route-failover.ts).
   */
  chatCompletionRequest: (
    modelId: string,
    body: string,
    signal: AbortSignal | null | undefined,
  ) => Promise<Response>;
} {
  const promptFetch = Object.assign(
    async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      const { init: cleanInit, replaceVisible } = stripReplaceHeader(init);
      return withBufferedToolCalls(await fetchImpl(input, cleanInit), {
        provider: "GabAI",
        providerModel: "arya",
        logger,
        retry: {
          signal: cleanInit?.signal,
          replaceVisible,
          resend: () => fetchImpl(input, cleanInit),
        },
      });
    },
    { preconnect: fetchImpl.preconnect },
  );
  const promptEngineered = createPromptEngineeredProvider(logger, promptFetch, {
    label: "GabAI",
    provider: ApiProvider.GAB_AI,
    apiKey: agentEnv.GAB_AI_API_KEY,
    logTag: "gab-ai",
    url: ({ path }) => `${GAB_AI_BASE_URL}${path}`,
    waitForUsage: false, // fixed-cost model
  });

  const reservationRetryDelayMs =
    options?.reservationRetryDelayMs ?? GAB_RESERVATION_RETRY_DELAY_MS;

  const createFetch =
    (
      requestModel: string,
    ): ((input: RequestInfo | URL, init?: RequestInit) => Promise<Response>) =>
    async (input, init) => {
      const { init: headerCleanInit, replaceVisible } =
        stripReplaceHeader(init);
      let attemptInit = headerCleanInit;
      if (typeof attemptInit?.body === "string") {
        const cappedBody = capGabMaxTokens(attemptInit.body);
        if (cappedBody !== attemptInit.body) {
          attemptInit = { ...attemptInit, body: cappedBody };
        }
        logProviderRequest("gab-ai", cappedBody);
      }
      const wrapStream = (
        okResponse: Response,
        resendInit: RequestInit | undefined,
      ): Response =>
        withBufferedToolCalls(okResponse, {
          provider: "GabAI",
          providerModel: requestModel,
          logger,
          retry: {
            signal: resendInit?.signal,
            replaceVisible,
            resend: () => fetchImpl(input, resendInit),
          },
          // A stalled Gab route passes new turns to the model's next route.
          onUpstreamStall: (evidence) => {
            const record = recordRouteStall(
              ApiProvider.GAB_AI,
              requestModel,
              evidence,
            );
            logger.info("[GabAI] Upstream stall: route held for new turns", {
              model: requestModel,
              ...evidence,
              stallsInHold: record.stalls,
            });
          },
        });
      let response = await fetchImpl(input, attemptInit);
      let previousContentionStatus: number | undefined;
      if (!response.ok) {
        let rawBody = await response.text();
        let isReservationContention =
          GAB_TEMP_AUTH_CONTENTION_PATTERN.test(rawBody);
        const fittedMaxTokens =
          !isReservationContention && typeof attemptInit?.body === "string"
            ? fitGabAffordableMaxTokens(attemptInit.body, rawBody)
            : null;
        if (isReservationContention && !attemptInit?.signal?.aborted) {
          previousContentionStatus = response.status;
          logger.info(
            "[GabAI] Retrying after concurrent credit reservation contention",
            {
              model: requestModel,
              status: response.status,
              providerRequestId: response.headers.get("x-request-id"),
            },
          );
          await pollDelay(
            reservationRetryDelayMs,
            response,
            attemptInit?.signal ?? undefined,
          );
          if (!attemptInit?.signal?.aborted) {
            response = await fetchImpl(input, attemptInit);
            if (response.ok) {
              logger.info(
                "[GabAI] Recovered after concurrent credit reservation contention",
                {
                  model: requestModel,
                  previousStatus: previousContentionStatus,
                  providerRequestId: response.headers.get("x-request-id"),
                },
              );
              return wrapStream(response, attemptInit);
            }
            rawBody = await response.text();
            isReservationContention =
              GAB_TEMP_AUTH_CONTENTION_PATTERN.test(rawBody);
          }
        } else if (fittedMaxTokens && !attemptInit?.signal?.aborted) {
          previousContentionStatus = response.status;
          const fittedInit: RequestInit = {
            ...attemptInit,
            body: fittedMaxTokens.body,
          };
          logger.info(
            "[GabAI] Retrying with lower max_tokens within available plan credits",
            {
              model: requestModel,
              status: response.status,
              neededCredits: fittedMaxTokens.neededCredits,
              availableCredits: fittedMaxTokens.availableCredits,
              previousMaxTokens: fittedMaxTokens.previousMaxTokens,
              nextMaxTokens: fittedMaxTokens.nextMaxTokens,
              providerRequestId: response.headers.get("x-request-id"),
            },
          );
          response = await fetchImpl(input, fittedInit);
          if (response.ok) {
            return wrapStream(response, fittedInit);
          }
          rawBody = await response.text();
          isReservationContention =
            GAB_TEMP_AUTH_CONTENTION_PATTERN.test(rawBody);
        }
        const upstreamError = summarizeUpstreamError(
          "GabAI",
          response.status,
          response.headers,
          rawBody,
        );
        // Transient in-flight credit reservation contention holds briefly
        // (escalating to the full hold if it repeats); real plan exhaustion,
        // daily limits, or outages hold for the full stall window. A 400
        // refuses this request only.
        if (isReservationContention) {
          recordRouteStall(ApiProvider.GAB_AI, requestModel, {
            kind: "upstream-overloaded",
            providerRequestId: response.headers.get("x-request-id"),
            holdMs: GAB_RESERVATION_OVERLOAD_HOLD_MS,
          });
        } else if (response.status !== 400) {
          recordRouteStall(ApiProvider.GAB_AI, requestModel, {
            kind: "plan-route-refused",
            providerRequestId: response.headers.get("x-request-id"),
          });
        }
        logger.error("[GabAI] API Error", {
          status: response.status,
          statusText: response.statusText,
          body: upstreamError.summary,
          upstreamResponseKind: upstreamError.isHtmlPage ? "edge-html" : "api",
          cfRay: upstreamError.cfRay,
          providerRequestId: response.headers.get("x-request-id"),
          retryAfter: response.headers.get("retry-after"),
          model: requestModel,
          ...(previousContentionStatus !== undefined && {
            attempts: 2,
            previousStatus: previousContentionStatus,
          }),
        });
        return upstreamErrorResponse(response, upstreamError);
      }
      return wrapStream(response, attemptInit);
    };

  return {
    chatCompletionRequest: (modelId, body, signal) =>
      createFetch(modelId)(`${GAB_AI_BASE_URL}/chat/completions`, {
        method: "POST",
        headers: gabHeaders(),
        body,
        signal,
      }),
    chat: (modelId: string): LanguageModelV4 =>
      PROMPT_ENGINEERED_MODELS.has(modelId)
        ? // Arya sees tool schemas in its prompt. Preserve keys that OpenAI's
          // native structured output adapter would remove before prompt injection.
          promptEngineered.compatibleChat(modelId)
        : new OpenAICompatibleChatLanguageModel(modelId, {
            provider: ApiProvider.GAB_AI,
            headers: gabHeaders,
            includeUsage: true,
            url: ({ path }) => `${GAB_AI_BASE_URL}${path}`,
            fetch: Object.assign(createFetch(modelId), {
              preconnect: fetchImpl.preconnect,
            }),
          }),
  };
}
