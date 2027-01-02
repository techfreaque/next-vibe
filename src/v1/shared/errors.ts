/**
 * Wire-format-neutral error for the /v1 surface. The shared pipeline (gate,
 * model resolution, credit pre-flight) produces these; each wire format
 * (OpenAI chat/responses, Anthropic messages) renders them in its own shape.
 */

import { APICallError, RetryError, StreamProviderError } from "ai";
import {
  classifyRouteRefusal,
  isModelFamilyPause,
  isProviderPolicyUnavailable,
  isUnsupportedModelRoute,
} from "next-vibe/agent/ai-stream/providers/routing/content-refusal-failover";
import {
  isProviderFailureLogged,
  pendingProviderReceiptKey,
} from "next-vibe/agent/ai-stream/providers/wire/provider-failure-receipt";
import { OVERLOADED_MODEL_CODES } from "next-vibe/agent/ai-stream/providers/wire/upstream-error";
import {
  PROVIDER_REQUEST_CONTEXT_CODE,
  ProviderRequestContextError,
} from "next-vibe/agent/ai-stream/repository/billing/provider-request-budget";
import { upstreamHttpAttempt } from "next-vibe/agent/ai-stream/repository/errors/error-utils";
import {
  explicitUpstreamHttpStatus,
  providerErrorTranslationKey,
} from "next-vibe/agent/ai-stream/repository/errors/provider-error-key";
import { isContextOverflowText } from "next-vibe/agent/ai-stream/repository/loop/prompt-size";
import type {
  InferenceAccessRefusal,
  StreamingResponse,
} from "next-vibe/core/route/response.schema";
import {
  HANDLED_OUTCOME_HEADER,
  HANDLED_OUTCOME_PROVIDER_ACCOUNT_HOLD,
} from "next-vibe/realtime/core/proxy-timing";
import { z } from "zod";

import { API_KEY_UPSTREAM_RATE_LIMIT_RETRY_AFTER_SECONDS } from "@/api-keys/constants";

import type { V1T } from "../i18n";

export type OpenAiErrorKind =
  | "invalid_request_error"
  | "authentication_error"
  | "permission_error"
  | "insufficient_quota"
  | "rate_limit_error"
  | "not_found_error"
  | "server_error";

export interface V1Error {
  status: number;
  message: string;
  type: OpenAiErrorKind;
  code: string | null;
  param: string | null;
  headers: Record<string, string>;
  inferenceAccess?: InferenceAccessRefusal;
  /** Price of a call refused above the caller's max_credits. */
  credits?: number;
}

export function v1Error(
  status: number,
  message: string,
  type: OpenAiErrorKind,
  code: string | null,
  param: string | null = null,
  headers: Record<string, string> = {},
): V1Error {
  return { status, message, type, code, param, headers };
}

/** Renders a V1Error as the HTTP response of one wire format. */
export type V1ErrorRenderer = (error: V1Error) => StreamingResponse;

/** Extracted upstream HTTP 429 signal with its Retry-After value. */
export interface UpstreamRateLimit {
  retryAfter: string;
  message: string;
  supplierReceipt?: {
    code: string | number | null;
    requestId: string | null;
  };
  /**
   * The 429 is our own provider credential's spend cap (NanoGPT
   * `api_key_usd_limit`), not a per-caller rate limit.
   */
  providerBudgetExhausted?: boolean;
  modelOverloaded?: boolean;
  /** Venice identifies this as model capacity, independent of caller quota. */
  veniceModelOverloaded?: boolean;
}

const PROVIDER_BUDGET_CODE = "api_key_usd_limit";
/** Neutral text for callers; the provider's budget details stay in our logs. */
const PROVIDER_CAPACITY_MESSAGE = "model capacity is exhausted for now";
const veniceReceiptSchema = z.object({ venice_request_id: z.string().uuid() });

function findApiCallError(error: Error | undefined): APICallError | undefined {
  if (!error) {
    return undefined;
  }
  if (APICallError.isInstance(error)) {
    return error;
  }
  if (RetryError.isInstance(error)) {
    if (APICallError.isInstance(error.lastError)) {
      return error.lastError;
    }
    for (let i = error.errors.length - 1; i >= 0; i--) {
      const item = error.errors[i];
      if (APICallError.isInstance(item)) {
        return item;
      }
    }
  }
  if (APICallError.isInstance(error.cause)) {
    return error.cause;
  }
  if (RetryError.isInstance(error.cause)) {
    if (APICallError.isInstance(error.cause.lastError)) {
      return error.cause.lastError;
    }
  }
  return undefined;
}

export function upstreamFailureReceipt(error: Error | undefined): {
  logged: boolean;
  requestId: string | null;
  /** Receipt the provider's wrapper holds for a further try of its host. */
  pendingKey?: string;
} {
  const pendingKey = pendingProviderReceiptKey(error);
  const apiError = findApiCallError(error);
  return {
    logged: isProviderFailureLogged(error),
    requestId: apiError
      ? upstreamHttpAttempt(apiError).providerRequestId
      : null,
    ...(pendingKey === undefined ? {} : { pendingKey }),
  };
}

function extractRetryAfterHeader(
  headers: Record<string, string> | undefined,
): string {
  if (headers) {
    let retryAfterMs: string | undefined;
    for (const [headerName, headerValue] of Object.entries(headers)) {
      const lower = headerName.toLowerCase();
      const trimmed = headerValue.trim();
      if (!trimmed) {
        continue;
      }
      if (lower === "retry-after") {
        return trimmed;
      }
      if (lower === "retry-after-ms") {
        retryAfterMs = trimmed;
      }
    }
    if (retryAfterMs !== undefined) {
      const ms = Number(retryAfterMs);
      if (Number.isFinite(ms) && ms > 0) {
        return String(Math.max(1, Math.ceil(ms / 1000)));
      }
    }
  }
  return String(API_KEY_UPSTREAM_RATE_LIMIT_RETRY_AFTER_SECONDS);
}

/**
 * Detects an upstream provider HTTP 429 (direct APICallError or wrapped in
 * AI SDK RetryError) so /v1 can pass through 429 with Retry-After instead of
 * masking it as a 502.
 */
export function extractUpstreamRateLimit(
  error: Error | undefined,
): UpstreamRateLimit | undefined {
  const apiError = findApiCallError(error);
  if (!apiError || apiError.statusCode !== 429) {
    return undefined;
  }
  const providerBudgetExhausted =
    apiError.responseBody?.includes(PROVIDER_BUDGET_CODE) === true;
  const { code, providerRequestId } = upstreamHttpAttempt(apiError);
  const modelOverloaded = OVERLOADED_MODEL_CODES.some((full) => full === code);
  return {
    retryAfter: extractRetryAfterHeader(apiError.responseHeaders),
    message: apiError.message,
    ...(code !== null || providerRequestId !== null
      ? { supplierReceipt: { code, requestId: providerRequestId } }
      : {}),
    ...(providerBudgetExhausted ? { providerBudgetExhausted } : {}),
    ...(modelOverloaded ? { modelOverloaded: true } : {}),
    ...(modelOverloaded && veniceReceiptSchema.safeParse(apiError.data).success
      ? { veniceModelOverloaded: true }
      : {}),
  };
}

export const UPSTREAM_PROVIDER_POLICY_UNAVAILABLE =
  "upstream_provider_policy_unavailable";

/** No answer at all: connection refused or reset, DNS, TLS, timeout. */
export const UPSTREAM_UNREACHABLE = "upstream_unreachable";

/**
 * Content-free class of an upstream failure for the outcome log:
 * Preserve provider HTTP statuses and busy signals from inside a stream.
 * Never contains the error message.
 */
export function upstreamErrorClass(error: Error | undefined): string {
  const apiError = findApiCallError(error);
  // The provider's own window refusal is ours too: a client compacts its
  // history on this code and gives up on an upstream error (prod kzF4M-N2).
  if (
    apiError instanceof ProviderRequestContextError ||
    (apiError?.statusCode === 400 &&
      isContextOverflowText(apiError.responseBody ?? apiError.message))
  ) {
    return PROVIDER_REQUEST_CONTEXT_CODE;
  }
  if (isUnsupportedModelRoute(apiError?.statusCode, apiError?.responseBody)) {
    return "upstream_model_unavailable";
  }
  if (
    isProviderPolicyUnavailable(apiError?.statusCode, apiError?.responseBody) ||
    isModelFamilyPause(apiError?.statusCode, apiError?.responseBody)
  ) {
    return UPSTREAM_PROVIDER_POLICY_UNAVAILABLE;
  }
  if (apiError?.statusCode !== undefined) {
    return `upstream_http_${apiError.statusCode}`;
  }
  const lost = apiError ?? error;
  if (lost && classifyRouteRefusal(lost) === "provider-unreachable") {
    return UPSTREAM_UNREACHABLE;
  }
  if (StreamProviderError.isInstance(error)) {
    const status =
      error.statusCode ?? explicitUpstreamHttpStatus(error.message);
    if (status !== undefined) {
      return `upstream_stream_http_${status}`;
    }
    if (providerErrorTranslationKey(error.message) === "errors.providerBusy") {
      return "upstream_stream_busy";
    }
  }
  const name = (error?.name ?? "Error").replaceAll(/[^A-Za-z0-9]/g, "");
  return `upstream_${name.slice(0, 48) || "Error"}`;
}

/**
 * 503 for a call whose provider account is held (spend cap until its reset,
 * balance until the re-probe, providers/route-stall-breaker.ts): nothing was
 * sent upstream or billed. The provider wrapper logged the episode once; the
 * marker header tells the proxy this 5xx is a counted outcome.
 */
export function providerAccountHoldError(
  retryAfterSeconds: number,
  t: V1T,
): V1Error {
  return v1Error(
    503,
    t("openai.upstreamRateLimited", { error: PROVIDER_CAPACITY_MESSAGE }),
    "server_error",
    "model_overloaded",
    null,
    {
      "Retry-After": String(retryAfterSeconds),
      [HANDLED_OUTCOME_HEADER]: HANDLED_OUTCOME_PROVIDER_ACCOUNT_HOLD,
    },
  );
}

/**
 * Format-neutral 429 error built from an upstream provider 429.
 * `providerAccountHeld`: the provider wrapper recorded (and logged) the
 * account refusal behind this 429, so the proxy only counts the 503.
 */
export function upstreamRateLimitError(
  rateLimit: UpstreamRateLimit,
  t: V1T,
  providerAccountHeld = false,
): V1Error {
  if (rateLimit.providerBudgetExhausted) {
    // Our upstream credential hit its daily cap. A 429 tells the caller to slow
    // down and leaks provider billing details; report a temporary 503 instead.
    return v1Error(
      503,
      t("openai.upstreamRateLimited", { error: PROVIDER_CAPACITY_MESSAGE }),
      "server_error",
      "model_overloaded",
      null,
      {
        "Retry-After": rateLimit.retryAfter,
        ...(providerAccountHeld
          ? {
              [HANDLED_OUTCOME_HEADER]: HANDLED_OUTCOME_PROVIDER_ACCOUNT_HOLD,
            }
          : {}),
      },
    );
  }
  if (rateLimit.veniceModelOverloaded) {
    return v1Error(
      503,
      t("openai.upstreamRateLimited", { error: PROVIDER_CAPACITY_MESSAGE }),
      "server_error",
      "model_overloaded",
      null,
      { "Retry-After": rateLimit.retryAfter },
    );
  }
  return v1Error(
    429,
    t("openai.upstreamRateLimited", { error: rateLimit.message }),
    "rate_limit_error",
    "rate_limit_exceeded",
    null,
    { "Retry-After": rateLimit.retryAfter },
  );
}
