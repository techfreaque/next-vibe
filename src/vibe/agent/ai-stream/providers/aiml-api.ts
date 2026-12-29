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
 *
 * Unavailability by HTTP status (no real 402/429/5xx body seen yet,
 * 2026-12-15): 402 holds the provider account (insufficient balance), 429
 * holds the route (rate limited), 5xx and network failures hold the route for
 * the requester. The chat request then fails over to the model's next route
 * (classifyAimlApiRouteRefusal, core/route-refusal-failover.ts). The first
 * response of each error shape logs that shape (status, relevant headers,
 * JSON keys, error name/type/code; never request content), so the parsing
 * can be refined from real evidence.
 */

import "server-only";

import { createHash } from "node:crypto";

import {
  OpenAICompatibleChatLanguageModel,
  type ProviderErrorStructure,
} from "@ai-sdk/openai-compatible";
import { APICallError } from "@ai-sdk/provider";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { agentEnv } from "../../env";
import { aimlapiEndUserBlocks } from "../../media/image-generation/providers/aimlapi-end-user-block";
import { parseAimlApiFamilyRestriction } from "../../media/shared/aimlapi-family-restriction";
import {
  aimlapiGuard,
  parseAimlapiEndUserBlockUntil,
} from "../../media/shared/aimlapi-guard";
import { ApiProvider } from "../../models/models";
import type { AbsorbedChargeRecorder } from "../provider-costs/recorder";
import type { RouteRefusalKind } from "./content-refusal-failover";
import { parseJsonValue } from "./openrouter/routing";
import {
  activeProviderFamilyHold,
  PROVIDER_BALANCE_REPROBE_MS,
  PROVIDER_FAMILY_REPROBE_MS,
  recordProviderAccountHold,
  recordProviderFamilyHold,
  recordRouteStall,
  routeStallRequester,
} from "./route-stall-breaker";
import { logProviderRequest } from "./shared/debug-file-logger";
import { withGeminiThoughtSignatures } from "./shared/gemini-thought-signature";
import { markResponseFailureLogged } from "./shared/provider-failure-receipt";
import { surfaceRefusalField } from "./shared/refusal-field";
import { wireMediaChars } from "./shared/request-media";
import {
  aimlApiCostExtractor,
  readAimlApiCostUsd,
} from "./shared/upstream-cost";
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
  /**
   * Stores a request AI/ML API rejected (HTTP error, no output) as absorbed
   * provider cost, so the drain reconcile sees every request it received.
   */
  recordAbsorbedCharge?: AbsorbedChargeRecorder,
  /** Our model id of the route, for the absorbed row. */
  catalogModelId?: string,
  /** Per-end-user HMAC sent as OpenAI `user` and used for burst/block guards. */
  safetyIdentifier?: string,
): {
  chat: (modelId: string) => OpenAICompatibleChatLanguageModel;
  /**
   * One raw chat-completions request (a NanoGPT request failing over to this
   * route mid-stream; route-failover.ts). Same error handling and route holds
   * as the chat model's requests.
   */
  chatCompletionRequest: (
    modelId: string,
    body: string,
    signal: AbortSignal | null | undefined,
  ) => Promise<Response>;
} {
  const customFetch = async (
    input: RequestInfo | URL,
    init?: RequestInit,
  ): Promise<Response> => {
    const sentBody = typeof init?.body === "string" ? init.body : undefined;
    // Gemini rejects a replayed function call without its thought signature
    // (gemini-thought-signature.ts); this also covers bodies failed over
    // from another route (chatCompletionRequest).
    const signed =
      sentBody === undefined ? null : withGeminiThoughtSignatures(sentBody);
    const body = withAimlApiUserIdentifier(
      signed?.body ?? sentBody,
      safetyIdentifier,
    );
    if (signed && signed.signedToolNames.length > 0) {
      logger.info(
        `[${AIML_API_LABEL}] Gemini function calls replayed without a thought signature - sent Google's skip sentinel`,
        {
          calls: signed.signedToolNames.length,
          tools: [...new Set(signed.signedToolNames)],
        },
      );
    }
    if (body !== undefined) {
      logProviderRequest("aiml-api", body);
    }
    const model = readRequestModel(body);
    if (model !== null) {
      const familyHold = activeProviderFamilyHold(ApiProvider.AIMLAPI, model);
      if (familyHold) {
        logger.info(OperationalOutcome.PROVIDER_ACCOUNT_HOLD_REFUSAL, {
          source: "held-cache",
          holdReason: "model-family-restricted",
          provider: AIML_API_LABEL,
          family: familyHold.family,
          model,
          heldUntil: new Date(familyHold.until).toISOString(),
        });
        const replayedHeaders = new Headers();
        if (familyHold.refusal.contentType) {
          replayedHeaders.set("content-type", familyHold.refusal.contentType);
        }
        return markResponseFailureLogged(
          new Response(familyHold.refusal.body, {
            status: familyHold.refusal.status,
            statusText: familyHold.refusal.statusText,
            headers: replayedHeaders,
          }),
        );
      }
    }
    if (safetyIdentifier) {
      const blockedUntil = await aimlapiEndUserBlocks.blockedUntil(
        safetyIdentifier,
        Date.now(),
      );
      if (blockedUntil !== undefined) {
        logger.info(OperationalOutcome.PROVIDER_ACCOUNT_HOLD_REFUSAL, {
          source: "held-cache",
          holdReason: "end-user-blocked",
          provider: AIML_API_LABEL,
          model,
          blockedUntil: new Date(blockedUntil).toISOString(),
        });
        return markResponseFailureLogged(
          new Response(
            JSON.stringify({
              error: {
                message: `Usage policy restriction: requests for this end user are blocked until ${new Date(blockedUntil).toISOString()}.`,
              },
            }),
            {
              status: 403,
              headers: { "content-type": "application/json" },
            },
          ),
        );
      }
      if (model !== null) {
        const cooldownUntil = await aimlapiGuard.policyCooldownUntil(
          safetyIdentifier,
          model,
        );
        if (cooldownUntil !== undefined) {
          logger.info(OperationalOutcome.AIMLAPI_POLICY_COOLDOWN_REFUSED, {
            surface: "chat",
            model,
            cooldownUntil: new Date(cooldownUntil).toISOString(),
          });
          return markResponseFailureLogged(
            new Response(
              JSON.stringify({
                error: {
                  code: "content_policy_violation",
                  type: "content_policy_violation",
                  message: `Content policy cooldown active for this model family until ${new Date(cooldownUntil).toISOString()}. Try an uncensored model or retry later.`,
                },
              }),
              {
                status: 400,
                headers: { "content-type": "application/json" },
              },
            ),
          );
        }
      }
      const burst = await aimlapiGuard.consumeBurstLimit(
        safetyIdentifier,
        "chat",
      );
      if (!burst.allowed) {
        logger.info(OperationalOutcome.AIMLAPI_BURST_RATE_LIMITED, {
          surface: "chat",
          model,
          retryAfterSeconds: burst.retryAfterSeconds,
        });
        return markResponseFailureLogged(
          new Response(
            JSON.stringify({
              error: {
                message: `Rate limit exceeded. Retry after ${String(burst.retryAfterSeconds)}s.`,
                type: "rate_limit_error",
              },
            }),
            {
              status: 429,
              headers: {
                "content-type": "application/json",
                "retry-after": String(burst.retryAfterSeconds),
              },
            },
          ),
        );
      }
    }
    const startedAt = new Date();
    const fetched = await fetchImpl(
      input,
      body === sentBody ? init : { ...init, body },
    ).then(
      (response) => ({ ok: true as const, response }),
      (error: Error) => ({ ok: false as const, error }),
    );
    if (!fetched.ok) {
      if (!isAbort(fetched.error)) {
        // No answer at all (DNS, refused or reset connection, TLS).
        const shape = networkErrorShape(fetched.error);
        const firstOccurrence = isFirstErrorShape(shape);
        logger.error(`[${AIML_API_LABEL}] Network error`, {
          error: fetched.error.message,
          model,
          requestChars: wireMediaChars(body ?? ""),
          ...(firstOccurrence ? { errorShape: shape } : {}),
        });
        holdRoute(model, "provider-unreachable", null);
      }
      return Promise.reject(fetched.error);
    }
    const response = fetched.response;
    if (response.ok) {
      // A model's `refusal` field (dropped by the SDK) ends as the
      // content-filter refusal it is (prod 12-15 06:58: GPT-6.1 Terra ended
      // a tool-results step with `stop`, 4 output tokens and no text).
      return surfaceRefusalField(response, {
        logger,
        provider: AIML_API_LABEL,
        model,
        ...(safetyIdentifier && model !== null
          ? {
              onRefusal: () => {
                void aimlapiGuard.recordPolicyRefusal(safetyIdentifier, model);
              },
            }
          : {}),
      });
    }
    const upstreamError = summarizeUpstreamError(
      AIML_API_LABEL,
      response.status,
      response.headers,
      await response.text(),
    );
    const shape = httpErrorShape(
      response.status,
      response.headers,
      upstreamError.body,
      upstreamError.isHtmlPage,
    );
    const endUserBlockUntil = parseAimlapiEndUserBlockUntil(
      response.status,
      upstreamError.body,
    );
    if (endUserBlockUntil !== undefined && safetyIdentifier) {
      await aimlapiEndUserBlocks.record(
        safetyIdentifier,
        endUserBlockUntil,
        Date.now(),
      );
    }
    if (
      safetyIdentifier &&
      model !== null &&
      isAimlApiChatPolicyRefusal(response.status, upstreamError.body, shape)
    ) {
      await aimlapiGuard.recordPolicyRefusal(safetyIdentifier, model);
    }
    const kind = aimlApiUnavailableKind(response.status);
    if (kind !== "insufficient-balance" && recordAbsorbedCharge) {
      // The rejected request (re-sent by the SDK on 5xx, or failed over)
      // charged no wallet. AI/ML API bills reported usage
      // (meta.usage.usd_spent): its receipt when the error body carries one,
      // else 0 by that price rule (a rejection reports no usage). The row is
      // kept either way so the absorbed count shows the request.
      const errorJson = parseJsonValue(upstreamError.body);
      const reportedUsd =
        errorJson === undefined ? null : readAimlApiCostUsd(errorJson);
      const requestId = response.headers.get("x-request-id");
      void recordAbsorbedCharge({
        apiProvider: ApiProvider.AIMLAPI,
        modelId: catalogModelId ?? model ?? AIML_API_LABEL,
        providerModel: model ?? AIML_API_LABEL,
        providerJobId:
          requestId && /^[a-z0-9_.:-]{1,128}$/i.test(requestId)
            ? requestId
            : null,
        httpStatus: response.status,
        costUsd: reportedUsd ?? 0,
        startedAt,
        costSource:
          reportedUsd === null ? "catalog-price" : "provider-reported",
        keepZeroCost: true,
      });
    }
    const familyRestriction =
      model === null
        ? null
        : parseAimlApiFamilyRestriction(response.status, upstreamError.body);
    if (familyRestriction && model !== null) {
      const { hold, opened } = recordProviderFamilyHold(
        ApiProvider.AIMLAPI,
        model,
        {
          until: Date.now() + PROVIDER_FAMILY_REPROBE_MS,
          familyLabel: familyRestriction.familyLabel,
          modelOnly: true,
          refusal: {
            status: response.status,
            statusText: response.statusText,
            body: upstreamError.body,
            contentType: response.headers.get("content-type"),
          },
        },
      );
      const familyEvidence = {
        provider: AIML_API_LABEL,
        status: response.status,
        family: hold.family,
        familyLabel: hold.familyLabel,
        heldProviderModel: hold.providerModel,
        heldUntil: new Date(hold.until).toISOString(),
        model,
        cfRay: upstreamError.cfRay,
        ...(shape.accessDenialDigest && {
          accessDenialDigest: shape.accessDenialDigest,
          occurrenceEvidence: {
            model,
            providerRequestId:
              shape.requestId?.match(/^[a-z0-9_.:-]{1,128}$/i)?.[0] ?? null,
          },
        }),
      };
      if (opened) {
        logger.error(
          `[${AIML_API_LABEL}] Provider refused a model for our account`,
          familyEvidence,
        );
      } else {
        logger.info(OperationalOutcome.PROVIDER_ACCOUNT_HOLD_REFUSAL, {
          source: "provider-response",
          holdReason: "model-family-restricted",
          ...familyEvidence,
        });
      }
      return markResponseFailureLogged(
        upstreamErrorResponse(response, upstreamError),
      );
    }
    const firstOccurrence = isFirstErrorShape(shape);
    logger.error(`[${AIML_API_LABEL}] API Error`, {
      status: response.status,
      statusText: response.statusText,
      body: upstreamError.summary,
      cfRay: upstreamError.cfRay,
      model,
      requestChars: wireMediaChars(body ?? ""),
      ...(shape.accessDenialDigest && {
        accessDenialDigest: shape.accessDenialDigest,
        occurrenceEvidence: {
          model,
          providerRequestId:
            shape.requestId?.match(/^[a-z0-9_.:-]{1,128}$/i)?.[0] ?? null,
        },
      }),
      ...(firstOccurrence ? { errorShape: shape } : {}),
    });
    if (kind === "insufficient-balance") {
      // Our wallet cannot cover requests: every AI/ML API route is skipped
      // until the re-probe (auto top-up refills it).
      const { opened } = recordProviderAccountHold(ApiProvider.AIMLAPI, {
        reason: "insufficient-balance",
        until: Date.now() + PROVIDER_BALANCE_REPROBE_MS,
        refusal: {
          status: response.status,
          statusText: response.statusText,
          body: upstreamError.body,
          contentType: response.headers.get("content-type"),
        },
      });
      if (opened) {
        // Ops mail (once per provider, reason and UTC day).
        void import("@/analytics/api-reliability/provider-cap-alert/repository")
          .then(({ ProviderCapAlertRepository }) =>
            ProviderCapAlertRepository.notifyExhausted(
              ApiProvider.AIMLAPI,
              logger,
              new Date(),
              "insufficient-balance",
            ),
          )
          .catch((error: Error) => {
            logger.error(`[${AIML_API_LABEL}] Provider hold alert failed`, {
              error: error.message,
            });
          });
      }
    } else if (kind !== null) {
      holdRoute(model, kind, response.headers.get("x-request-id"));
    }
    const failureResponse = upstreamErrorResponse(response, upstreamError);
    return shape.accessDenialDigest
      ? markResponseFailureLogged(failureResponse)
      : failureResponse;
  };

  /** New turns skip the route while it cannot serve (route-stall-breaker). */
  const holdRoute = (
    model: string | null,
    kind: "upstream-overloaded" | "provider-unreachable",
    providerRequestId: string | null,
  ): void => {
    if (model === null) {
      return;
    }
    recordRouteStall(ApiProvider.AIMLAPI, model, {
      // 429: the vendor rate-limited the route (held for everyone); 5xx and
      // network failures may be one request's: held for its requester first.
      kind:
        kind === "upstream-overloaded"
          ? "upstream-overloaded"
          : "provider-unavailable",
      providerRequestId,
      requester: routeStallRequester(logger),
    });
  };

  return {
    // The body already names the route's model (route-failover.ts sets it),
    // so the model argument is not read here.
    chatCompletionRequest: (...[, body, signal]) =>
      customFetch(`${AIML_API_BASE_URL}/chat/completions`, {
        method: "POST",
        headers: aimlApiHeaders(),
        body,
        signal,
      }),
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
const requestJsonObjectSchema = z.record(z.string(), z.json());

function withAimlApiUserIdentifier(
  body: string | undefined,
  safetyIdentifier: string | undefined,
): string | undefined {
  if (body === undefined || !safetyIdentifier) {
    return body;
  }
  try {
    const parsed = requestJsonObjectSchema.safeParse(JSON.parse(body));
    if (!parsed.success || Object.hasOwn(parsed.data, "user")) {
      return body;
    }
    return JSON.stringify({ ...parsed.data, user: safetyIdentifier });
  } catch {
    return body;
  }
}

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

/**
 * Which unavailability an AI/ML API HTTP status means, by status alone:
 * 402 = our balance, 429 = rate limit, 5xx = provider failure. Null for any
 * other status (a bad request stays the caller's error).
 */
export function aimlApiUnavailableKind(
  status: number,
):
  | "insufficient-balance"
  | "upstream-overloaded"
  | "provider-unreachable"
  | null {
  if (status === 402) {
    return "insufficient-balance";
  }
  if (status === 429) {
    return "upstream-overloaded";
  }
  return status >= 500 && status <= 599 ? "provider-unreachable" : null;
}

const contentPolicyCodeSchema = z.object({
  error: z.object({
    code: z.enum(["content_policy_violation", "moderation_blocked"]),
  }),
});

function isAimlApiContentPolicyCode(body: string): boolean {
  try {
    return contentPolicyCodeSchema.safeParse(JSON.parse(body)).success;
  } catch {
    return false;
  }
}

function isAimlApiChatPolicyRefusal(
  status: number,
  body: string,
  shape: AimlApiErrorShape,
): boolean {
  if (status !== 400) {
    return false;
  }
  if (
    shape.errorCode === "content_policy_violation" ||
    shape.errorCode === "moderation_blocked" ||
    shape.errorType === "content_policy_violation"
  ) {
    return true;
  }
  return /\b(?:content[ _-]policy|usage policy|safety system|moderation_blocked|content_filter)\b/i.test(
    body,
  );
}

/**
 * Route refusal of an AI/ML API request before any output: the HTTP status
 * (aimlApiUnavailableKind) or no answer at all (network failure). A user
 * abort is never a refusal.
 */
export function classifyAimlApiRouteRefusal(
  error: Error | APICallError,
): RouteRefusalKind | null {
  if (isAbort(error)) {
    return null;
  }
  if (!APICallError.isInstance(error)) {
    // The fetch itself failed (connection refused / reset, DNS, TLS).
    return error instanceof TypeError ? "provider-unreachable" : null;
  }
  if (
    error.statusCode === 400 &&
    typeof error.responseBody === "string" &&
    isAimlApiContentPolicyCode(error.responseBody)
  ) {
    return "content-policy";
  }
  if (
    error.statusCode === 403 &&
    typeof error.responseBody === "string" &&
    parseAimlApiFamilyRestriction(403, error.responseBody) !== null
  ) {
    return "model-family-restricted";
  }
  return error.statusCode === undefined
    ? "provider-unreachable"
    : aimlApiUnavailableKind(error.statusCode);
}

/** A caller abort (user stop, closed client), never a provider failure. */
function isAbort(error: Error): boolean {
  return error.name === "AbortError" || error.name === "ResponseAborted";
}

/** The structure of an error answer, without any request or message text. */
export type AimlApiErrorShape = {
  readonly status: number | null;
  readonly contentType: string | null;
  readonly retryAfter: string | null;
  readonly requestId: string | null;
  readonly cfRay: string | null;
  readonly isHtmlPage: boolean;
  readonly topLevelKeys: string[];
  readonly errorKeys: string[];
  readonly errorName: string | null;
  readonly errorType: string | null;
  readonly errorCode: string | null;
  readonly accessDenialDigest?: string;
};

const errorShapeBodySchema = z.record(z.string(), z.json());

const errorFieldSchema = z.object({
  name: z.string().nullish().catch(null),
  message: z.string().nullish().catch(null),
  type: z.string().nullish().catch(null),
  code: z.union([z.string(), z.number()]).nullish().catch(null),
});

export function httpErrorShape(
  status: number,
  headers: Headers,
  body: string,
  isHtmlPage: boolean,
): AimlApiErrorShape {
  let json: z.infer<typeof errorShapeBodySchema> | undefined;
  try {
    json = isHtmlPage
      ? undefined
      : errorShapeBodySchema.safeParse(JSON.parse(body)).data;
  } catch {
    json = undefined;
  }
  const errorValue = json?.["error"];
  const errorRecord =
    errorValue !== null &&
    typeof errorValue === "object" &&
    !Array.isArray(errorValue)
      ? errorValue
      : undefined;
  const errorFields = errorRecord
    ? errorFieldSchema.safeParse(errorRecord).data
    : undefined;
  const code = errorFields?.code;
  // The same access decision can refuse several served models. The envelope
  // carries unique timestamps and receipt ids, so use the provider's reason.
  const accessDenialDigest =
    status === 403 &&
    errorFields?.name === "ForbiddenException" &&
    errorFields.message
      ? createHash("sha256")
          .update(errorFields.message)
          .digest("hex")
          .slice(0, 16)
      : undefined;
  return {
    status,
    contentType: headers.get("content-type"),
    retryAfter: headers.get("retry-after"),
    requestId: headers.get("x-request-id"),
    cfRay: headers.get("cf-ray"),
    isHtmlPage,
    topLevelKeys: json ? Object.keys(json).toSorted() : [],
    errorKeys: errorRecord ? Object.keys(errorRecord).toSorted() : [],
    errorName: errorFields?.name ?? null,
    // A string `error` names the type itself.
    errorType:
      errorFields?.type ??
      (typeof errorValue === "string" ? "string-error" : null),
    errorCode: code === null || code === undefined ? null : String(code),
    ...(accessDenialDigest && { accessDenialDigest }),
  };
}

const networkCauseSchema = z.object({
  code: z.string().nullish().catch(null),
});

function networkErrorShape(error: Error): AimlApiErrorShape {
  const cause = networkCauseSchema.safeParse(error.cause).data;
  return {
    status: null,
    contentType: null,
    retryAfter: null,
    requestId: null,
    cfRay: null,
    isHtmlPage: false,
    topLevelKeys: [],
    errorKeys: [],
    errorName: error.name,
    errorType: "network",
    errorCode: cause?.code ?? null,
  };
}

declare global {
  // eslint-disable-next-line no-var
  var __vibeAimlApiErrorShapes: Set<string> | undefined;
}

const seenErrorShapes: Set<string> = (globalThis.__vibeAimlApiErrorShapes ??=
  new Set<string>());

/** True the first time this process sees an error of this shape. */
export function isFirstErrorShape(shape: AimlApiErrorShape): boolean {
  const key = [
    shape.status,
    shape.isHtmlPage,
    shape.topLevelKeys.join(","),
    shape.errorKeys.join(","),
    shape.errorName,
    shape.errorType,
    shape.errorCode,
  ].join("|");
  if (seenErrorShapes.has(key)) {
    return false;
  }
  seenErrorShapes.add(key);
  return true;
}
