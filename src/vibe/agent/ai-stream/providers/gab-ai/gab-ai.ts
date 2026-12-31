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

import {
  type MetadataExtractor,
  OpenAICompatibleChatLanguageModel,
} from "@ai-sdk/openai-compatible";
import type { LanguageModelV4 } from "@ai-sdk/provider";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";

import { agentEnv } from "../../../env";
import { pollDelay } from "../../../media/shared/poll-delay";
import { readProviderResponseDate } from "../../../media/shared/provider-job-id";
import { ApiProvider } from "../../../models/models";
import { ATTEMPT_REPLACE_HEADER } from "../openrouter/replacement-attempts";
import {
  isGabFrontierReserveProtected,
  recordQuotaHoldRefusal,
} from "../routing/quota-routes";
import {
  activeProviderAccountHold,
  isRouteStalled,
  PROVIDER_BALANCE_REPROBE_MS,
  providerAccountHoldRetryAfterSeconds,
  recordProviderAccountHold,
  recordRouteAnswer,
  recordRouteStall,
  routeStallRequester,
} from "../routing/route-stall-breaker";
import { logProviderRequest } from "../wire/debug-file-logger";
import { createPromptEngineeredProvider } from "../wire/openai-compatible-provider";
import { markResponseFailureLogged } from "../wire/provider-failure-receipt";
import {
  surfaceRefusalField,
  surfaceStreamRefusal,
} from "../wire/refusal-field";
import {
  requestOwesNoAnswer,
  withBufferedToolCalls,
} from "../wire/tool-call-delta-buffer";
import {
  summarizeUpstreamError,
  upstreamErrorResponse,
} from "../wire/upstream-error";
import {
  GAB_ARYA_PROVIDER_MODEL,
  parseGabLowBalanceCredits,
  readGabCredits,
} from "./gab-credits";

const GAB_AI_BASE_URL = "https://gab.ai/v1";
const GAB_RESERVATION_RETRY_DELAY_MS = 2500;
const GAB_RESERVATION_OVERLOAD_HOLD_MS = 60_000;
const GAB_TEMP_AUTH_CONTENTION_PATTERN =
  /other running requests have reserved credits|temporary authorization of \d+ credits/i;
const gabMetadata = (
  creditsUsed: number | undefined,
): Record<string, { creditsUsed: number }> =>
  creditsUsed === undefined ? {} : { [ApiProvider.GAB_AI]: { creditsUsed } };

const gabMetadataExtractor: MetadataExtractor = {
  extractMetadata: ({ parsedBody }) =>
    Promise.resolve(gabMetadata(readGabCredits(parsedBody))),
  createStreamExtractor: () => {
    let credits: number | undefined;
    return {
      processChunk: (chunk): void => {
        credits = readGabCredits(chunk) ?? credits;
      },
      buildMetadata: () => gabMetadata(credits),
    };
  },
};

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
  if (!outgoing.has(ATTEMPT_REPLACE_HEADER)) {
    return { init, replaceVisible: false };
  }
  const replaceVisible = outgoing.get(ATTEMPT_REPLACE_HEADER) === "1";
  outgoing.delete(ATTEMPT_REPLACE_HEADER);
  return { init: { ...init, headers: outgoing }, replaceVisible };
}

function recordGabLowBalanceHold(params: {
  readonly logger: EndpointLogger;
  readonly model: string;
  readonly status: number;
  readonly statusText: string;
  readonly body: string;
  readonly contentType: string | null;
  readonly providerRequestId: string | null;
  readonly neededCredits: number;
  readonly availableCredits: number;
}): void {
  const {
    logger,
    model,
    status,
    statusText,
    body,
    contentType,
    providerRequestId,
    neededCredits,
    availableCredits,
  } = params;
  recordQuotaHoldRefusal(ApiProvider.GAB_AI, model, neededCredits);
  const now = Date.now();
  const holdUntil = now + PROVIDER_BALANCE_REPROBE_MS;
  const accountWide = model === GAB_ARYA_PROVIDER_MODEL;
  let opened: boolean;
  if (accountWide) {
    ({ opened } = recordProviderAccountHold(ApiProvider.GAB_AI, {
      reason: "insufficient-balance",
      until: holdUntil,
      refusal: { status, statusText, body, contentType },
    }));
  } else {
    const route = { apiProvider: ApiProvider.GAB_AI, providerModel: model };
    opened = !isRouteStalled(route, now);
    recordRouteStall(
      ApiProvider.GAB_AI,
      model,
      {
        kind: "plan-route-refused",
        providerRequestId,
        holdMs: PROVIDER_BALANCE_REPROBE_MS,
      },
      now,
    );
  }
  const reason = "insufficient-balance";
  const accountEvidence = {
    provider: "GabAI",
    status,
    holdReason: reason,
    heldUntil: new Date(holdUntil).toISOString(),
    model,
    holdScope: accountWide ? "account" : "route",
    providerRequestId,
    accountEvidence: {
      availableCredits,
      requiredCredits: neededCredits,
    },
  };
  if (opened) {
    logger.warn(
      "[GabAI] Provider refused credit authorization",
      accountEvidence,
    );
    void import("@/analytics/api-reliability/provider-cap-alert/repository")
      .then(({ ProviderCapAlertRepository }) =>
        ProviderCapAlertRepository.notifyExhausted(
          ApiProvider.GAB_AI,
          logger,
          new Date(),
          reason,
          {
            availableBalance: `${String(availableCredits)} credits`,
            requiredBalance: `${String(neededCredits)} credits`,
          },
        ),
      )
      .catch((error: Error) => {
        logger.error("[GabAI] Provider hold alert failed", {
          error: error.message,
        });
      });
  } else {
    logger.info(OperationalOutcome.PROVIDER_ACCOUNT_HOLD_REFUSAL, {
      source: "provider-response",
      ...accountEvidence,
    });
  }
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
  const reservationRetryDelayMs =
    options?.reservationRetryDelayMs ?? GAB_RESERVATION_RETRY_DELAY_MS;

  const createFetch =
    (
      requestModel: string,
      includeCompletionRefusals = false,
    ): ((input: RequestInfo | URL, init?: RequestInit) => Promise<Response>) =>
    async (input, init) => {
      const { init: attemptInit, replaceVisible } = stripReplaceHeader(init);
      if (!includeCompletionRefusals && typeof attemptInit?.body === "string") {
        logProviderRequest("gab-ai", attemptInit.body);
      }
      const accountHold = activeProviderAccountHold(ApiProvider.GAB_AI);
      if (accountHold) {
        const retryAfterSeconds =
          providerAccountHoldRetryAfterSeconds(accountHold);
        logger.info(OperationalOutcome.PROVIDER_ACCOUNT_HOLD_REFUSAL, {
          provider: "GabAI",
          source: "provider-request",
          holdReason: accountHold.reason,
          status: accountHold.refusal.status,
          model: requestModel,
          retryAfterSeconds,
        });
        return new Response(accountHold.refusal.body, {
          status: accountHold.refusal.status,
          statusText: accountHold.refusal.statusText,
          headers: {
            "content-type":
              accountHold.refusal.contentType ?? "application/json",
            "retry-after": String(retryAfterSeconds),
          },
        });
      }
      if (
        requestModel !== GAB_ARYA_PROVIDER_MODEL &&
        isGabFrontierReserveProtected()
      ) {
        logger.info(
          "[GabAI] Frontier request skipped to preserve the Arya credit reserve",
          {
            model: requestModel,
          },
        );
        // Our own decision, not an outage at Gab: a 402 sends the request to
        // the model's next route at once, where a 503 was retried three times.
        return markResponseFailureLogged(
          Response.json(
            {
              error: {
                message:
                  "Insufficient balance: the remaining Gab plan credits are reserved for Arya.",
              },
            },
            { status: 402 },
          ),
        );
      }
      // A model's `refusal` field (dropped by the SDK) ends as the
      // content-filter refusal it is (shared/refusal-field.ts).
      const refusalField = { logger, provider: "GabAI", model: requestModel };
      const wrapStream = async (
        okResponse: Response,
        resendInit: RequestInit | undefined,
      ): Promise<Response> =>
        withBufferedToolCalls(
          includeCompletionRefusals
            ? await surfaceRefusalField(okResponse, refusalField)
            : surfaceStreamRefusal(okResponse, refusalField),
          {
            provider: "GabAI",
            providerModel: requestModel,
            logger,
            requiresTerminalEvent:
              replaceVisible && !requestOwesNoAnswer(resendInit?.body)
                ? "finish-or-done"
                : false,
            retry: {
              signal: resendInit?.signal,
              replaceVisible,
              resend: () =>
                fetchImpl(input, resendInit).then((resent) =>
                  surfaceStreamRefusal(resent, refusalField),
                ),
            },
            onLowBalance: ({
              neededCredits,
              availableCredits,
              providerRequestId,
              errorMessage,
            }) => {
              recordGabLowBalanceHold({
                logger,
                model: requestModel,
                status: 402,
                statusText: "Payment Required",
                body: JSON.stringify({ error: { message: errorMessage } }),
                contentType: "application/json",
                providerRequestId,
                neededCredits,
                availableCredits,
              });
            },
            // A stalled Gab route passes new turns to the model's next route.
            onRouteAnswer: (elapsedMs) =>
              recordRouteAnswer(
                ApiProvider.GAB_AI,
                requestModel,
                routeStallRequester(logger),
                elapsedMs,
              ),
            onUpstreamStall: (evidence) => {
              const record = recordRouteStall(
                ApiProvider.GAB_AI,
                requestModel,
                {
                  ...evidence,
                  requester: routeStallRequester(logger),
                },
              );
              logger.info("[GabAI] Upstream stall: route held for new turns", {
                model: requestModel,
                holdScope: record.scope,
                ...evidence,
                stallsInHold: record.stalls,
              });
            },
          },
        );
      const fetchAttempt = async (): Promise<{
        response: Response;
        requestStartedAt: Date;
        responseHeadersMs: number;
      }> => {
        const requestStartedAt = new Date();
        const startedAt = performance.now();
        const response = await fetchImpl(input, attemptInit);
        return {
          response,
          requestStartedAt,
          responseHeadersMs: Math.round(performance.now() - startedAt),
        };
      };
      let attempt = await fetchAttempt();
      let { response } = attempt;
      let previousContentionStatus: number | undefined;
      if (!response.ok) {
        let rawBody = await response.text();
        let isReservationContention =
          GAB_TEMP_AUTH_CONTENTION_PATTERN.test(rawBody);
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
            attempt = await fetchAttempt();
            response = attempt.response;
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
        }
        const upstreamError = summarizeUpstreamError(
          "GabAI",
          response.status,
          response.headers,
          rawBody,
        );
        const lowBalance =
          response.status === 402 ? parseGabLowBalanceCredits(rawBody) : null;
        if (lowBalance) {
          recordGabLowBalanceHold({
            logger,
            model: requestModel,
            status: response.status,
            statusText: response.statusText,
            body: upstreamError.body,
            contentType: response.headers.get("content-type"),
            providerRequestId: response.headers.get("x-request-id"),
            neededCredits: lowBalance.neededCredits,
            availableCredits: lowBalance.availableCredits,
          });
          return upstreamErrorResponse(response, upstreamError);
        }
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
        } else if (response.status === 500) {
          // A generic internal error identifies a failed request without
          // establishing that the flat-rate plan is unavailable to everyone.
          recordRouteStall(ApiProvider.GAB_AI, requestModel, {
            kind: "provider-unavailable",
            providerRequestId: response.headers.get("x-request-id"),
            requester: routeStallRequester(logger),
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
          gatewayReceipt: {
            proxyRequestId:
              response.headers
                .get("sb-request-id")
                ?.match(/^[a-z0-9_.:-]{1,128}$/i)?.[0] ?? null,
            requestStartedAt: attempt.requestStartedAt.toISOString(),
            responseDate: readProviderResponseDate(response.headers),
            responseHeadersMs: attempt.responseHeadersMs,
          },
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

  const promptEngineered = createPromptEngineeredProvider(
    logger,
    Object.assign(createFetch(GAB_ARYA_PROVIDER_MODEL, true), {
      preconnect: fetchImpl.preconnect,
    }),
    {
      label: "GabAI",
      provider: ApiProvider.GAB_AI,
      apiKey: agentEnv.GAB_AI_API_KEY,
      logTag: "gab-ai",
      url: ({ path }) => `${GAB_AI_BASE_URL}${path}`,
      waitForUsage: true,
      metadataExtractor: gabMetadataExtractor,
    },
  );

  return {
    chatCompletionRequest: (modelId, body, signal) =>
      createFetch(modelId)(`${GAB_AI_BASE_URL}/chat/completions`, {
        method: "POST",
        headers: gabHeaders(),
        body,
        signal,
      }),
    chat: (modelId: string): LanguageModelV4 =>
      modelId === GAB_ARYA_PROVIDER_MODEL
        ? // Arya sees tool schemas in its prompt. Preserve keys that OpenAI's
          // native structured output adapter would remove before prompt injection.
          promptEngineered.compatibleChat(modelId)
        : new OpenAICompatibleChatLanguageModel(modelId, {
            provider: ApiProvider.GAB_AI,
            headers: gabHeaders,
            includeUsage: true,
            metadataExtractor: gabMetadataExtractor,
            url: ({ path }) => `${GAB_AI_BASE_URL}${path}`,
            fetch: Object.assign(createFetch(modelId), {
              preconnect: fetchImpl.preconnect,
            }),
          }),
  };
}
