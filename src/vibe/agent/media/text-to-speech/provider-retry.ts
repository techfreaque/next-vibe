/**
 * Transient retry and user-facing error formatting for TTS provider HTTP calls.
 *
 * Upstream gateways (NanoGPT, OpenRouter, OpenAI, ElevenLabs, Eden AI) can
 * return transient 5xx / 429 / connect-timeout responses during outages (for
 * example NanoGPT 503 `async_billing_reservation_failed` or
 * `account_model_restriction_unavailable`). Without server-side retry and
 * error sanitization, a single upstream blip fails immediately and leaks raw
 * provider billing JSON to the user as if their own account balance failed.
 */

import { safeParseJSON } from "@ai-sdk/provider-utils";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type SuccessResponseType,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger, LoggerMetadata } from "next-vibe/logger/types";
import { z } from "zod";

import { summarizeUpstreamError } from "../../ai-stream/providers/wire/upstream-error";
import { pollDelay } from "../shared/poll-delay";
import { extractHeaderRequestId } from "../shared/provider-job-id";
import { parseRetryAfterMs } from "../shared/retry-after";
import type { TextToSpeechT } from "./i18n";

export { parseRetryAfterMs } from "../shared/retry-after";

const DEFAULT_MAX_ATTEMPTS = 3;
const DEFAULT_BASE_DELAY_MS = 500;
/**
 * Do not keep retrying after a single slow upstream call already consumed
 * most of the request window (for example a 46s upstream timeout returning 503).
 */
const DEFAULT_MAX_RETRY_WINDOW_MS = 25_000;
const MAX_USER_ERROR_CHARS = 300;
const MAX_DIAGNOSTIC_BODY_CHARS = 8192;
const PROVIDER_DIAGNOSTIC_TOKEN = /^[a-zA-Z0-9][a-zA-Z0-9_.:-]{0,127}$/;

const RETRYABLE_NETWORK_PATTERNS: readonly RegExp[] = [
  /connect timeout|timed? ?out|timeout/i,
  /fetch failed|network|socket hang up|econnreset|econnrefused|etimedout|enotfound|eai_again|epipe|und_err_/i,
];

const providerErrorBodySchema = z.object({
  error: z
    .union([
      z.string(),
      z.object({
        message: z.string().optional(),
        detail: z.string().optional(),
      }),
    ])
    .optional(),
  message: z.string().optional(),
  detail: z
    .union([
      z.string(),
      z.object({
        message: z.string().optional(),
      }),
    ])
    .optional(),
});

const providerRejectionSchema = z.object({
  error: z.object({
    code: z.string().nullish().catch(null),
    type: z.string().nullish().catch(null),
    param: z.string().nullish().catch(null),
  }),
});

const nativeErrorSchema = z.object({
  name: z.string().optional().catch(undefined),
  code: z.string().optional().catch(undefined),
  message: z.string().optional().catch(undefined),
});

export function ttsProviderHttpFailureClass(
  status: number,
  code: string | null,
): string {
  if (status === 429) {
    return code === "api_key_usd_limit" ? "daily-quota" : "rate-limit";
  }
  if (status === 408 || status === 504) {
    return "upstream-timeout";
  }
  if (status === 503) {
    return "upstream-unavailable";
  }
  return status >= 500 ? "upstream-server-error" : "upstream-rejected";
}

export function isRetryableTtsStatus(status: number): boolean {
  return status === 408 || status === 429 || (status >= 500 && status <= 599);
}

export function isRetryableTtsNetworkError(
  error: Error | { name?: string; message?: string; code?: string } | string,
): boolean {
  if (typeof error === "string") {
    return RETRYABLE_NETWORK_PATTERNS.some((pattern) => pattern.test(error));
  }
  if (error.name === "AbortError") {
    return false;
  }
  if (error.name === "TimeoutError") {
    return true;
  }
  const native = nativeErrorSchema.safeParse(error);
  const cause = nativeErrorSchema.safeParse(
    error instanceof Error ? error.cause : undefined,
  );
  if (cause.data?.name === "AbortError") {
    return false;
  }
  if (cause.data?.name === "TimeoutError") {
    return true;
  }
  const candidates = [
    error.message,
    native.data?.code,
    cause.data?.code,
    cause.data?.message,
  ].filter((value): value is string =>
    Boolean(value && value.trim().length > 0),
  );
  return candidates.some((candidate) =>
    RETRYABLE_NETWORK_PATTERNS.some((pattern) => pattern.test(candidate)),
  );
}

function diagnosticToken(value: string | null | undefined): string | null {
  return value && PROVIDER_DIAGNOSTIC_TOKEN.test(value) ? value : null;
}

export async function describeTtsProviderRejection(
  headers: Headers,
  rawBody: string,
): Promise<{
  providerErrorCode: string | null;
  providerErrorType: string | null;
  providerErrorField: string | null;
  providerRequestId: string | null;
  providerEdgeRay: string | null;
  providerErrorBodyKind:
    | "empty"
    | "structured-error"
    | "unrecognized"
    | "over-diagnostic-limit";
}> {
  const parsed =
    rawBody.length > 0 && rawBody.length <= MAX_DIAGNOSTIC_BODY_CHARS
      ? await safeParseJSON({ text: rawBody, schema: providerRejectionSchema })
      : null;
  const error = parsed?.success ? parsed.value.error : undefined;
  return {
    providerErrorCode: diagnosticToken(error?.code),
    providerErrorType: diagnosticToken(error?.type),
    providerErrorField: diagnosticToken(error?.param),
    providerRequestId: diagnosticToken(extractHeaderRequestId(headers)),
    providerEdgeRay: diagnosticToken(headers.get("cf-ray")),
    // Missing code/type/field alone cannot tell an empty gateway reply from
    // an unrecognized envelope. Keep that distinction without logging text.
    providerErrorBodyKind:
      rawBody.length > MAX_DIAGNOSTIC_BODY_CHARS
        ? "over-diagnostic-limit"
        : !rawBody.trim()
          ? "empty"
          : error
            ? "structured-error"
            : "unrecognized",
  };
}

export async function extractTtsProviderErrorMessage(
  providerLabel: string,
  status: number,
  headers: Headers,
  rawBody: string,
): Promise<string> {
  const upstream = summarizeUpstreamError(
    providerLabel,
    status,
    headers,
    rawBody,
  );
  if (upstream.isHtmlPage) {
    return upstream.summary;
  }
  const trimmed = rawBody.trim();
  if (!trimmed) {
    return `HTTP ${status}`;
  }
  const parsed = await safeParseJSON({
    text: trimmed,
    schema: providerErrorBodySchema,
  });
  if (parsed.success) {
    const { error, message, detail } = parsed.value;
    const candidate =
      typeof error === "string"
        ? error
        : (error?.message ??
          error?.detail ??
          message ??
          (typeof detail === "string" ? detail : detail?.message));
    if (candidate?.trim()) {
      return candidate.trim().slice(0, MAX_USER_ERROR_CHARS);
    }
  }
  return trimmed.slice(0, MAX_USER_ERROR_CHARS);
}

/** Shared text this long means the provider quoted what the user asked for. */
const QUOTED_INPUT_CHARS = 12;

function wordsOnly(value: string): string {
  return value
    .toLowerCase()
    .replaceAll(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/**
 * The provider's own words for a rejection, for the error log. A message that
 * repeats part of the spoken text is withheld: that text is private (prod
 * rFUuStWHZz4jjQgO 2026-12-24: a gateway 400 without code, type or field left
 * no hint of its cause).
 */
export async function ttsProviderMessageForLog(
  providerLabel: string,
  response: Pick<Response, "headers" | "status">,
  rawBody: string,
  spokenText: string,
): Promise<string> {
  const message = await extractTtsProviderErrorMessage(
    providerLabel,
    response.status,
    response.headers,
    rawBody,
  );
  const haystack = wordsOnly(message);
  const input = wordsOnly(spokenText);
  if (input.length === 0) {
    return message;
  }
  const width = Math.min(QUOTED_INPUT_CHARS, input.length);
  for (let start = 0; start + width <= input.length; start++) {
    if (haystack.includes(input.slice(start, start + width))) {
      return "withheld: repeats the request text";
    }
  }
  return message;
}

// Keep routing decisions independent of the localized error shown to the caller.
type TtsProviderFailure = ErrorResponseType & { availabilityFailure?: true };
export type TtsProviderResult<T> = SuccessResponseType<T> | TtsProviderFailure;

export function unavailableTtsProvider(t: TextToSpeechT): TtsProviderFailure {
  return {
    ...fail({
      message: t("post.errors.providerUnavailable"),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    }),
    availabilityFailure: true,
  };
}

/** The provider cannot serve this now, whatever the text: also NanoGPT's pause of a model family. */
export function isTtsAvailabilityRejection(detail: string): boolean {
  return (
    /^(?:restricted_jurisdiction|unsupported_country(?:_region_territory)?|country_not_supported|region_not_supported|geo(?:blocked|_restricted)|account_temporarily_restricted|model_unavailable|model_not_available|service_unavailable)$/i.test(
      detail,
    ) ||
    /(?:not (?:available|supported) in (?:your|this|the requested) (?:region|country|territory)|(?:country|region|territory) (?:is )?not supported|access to .{1,120}? is temporarily restricted|(?:service|provider|model) (?:is )?(?:temporarily )?unavailable)/i.test(
      detail,
    )
  );
}

export async function formatTtsProviderFailure(params: {
  providerLabel: string;
  status: number;
  headers: Headers;
  rawBody: string;
  t: TextToSpeechT;
}): Promise<TtsProviderFailure> {
  if (isRetryableTtsStatus(params.status) || params.status === 451) {
    return unavailableTtsProvider(params.t);
  }
  const detail = await extractTtsProviderErrorMessage(
    params.providerLabel,
    params.status,
    params.headers,
    params.rawBody,
  );
  const { providerErrorCode, providerErrorField } =
    await describeTtsProviderRejection(params.headers, params.rawBody);
  if (
    params.status === 400 &&
    /^input must contain speakable text\b/i.test(detail)
  ) {
    // The gateway validated the input before synthesis. A different voice
    // on the same route cannot make the same input speakable.
    return fail({
      message: params.t("post.errors.noText"),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }
  if (
    isTtsAvailabilityRejection(detail) ||
    (providerErrorCode && isTtsAvailabilityRejection(providerErrorCode))
  ) {
    return unavailableTtsProvider(params.t);
  }
  if (
    params.status === 400 &&
    (params.rawBody.trim() === "" ||
      (providerErrorCode === "TTS_PROVIDER_REJECTED" &&
        providerErrorField === null))
  ) {
    // The gateway refused this request without naming a field to correct.
    // Give the caller a way forward without retrying as an availability error.
    return fail({
      message: params.t("post.errors.providerRejectedSpeech", {
        error: detail,
      }),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
  }
  return fail({
    message: params.t("post.errors.conversionFailed", { error: detail }),
    errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
  });
}

type TtsHttpRetryEnd =
  | "caller-cancelled"
  | "non-retryable"
  | "attempt-limit"
  | "time-budget"
  | "provider-quota";

export type TtsRetryFetchResult =
  | {
      ok: true;
      response: Response;
      attempts: number;
      httpFailure?: {
        requestStartedAt: string;
        headersMs: number;
        elapsedMs: number;
        retryAfterMs: number | null;
        retryEnd: TtsHttpRetryEnd;
      };
    }
  | {
      ok: false;
      errorMessage: string;
      retryable: boolean;
      attempts: number;
      callerCancelled?: true;
      networkEvidence?: {
        errorName: string | null;
        errorCode: string | null;
        causeName: string | null;
        causeCode: string | null;
        elapsedMs: number;
        retryEnd: "non-retryable" | "attempt-limit" | "time-budget";
      };
    };

export type TtsFetchImpl = (
  input: string,
  init?: RequestInit,
) => Promise<Response>;

export interface FetchTtsWithRetryParams {
  fetchImpl: TtsFetchImpl;
  url: string;
  init: RequestInit;
  logger: EndpointLogger;
  providerLabel: string;
  context?: Record<string, string | number | boolean | null | undefined>;
  maxAttempts?: number;
  baseDelayMs?: number;
  maxRetryWindowMs?: number;
  now?: () => number;
  sleep?: (ms: number, lastResponse?: Response) => Promise<void>;
}

export async function fetchTtsWithRetry(
  params: FetchTtsWithRetryParams,
): Promise<TtsRetryFetchResult> {
  const maxAttempts = params.maxAttempts ?? DEFAULT_MAX_ATTEMPTS;
  const baseDelayMs = params.baseDelayMs ?? DEFAULT_BASE_DELAY_MS;
  const maxRetryWindowMs =
    params.maxRetryWindowMs ?? DEFAULT_MAX_RETRY_WINDOW_MS;
  const now = params.now ?? Date.now;
  const { signal } = params.init;
  const sleep =
    params.sleep ??
    ((ms: number, response?: Response): Promise<void> =>
      pollDelay(ms, response, signal ?? undefined));
  const startedAt = now();
  const failures: {
    message: string;
    evidence: Record<string, LoggerMetadata>;
  }[] = [];

  function finish(result: TtsRetryFetchResult): TtsRetryFetchResult {
    const recovered = result.ok && result.response.ok;
    const retryResponse = result.ok
      ? {
          status: result.response.status,
          providerRequestId: diagnosticToken(
            extractHeaderRequestId(result.response.headers),
          ),
          providerEdgeRay: diagnosticToken(
            result.response.headers.get("cf-ray"),
          ),
        }
      : null;
    for (const { message, evidence } of failures) {
      params.logger.error(message, evidence, {
        recovered,
        retryAttempts: result.attempts,
        retryResponse,
        occurrenceEvidence: {
          provider: evidence.provider,
          attempt: evidence.attempt,
          status: evidence.status,
          providerRequestId: evidence.providerRequestId,
          providerEdgeRay: evidence.providerEdgeRay,
          providerFailureClass: evidence.providerFailureClass,
          providerErrorCode: evidence.providerErrorCode,
          errorCode: evidence.errorCode,
          causeCode: evidence.causeCode,
          retryAfterMs: evidence.retryAfterMs,
          retryDelayMs: evidence.retryDelayMs,
          elapsedMs: evidence.elapsedMs,
          recovered,
          retryAttempts: result.attempts,
          retryStatus: retryResponse?.status ?? null,
          retryRequestId: retryResponse?.providerRequestId ?? null,
          retryEdgeRay: retryResponse?.providerEdgeRay ?? null,
        },
      });
    }
    return result;
  }

  function cancelled(attempts: number): TtsRetryFetchResult {
    return finish({
      ok: false,
      errorMessage: "Speech request cancelled by its caller",
      retryable: false,
      callerCancelled: true,
      attempts,
    });
  }

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    if (signal?.aborted) {
      return cancelled(attempt - 1);
    }
    const attemptStartedAt = now();
    try {
      const response = await params.fetchImpl(params.url, params.init);
      if (response.ok) {
        return finish({ ok: true, response, attempts: attempt });
      }

      const receivedAt = now();
      const elapsedMs = receivedAt - startedAt;
      const retryAfterMs = parseRetryAfterMs(response.headers, receivedAt);
      const delayMs = retryAfterMs ?? baseDelayMs * Math.pow(3, attempt - 1);
      const canRetry =
        isRetryableTtsStatus(response.status) &&
        !signal?.aborted &&
        attempt < maxAttempts &&
        elapsedMs + delayMs < maxRetryWindowMs;

      const finishHttpFailure = (
        retryEnd: TtsHttpRetryEnd,
      ): TtsRetryFetchResult =>
        finish({
          ok: true,
          response,
          attempts: attempt,
          httpFailure: {
            requestStartedAt: new Date(attemptStartedAt).toISOString(),
            headersMs: receivedAt - attemptStartedAt,
            elapsedMs,
            retryAfterMs,
            retryEnd,
          },
        });

      if (!canRetry) {
        return finishHttpFailure(
          signal?.aborted
            ? "caller-cancelled"
            : !isRetryableTtsStatus(response.status)
              ? "non-retryable"
              : attempt === maxAttempts
                ? "attempt-limit"
                : "time-budget",
        );
      }

      const nanoQuotaCheck =
        params.providerLabel === "NanoGPT" && response.status === 429;
      const rawBody = await (nanoQuotaCheck ? response.clone() : response)
        .text()
        .catch(() => "");
      const rejection = await describeTtsProviderRejection(
        response.headers,
        rawBody,
      );
      if (
        nanoQuotaCheck &&
        rejection.providerErrorCode === "api_key_usd_limit"
      ) {
        // The caller needs the original reply to fail over immediately.
        return finishHttpFailure("provider-quota");
      }
      const upstream = summarizeUpstreamError(
        params.providerLabel,
        response.status,
        response.headers,
        rawBody,
      );
      failures.push({
        message: "[TTS] Upstream provider transient error, retrying",
        evidence: {
          ...params.context,
          ...rejection,
          provider: params.providerLabel,
          attempt,
          maxAttempts,
          status: response.status,
          providerFailureClass: ttsProviderHttpFailureClass(
            response.status,
            rejection.providerErrorCode,
          ),
          retryAfterMs,
          retryDelayMs: delayMs,
          elapsedMs,
          error: upstream.summary,
        },
      });

      await sleep(delayMs, response);
    } catch (error) {
      if (
        signal?.aborted &&
        (error === signal.reason ||
          (error instanceof Error && error.name === "AbortError"))
      ) {
        return cancelled(attempt);
      }
      const parsed = parseError(error);
      const retryable = isRetryableTtsNetworkError(
        error instanceof Error ? error : parsed.message,
      );
      const elapsedMs = now() - startedAt;
      const delayMs = baseDelayMs * Math.pow(3, attempt - 1);
      const canRetry =
        retryable &&
        !signal?.aborted &&
        attempt < maxAttempts &&
        elapsedMs + delayMs < maxRetryWindowMs;
      const native = nativeErrorSchema.safeParse(error);
      const cause = nativeErrorSchema.safeParse(
        error instanceof Error ? error.cause : undefined,
      );
      const networkEvidence = {
        errorName: diagnosticToken(native.data?.name),
        errorCode: diagnosticToken(native.data?.code),
        causeName: diagnosticToken(cause.data?.name),
        causeCode: diagnosticToken(cause.data?.code),
        elapsedMs,
      };

      if (!canRetry) {
        return finish({
          ok: false,
          errorMessage: parsed.message,
          retryable,
          attempts: attempt,
          networkEvidence: {
            ...networkEvidence,
            retryEnd: !retryable
              ? "non-retryable"
              : attempt === maxAttempts
                ? "attempt-limit"
                : "time-budget",
          },
        });
      }

      failures.push({
        message: "[TTS] Upstream provider network error, retrying",
        evidence: {
          ...params.context,
          provider: params.providerLabel,
          providerFailureClass: /timed? ?out|timeout/i.test(parsed.message)
            ? "upstream-timeout"
            : "upstream-network",
          attempt,
          maxAttempts,
          retryDelayMs: delayMs,
          error: parsed.message,
          ...networkEvidence,
        },
      });

      await sleep(delayMs);
    }
  }

  return finish({
    ok: false,
    errorMessage: "TTS request exhausted retry attempts",
    retryable: true,
    attempts: maxAttempts,
  });
}
