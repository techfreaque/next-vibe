/**
 * Route failover: a chat request that a host cannot or will not answer goes
 * to the model's next route before any output, instead of ending the turn.
 * `classifyRouteRefusal` decides which failures qualify: every failure of the
 * host itself (`hostFailureKind`), and refusals that another host may not
 * share, for example:
 *
 * - `content-policy`: HTTP 400 `content_policy_violation`. OpenRouter refuses
 *   every Anthropic / Google / OpenAI request of our account since
 *   2026-12-08, so NanoGPT is the only paid route for those models, and
 *   NanoGPT's upstream filter blocks some GPT prompts that Gab and the model
 *   itself answer (2026-12-09 probe: both GPT models refused a lock-picking
 *   how-to with 400 content_policy_violation; Gab answered).
 * - `model-family-restricted`: HTTP 403 `account_temporarily_restricted`, the
 *   provider paused one model family for our whole account until a stated
 *   time (prod 2026-12-12 01:58 UTC: "Access to Claude (Anthropic) is
 *   temporarily restricted for this account ... Current restriction ends at
 *   2026-12-13 00:33 UTC"). The NanoGPT wrapper holds the family
 *   (route-stall-breaker.ts) so new turns start on the next route.
 *
 * The refusal arrives before any stream byte, so nothing was shown or
 * billed. The wrapped model sends the same call options to the next route's
 * model; every later request of the turn stays there. `onFailover` runs
 * before the next route's first request, so the turn bills, logs and records
 * the route that actually served it. This wrapper moves a request once; the
 * next route's model carries its own wrapper for the host after it
 * (route-refusal-failover.ts). For streaming requests, `onOutcome` records
 * whether the replacement produced usable output.
 *
 * `continueBrokenAnswer` covers the other half: a stream that breaks after it
 * started (`answer-interrupted`) continues at the next route the same way, for
 * every model without a mid-stream failover of its own.
 */

import "server-only";

import type {
  LanguageModelV4,
  LanguageModelV4CallOptions,
  LanguageModelV4GenerateResult,
  LanguageModelV4StreamPart,
  LanguageModelV4StreamResult,
} from "@ai-sdk/provider";
import { APICallError } from "@ai-sdk/provider";
import { isAbortError } from "@ai-sdk/provider-utils";
import { z } from "zod";

import { parseAimlApiFamilyRestriction } from "../../../media/shared/aimlapi-family-restriction";
import { extractHeaderRequestId } from "../../../media/shared/provider-job-id";
import type { ModelOptionBase } from "../../../models/models";
import { promptOwesNoAnswer } from "../../repository/loop/helpers";
import { isStreamAbort } from "../../repository/run-state/constants";
import {
  ATTEMPT_REPLACED_MARKER_KEY,
  ROUTE_FAILOVER_RULE,
  UPSTREAM_BODY_READ_RETRY_RULE,
} from "../openrouter/replacement-attempts";
import {
  hasStreamFailureReceipt,
  markProviderFailureLogged,
} from "../wire/provider-failure-receipt";
import { pauseBeforeSameHost } from "../wire/same-host-pause";
import { UPSTREAM_COMPLETION_MISSING } from "../wire/tool-call-delta-buffer";
import { readNanoGptStreamReceiptId } from "../wire/upstream-cost";
import {
  OVERLOADED_MODEL_CODES,
  parseContentPolicyRefusal,
} from "../wire/upstream-error";
import { endedRouteCode } from "./ended-route-code";

const unsupportedModelErrorSchema = z.object({
  error: z.object({
    code: z.literal("model_not_supported"),
    param: z.literal("model"),
  }),
});

const familyRestrictionErrorSchema = z.object({
  error: z.object({
    message: z.string().nullish().catch(null),
    code: z.literal("account_temporarily_restricted"),
  }),
});

// Our own key's daily spend cap, answered with 429 instead of 402. NanoGPT
// counts a request's full output reservation, so it can refuse one while money
// is left. The user's request is fine: same class as an empty balance.
const keySpendCapErrorSchema = z.object({
  error: z.object({ code: z.literal("api_key_usd_limit") }),
});

const overloadedErrorSchema = z.object({
  error: z.object({ code: z.enum(OVERLOADED_MODEL_CODES) }),
});

const serviceUnavailableErrorSchema = z.object({
  error: z.object({
    code: z.enum(["model_temporarily_unavailable", "all_fallbacks_failed"]),
  }),
});

/**
 * A 503 whose own envelope says the host will not take this request again
 * (`failure.retryable: false`, any error code). Prod 2026-12-26 21:39
 * Rdyq9Ow2UPI3SSu_: NanoGPT answered a GLM 5.3 Abliterated turn three times
 * with `internal_error` / "Unable to authenticate" and `retryable: false`.
 * The SDK resent it anyway (a bare 503 counts as retryable) and the turn
 * ended, although the model has other hosts. The next host takes it first;
 * with no other host the SDK retries as before.
 */
const hostDeclinedRetryErrorSchema = z.object({
  failure: z.object({ retryable: z.literal(false) }),
});

/**
 * A 400 that names nothing about our request. A 400 that names a parameter,
 * a code (context length, tool schema, unsupported input) is the request
 * itself being invalid for every host and stays a final answer.
 */
const genericInvalidRequestErrorSchema = z.object({
  error: z.object({
    message: z.string().regex(/^invalid request parameters\b/i),
    type: z.literal("invalid_request_error"),
    // Prod 2026-12-23 U1YZPxqex4VrhhCv: the code can repeat the type.
    code: z.literal("invalid_request_error").nullish(),
    param: z.null().optional(),
  }),
});

/**
 * A 400 that speaks about the host's own suppliers: none of them takes this
 * request right now. It names a parameter, but the request is valid. Prod
 * 2026-12-30 bd0XqlN4M0BtAF-F: NanoGPT refused MiniMax M4 with the 524,288
 * output tokens its own catalog lists, and the turn ended although the model
 * has two more hosts.
 */
const noSupplierErrorSchema = z.object({
  error: z.object({ code: z.literal("no_allowed_provider_for_model") }),
});

const regionRestrictedErrorSchema = z.object({
  error: z.object({ code: z.literal("restricted_jurisdiction") }),
});

export const PROVIDER_POLICY_UNAVAILABLE_CODE = "dpa_policy_unavailable";

/** An explicit OpenAI content refusal completes the request across its hosts. */
export function endsOnContentRefusal(
  model: Pick<ModelOptionBase, "provider">,
): boolean {
  return model.provider === "openAI";
}

const providerPolicyUnavailableSchema = z.object({
  error: z.object({ code: z.literal(PROVIDER_POLICY_UNAVAILABLE_CODE) }),
});

/** The provider's policy lookup failed before it could decide the request. */
export function isProviderPolicyUnavailable(
  status: number | undefined,
  body: string | undefined,
): boolean {
  if (status !== 403 || !body) {
    return false;
  }
  try {
    return providerPolicyUnavailableSchema.safeParse(JSON.parse(body)).success;
  } catch {
    return false;
  }
}

const emptyResponseErrorSchema = z.object({
  error: z.object({
    code: z.literal("empty_response"),
  }),
});

/**
 * Internal response header stamped by the NanoGPT wrapper when the same
 * request shape returns `502 empty_response` repeatedly, signalling no
 * further identical retries on this route and immediate failover to the next
 * equivalent route.
 */
export const REPEATED_EMPTY_RESPONSE_HEADER = "x-vibe-empty-response-repeated";

/** Why a route refused a request before any output. */
export type RouteRefusalKind =
  | "content-policy"
  | "model-family-restricted"
  | "model-unavailable"
  | "upstream-overloaded"
  | "upstream-empty-response"
  | "insufficient-balance"
  // HTTP 403 `restricted_jurisdiction`: the provider's upstream for this
  // route refused our region for this request.
  | "region-restricted"
  // HTTP 400 without a named reason (no code, no param, only the host's
  // generic "Invalid request parameters") or for want of a supplier: this
  // host refused something another host of the same model may accept.
  | "request-rejected"
  // No answer at all, or a provider-side 5xx (AI/ML API: by status).
  | "provider-unreachable"
  // The provider broke off a stream it had already started to answer.
  | "answer-interrupted";

/** A provider's pause of one model family for our account. */
export interface ModelFamilyRestriction {
  /** The family as the provider named it ("Claude (Anthropic)"), if stated. */
  readonly familyLabel: string | null;
  /** When the provider said the pause ends (ms epoch), NaN if not stated. */
  readonly endsAt: number;
}

/**
 * NanoGPT's 403 `account_temporarily_restricted` body: the stated family and
 * end time, read from the documented message shape ("Access to <family> is
 * temporarily restricted ... Current restriction ends at YYYY-MM-DD HH:MM
 * UTC"). Null for any other answer.
 */
export function parseModelFamilyRestriction(
  status: number,
  body: string,
): ModelFamilyRestriction | null {
  if (status !== 403) {
    return null;
  }
  let json: z.infer<typeof familyRestrictionErrorSchema> | undefined;
  try {
    json = familyRestrictionErrorSchema.safeParse(JSON.parse(body)).data;
  } catch {
    return null;
  }
  if (!json) {
    return null;
  }
  const message = json.error.message ?? "";
  const label = /Access to (.{1,80}?) is temporarily restricted/i.exec(
    message,
  )?.[1];
  const end =
    /ends at (\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}(?::\d{2})?)\s*(?:UTC|Z)/i.exec(
      message,
    );
  return {
    familyLabel: label ?? null,
    endsAt: end ? Date.parse(`${end[1]}T${end[2]}Z`) : NaN,
  };
}

/**
 * The provider paused a model family for our whole account (NanoGPT or AI/ML
 * API). Its text names "content policy violations", but it says nothing about
 * this request, so it is never a refusal of the person's prompt or file.
 */
export function isModelFamilyPause(
  status: number | undefined,
  body: string | undefined,
): boolean {
  return (
    status === 403 &&
    body !== undefined &&
    (parseModelFamilyRestriction(status, body) !== null ||
      parseAimlApiFamilyRestriction(status, body) !== null)
  );
}

/**
 * A route that refused our region for this request (403
 * `restricted_jurisdiction` / "... not available in your region"). Shared by
 * the chat turn's route failover and the /v1 API's (prod 12-19 OG28: a /v1
 * stream got "Stream failed" on this refusal while the model had other
 * routes). `body` is the raw response body or, where only the parsed error
 * survives (the /v1 runner's error event), its message.
 */
export function isRegionRefusal(
  status: number | undefined,
  body: string,
): boolean {
  if (status !== 403) {
    return false;
  }
  if (/not available in your region/i.test(body)) {
    return true;
  }
  try {
    return regionRestrictedErrorSchema.safeParse(JSON.parse(body)).success;
  } catch {
    return false;
  }
}

// The provider rejected the selected model at its endpoint, even when its
// catalog listed that route. Another route for the same model can still serve.
// We only ever post to a provider's fixed completions URL, so a 404 or 410
// there names the model, whatever the body says. Prod 2026-12-24..26
// mybBkOE3mt8bD98p, n8shErEUiwyXocr3: NanoGPT answered its Ergo route with
// 404 and 46 requests failed although OpenUncensored serves the same model.
export function isUnsupportedModelRoute(
  status: number | undefined,
  body: string | undefined,
): boolean {
  if (endedRouteCode(status, body) || status === 404 || status === 410) {
    return true;
  }
  if (status !== 400 || body === undefined) {
    return false;
  }
  try {
    return unsupportedModelErrorSchema.safeParse(JSON.parse(body)).success;
  } catch {
    return false;
  }
}

/** The host itself could not answer: nothing about the request is wrong. */
const HOST_FAILURE_KINDS: ReadonlySet<RouteRefusalKind> = new Set([
  "insufficient-balance",
  "upstream-overloaded",
  "upstream-empty-response",
  "provider-unreachable",
]);

export function isHostFailure(kind: RouteRefusalKind): boolean {
  return HOST_FAILURE_KINDS.has(kind);
}

/**
 * What an HTTP status alone says about the host: our key or balance refused,
 * busy, timed out or broken. Null when the request itself can be the reason.
 */
export function hostFailureKind(
  status: number | undefined,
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
  return status === 401 ||
    status === 408 ||
    (status !== undefined && status >= 500 && status <= 599)
    ? "provider-unreachable"
    : null;
}

/**
 * Whether the host itself says that asking it again is useless: it named why
 * it is out, or its wrapper has spent the tries it allows. Only then may the
 * request go to a host below our margin, which comes last.
 */
export function hostGaveUp(error: Error): boolean {
  if (!APICallError.isInstance(error)) {
    // An in-stream refusal. A lost connection is worth another try.
    return !(error instanceof TypeError || isAbortError(error));
  }
  if (
    error.statusCode === 502 ||
    error.responseBody?.includes("model_temporarily_unavailable")
  ) {
    return !error.isRetryable;
  }
  return namedRouteRefusal(error) !== null;
}

/** A stop, never a failure. A host's own timeout carries an abort's name too. */
function isStop(error: Error): boolean {
  return (
    isStreamAbort(error) ||
    (isAbortError(error) && error.name !== "TimeoutError")
  );
}

/**
 * Which route refusal this is, if any: what the provider's answer names, else
 * what its status says about the host, else a host that gave no answer.
 */
export function classifyRouteRefusal(
  error: Error | APICallError,
): RouteRefusalKind | null {
  if (isStop(error) || (error.cause instanceof Error && isStop(error.cause))) {
    return null;
  }
  if (!APICallError.isInstance(error)) {
    // The fetch itself failed (connection refused or reset, DNS, TLS, timeout).
    return error instanceof TypeError || isAbortError(error)
      ? "provider-unreachable"
      : null;
  }
  if (error.statusCode === undefined) {
    return error.isRetryable ? "provider-unreachable" : null;
  }
  return namedRouteRefusal(error) ?? hostFailureKind(error.statusCode);
}

function namedRouteRefusal(error: APICallError): RouteRefusalKind | null {
  if (typeof error.responseBody !== "string") {
    return null;
  }
  // 402 is our own account at this provider: too little balance for this
  // request, however the provider words it. The user's request is fine, so
  // the next route takes it. Prod 2026-12-25 16:38-17:22: OpenUncensored's
  // `insufficient_quota` matched none of the wordings listed here before and
  // ended GLM 5.3 and Kimi K3.1 Pro Uncensored turns that had other routes.
  if (error.statusCode === 402) {
    return "insufficient-balance";
  }
  if (
    error.statusCode === 403 &&
    parseModelFamilyRestriction(403, error.responseBody)
  ) {
    return "model-family-restricted";
  }
  if (isProviderPolicyUnavailable(error.statusCode, error.responseBody)) {
    return "provider-unreachable";
  }
  // Prod 2026-12-19 07:44 SiMJVEVPSL3Cv6Hj: NanoGPT answered one request
  // on its OpenUncensored-backed DeepSeek V4.1 Flash route with 403
  // "Service is not available in your region." while the requests just
  // before and after on that route succeeded. Nothing was sent; the next
  // route can take it.
  if (isRegionRefusal(error.statusCode, error.responseBody)) {
    return "region-restricted";
  }
  if (error.statusCode === 429) {
    try {
      return keySpendCapErrorSchema.safeParse(JSON.parse(error.responseBody))
        .success
        ? "insufficient-balance"
        : overloadedErrorSchema.safeParse(JSON.parse(error.responseBody))
              .success
          ? "upstream-overloaded"
          : null;
    } catch {
      return null;
    }
  }
  if (error.statusCode === 503) {
    try {
      return z
        .union([serviceUnavailableErrorSchema, hostDeclinedRetryErrorSchema])
        .safeParse(JSON.parse(error.responseBody)).success
        ? "upstream-overloaded"
        : null;
    } catch {
      return null;
    }
  }
  if (error.statusCode === 502) {
    try {
      return emptyResponseErrorSchema.safeParse(JSON.parse(error.responseBody))
        .success
        ? "upstream-empty-response"
        : null;
    } catch {
      return null;
    }
  }
  if (isUnsupportedModelRoute(error.statusCode, error.responseBody)) {
    return "model-unavailable";
  }
  if (parseContentPolicyRefusal(error.statusCode, error.responseBody)) {
    return "content-policy";
  }
  if (error.statusCode === 400) {
    try {
      return z
        .union([genericInvalidRequestErrorSchema, noSupplierErrorSchema])
        .safeParse(JSON.parse(error.responseBody)).success
        ? "request-rejected"
        : null;
    } catch {
      return null;
    }
  }
  return null;
}

/** The error object of an in-stream error part (OpenAI-compatible chunk). */
const streamErrorSchema = z.object({
  message: z.string().nullish().catch(null),
  code: z.string().nullish().catch(null),
});

/** Gab's first SSE event can reject the account authorization under HTTP 200. */
export function classifyGabRouteRefusalPart(
  part: LanguageModelV4StreamPart,
): RouteRefusalKind | null {
  if (part.type !== "error") {
    return null;
  }
  const parsed = streamErrorSchema.safeParse(part.error);
  return parsed.data?.code === "insufficient_credit_authorization"
    ? "insufficient-balance"
    : null;
}

/** NanoGPT's in-stream "empty response despite retries" message. */
const EMPTY_AFTER_RETRIES_MESSAGE =
  "The model returned an empty response despite retries across available sources.";

/**
 * Which route refusal an in-stream error part reports, if any. NanoGPT can
 * answer HTTP 200 and send its refusal as the first stream event instead of
 * a 4xx/5xx: prod 2026-12-15 05:40 (Hzo1DIht2Yt_imld, Gemini 4 Argon) an
 * in-stream `content_policy_violation` after 62 s ended the turn in a
 * content-filter bubble while the model had three other routes; 05:34
 * (kSQ2OBn3-16twMf9, GPT-6.1 Terra) the same for "empty response despite
 * retries". Same kinds as the HTTP answers (`classifyRouteRefusal`).
 */
export function classifyRouteRefusalPart(
  part: LanguageModelV4StreamPart,
): RouteRefusalKind | null {
  // A finish under the content filter before any answer, reasoning or tool
  // part: the provider refused this request (a model's `delta.refusal`
  // answer is surfaced as such a finish, shared/refusal-field.ts).
  if (part.type === "finish") {
    return part.finishReason.unified === "content-filter"
      ? "content-policy"
      : null;
  }
  if (part.type !== "error") {
    return null;
  }
  const parsed = streamErrorSchema.safeParse(part.error);
  if (!parsed.success) {
    return null;
  }
  const { code, message } = parsed.data;
  if (code === "content_policy_violation") {
    return "content-policy";
  }
  if (
    code === "empty_response" ||
    message?.startsWith(EMPTY_AFTER_RETRIES_MESSAGE) === true
  ) {
    return "upstream-empty-response";
  }
  return null;
}

/** A finish under the content filter with nothing before it. */
const CONTENT_FILTER_BEFORE_OUTPUT =
  "Provider content filter before any output (finish_reason content_filter)";

/**
 * A non-streamed answer the provider refused: finish `content-filter` and no
 * text or tool call (the generate twin of a first-part refusal).
 */
export function classifyRouteRefusalResult(
  result: LanguageModelV4GenerateResult,
): RouteRefusalKind | null {
  if (result.finishReason.unified !== "content-filter") {
    return null;
  }
  const answered = result.content.some(
    (part) =>
      part.type === "tool-call" ||
      ((part.type === "text" || part.type === "reasoning") &&
        part.text.length > 0),
  );
  return answered ? null : "content-policy";
}

/** The message of an in-stream error part, as an Error for the outcome. */
function streamPartError(part: LanguageModelV4StreamPart): Error {
  if (part.type === "finish") {
    return new Error(CONTENT_FILTER_BEFORE_OUTPUT);
  }
  const parsed =
    part.type === "error" ? streamErrorSchema.safeParse(part.error) : null;
  return new Error(parsed?.data?.message ?? "Provider stream error part");
}

/** Stream parts that carry no answer: held while the stream start is read. */
const PRELUDE_PART_TYPES: ReadonlySet<LanguageModelV4StreamPart["type"]> =
  new Set(["stream-start", "response-metadata", "raw"]);

/**
 * A text or reasoning block that has shown nothing yet: its start and end
 * markers and empty or whitespace-only deltas. Held like the prelude, so a
 * content-filter finish right after them still counts as a refusal before
 * any output. Prod 2026-12-18 05:00 vwhzQazJ70rZZj_Q (GPT-6.1 Terra on
 * NanoGPT: an empty text block, then content_filter) and 06:04
 * qdOq1hSj0idBXSlh (Gemini 4 Neon on NanoGPT: 360 reasoning tokens with no
 * reasoning text, then content_filter) ended in the content-filter bubble
 * without trying the model's next route.
 */
function isBlankBlockPart(part: LanguageModelV4StreamPart): boolean {
  switch (part.type) {
    case "text-start":
    case "text-end":
    case "reasoning-start":
    case "reasoning-end":
      return true;
    case "text-delta":
    case "reasoning-delta":
      return part.delta.trim().length === 0;
    default:
      return false;
  }
}

/** NanoGPT's 400 content_policy_violation ("blocked by safety filters"). */
export function isContentPolicyRefusal(error: Error | APICallError): boolean {
  return classifyRouteRefusal(error) === "content-policy";
}

/** Sizes of an answer its provider broke off, never its text. */
export interface BrokenAnswer {
  readonly outputChars: number;
  readonly promptChars: number;
  readonly startedAt: Date;
}

/** What happened to one refused request. */
export interface RouteRefusalOutcome {
  readonly kind: RouteRefusalKind;
  /** For streams, true when the replacement finishes with usable output. */
  readonly recovered: boolean;
  readonly ending:
    | "recovered"
    | "no-other-route"
    | "next-route-failed"
    | "next-route-empty"
    | "next-route-cancelled";
  readonly error: Error;
  /**
   * No other route, but the AI SDK sends the same request again (a retryable
   * HTTP failure on the first attempt): the request's outcome is still open
   * and the provider's own retry receipt reports it.
   */
  readonly sdkRetries?: boolean;
  /** The next route's error when it failed too. */
  readonly nextError: Error | null;
  /** What the broken stream had sent before it broke (`answer-interrupted`). */
  readonly brokenAnswer?: BrokenAnswer;
  readonly refusedStream?: {
    readonly requestId: string | null;
    readonly responseId: string | null;
  };
  readonly replacementStream?: {
    readonly responseId: string | null;
    readonly requestId: string | null;
    readonly finishReason: string | null;
    readonly reasoningChars: number;
    readonly textChars: number;
  };
}

/** The AI SDK's default maxRetries (2) gives each request three attempts. */
export const SDK_ATTEMPTS_PER_REQUEST = 3;

/** The route a refused request continues on, resolved on first refusal. */
export interface ContentRefusalFailoverTarget {
  readonly model: LanguageModelV4;
  readonly maxOutputTokens?: number;
  /** Too dear at the shown price: a broken answer asks the same host first. */
  readonly sameHostFirst?: boolean;
  /**
   * Runs once when the next route takes the request: before its request for
   * a refused HTTP answer, after its stream started for a refusal sent as the
   * stream's first event (a start that fails leaves the refused request as
   * the step's answer, on the refused route).
   */
  readonly onFailover: () => void;
}

function replacementEnding(
  reason: LanguageModelV4GenerateResult["finishReason"]["unified"],
  hasOutput: boolean,
): RouteRefusalOutcome["ending"] {
  if (
    reason === "error" ||
    reason === "content-filter" ||
    reason === "interrupted"
  ) {
    return "next-route-failed";
  }
  return hasOutput ? "recovered" : "next-route-empty";
}

function streamHeaderRequestId(
  result: LanguageModelV4StreamResult,
): string | null {
  return (
    extractHeaderRequestId(result.response?.headers)?.match(
      /^[a-z0-9_.:-]{1,128}$/i,
    )?.[0] ?? null
  );
}

function refusedStreamReceipt(
  result: LanguageModelV4StreamResult,
  prelude: LanguageModelV4StreamPart[],
): NonNullable<RouteRefusalOutcome["refusedStream"]> {
  let requestId: string | null | undefined;
  let responseId: string | null = null;
  for (const event of prelude) {
    if (event.type === "raw") {
      const id = readNanoGptStreamReceiptId(event.rawValue);
      if (id !== undefined) {
        requestId = id;
      }
    } else if (event.type === "response-metadata") {
      responseId = event.id?.match(/^[a-z0-9_.:-]{1,128}$/i)?.[0] ?? responseId;
    }
  }
  // An explicit null in the last retry marker means the current attempt's
  // request ID is unavailable. The headers may belong to a prior attempt.
  return {
    requestId:
      requestId === undefined ? streamHeaderRequestId(result) : requestId,
    responseId,
  };
}

function observeReplacementOutput(
  result: LanguageModelV4StreamResult,
  onEnding: (
    ending: RouteRefusalOutcome["ending"],
    nextError: Error | null,
    evidence: NonNullable<RouteRefusalOutcome["replacementStream"]>,
  ) => void,
): ReadableStream<LanguageModelV4StreamPart> {
  const reader = result.stream.getReader();
  const requestId = streamHeaderRequestId(result);
  let reported = false;
  let cancelled = false;
  let responseId: string | null = null;
  let finishReason: string | null = null;
  let reasoningChars = 0;
  let textChars = 0;
  let hasOutput = false;
  const report = (
    ending: RouteRefusalOutcome["ending"],
    nextError: Error | null = null,
  ): void => {
    if (!reported) {
      reported = true;
      onEnding(ending, nextError, {
        responseId,
        requestId,
        finishReason,
        reasoningChars,
        textChars,
      });
    }
  };
  return new ReadableStream({
    async pull(controller) {
      const read = await reader.read().catch((error: Error) => ({ error }));
      if (cancelled) {
        return;
      }
      if ("error" in read) {
        report("next-route-failed", read.error);
        controller.error(read.error);
        return;
      }
      if (read.done) {
        if (hasOutput) {
          report(
            "next-route-failed",
            new Error("Replacement stream ended before the completion event"),
          );
        } else {
          report("next-route-empty");
        }
        controller.close();
        return;
      }
      const value = read.value;
      controller.enqueue(value);
      if (reported) {
        return;
      }
      if (value.type === "response-metadata") {
        responseId ??= value.id?.match(/^[a-z0-9_.:-]{1,128}$/i)?.[0] ?? null;
      } else if (value.type === "reasoning-delta") {
        reasoningChars += value.delta.length;
      } else if (value.type === "text-delta") {
        textChars += value.delta.length;
      }
      if (
        (value.type === "text-delta" && value.delta.trim().length > 0) ||
        value.type === "tool-call" ||
        value.type === "tool-result" ||
        value.type === "file"
      ) {
        hasOutput = true;
      } else if (value.type === "error") {
        report(
          "next-route-failed",
          value.error instanceof Error ? value.error : streamPartError(value),
        );
      } else if (value.type === "finish") {
        const reason = value.finishReason.unified;
        finishReason = reason;
        report(replacementEnding(reason, hasOutput));
      }
    },
    cancel: (reason) => {
      cancelled = true;
      report("next-route-cancelled");
      return reader.cancel(reason);
    },
  });
}

/** Characters of the prompt's text parts (media is not counted). */
function promptTextChars(prompt: LanguageModelV4CallOptions["prompt"]): number {
  let chars = 0;
  for (const message of prompt) {
    if (typeof message.content === "string") {
      chars += message.content.length;
      continue;
    }
    for (const part of message.content) {
      if (part.type === "text" || part.type === "reasoning") {
        chars += part.text.length;
      } else if (part.type === "tool-call") {
        chars += JSON.stringify(part.input)?.length ?? 0;
      } else if (part.type === "tool-result") {
        chars += JSON.stringify(part.output).length;
      }
    }
  }
  return chars;
}

/** The call options with the serving route's output limit applied. */
function withOutputLimit(
  options: LanguageModelV4CallOptions,
  outputLimit: number | undefined,
): LanguageModelV4CallOptions {
  return outputLimit === undefined
    ? options
    : {
        ...options,
        maxOutputTokens: Math.min(
          options.maxOutputTokens ?? outputLimit,
          outputLimit,
        ),
      };
}

const servingModels = new WeakMap<
  { provider: string },
  () => LanguageModelV4
>();

/** Recover the adapter for provider-specific quotes and wire receipts. */
export function servingProviderModel<
  T extends string | { provider: string } | undefined,
>(model: T): T | LanguageModelV4 {
  if (!model || typeof model === "string") {
    return model;
  }
  const serving = servingModels.get(model);
  return serving ? servingProviderModel(serving()) : model;
}

/**
 * Wrap a route's model: a route refusal before any output sends the same
 * request to `resolveNext` (undefined = no other route: the refusal
 * stands).
 */
export function withContentRefusalFailover(
  primary: LanguageModelV4,
  resolveNext: (
    kind: RouteRefusalKind,
    options: LanguageModelV4CallOptions,
    error: Error,
    /** With no next route now, the SDK asks this host once more. */
    hostTriedAgain?: boolean,
  ) => Promise<ContentRefusalFailoverTarget | undefined>,
  onOutcome?: (outcome: RouteRefusalOutcome) => void,
  /** Which errors are route refusals (provider error codes by default). */
  classify: (
    error: Error | APICallError,
  ) => RouteRefusalKind | null = classifyRouteRefusal,
  /**
   * Which in-stream error parts are route refusals: a refusal sent as the
   * stream's first event (before any answer, reasoning or tool part) fails
   * over like the HTTP answer. Omitted: the stream is passed through.
   */
  classifyPart?: (part: LanguageModelV4StreamPart) => RouteRefusalKind | null,
  /**
   * A stream the provider breaks off (an error event, a failed read, no
   * finish event) goes on at the next route, replacing what it had shown.
   * Needs a caller that reads the replace marker, so only requests with
   * `includeRawChunks`. `sameHostAgain`: the host that broke off
   * is asked once more, after the next route or, if that is too dear, before.
   * `beforeOutputOnly`: an answer that already showed something stays.
   */
  continueBrokenAnswer?: {
    readonly sameHostAgain: boolean;
    readonly beforeOutputOnly?: boolean;
  },
): LanguageModelV4 {
  let serving: LanguageModelV4 = primary;
  let servingOutputLimit: number | undefined;
  let failedOver = false;
  // Failed tries of the request in flight: the SDK asks again one after another.
  let failedTries = 0;

  const servingOptions = (
    options: LanguageModelV4CallOptions,
  ): LanguageModelV4CallOptions => withOutputLimit(options, servingOutputLimit);

  const run = async <T>(
    options: LanguageModelV4CallOptions,
    call: (
      model: LanguageModelV4,
      options: LanguageModelV4CallOptions,
    ) => PromiseLike<T>,
    /** A resolved answer that is itself a refusal (generate only). */
    classifyValue?: (value: T) => RouteRefusalKind | null,
    observeAlternate?: (
      result: T,
      refusal: Pick<RouteRefusalOutcome, "kind" | "error">,
    ) => T,
  ): Promise<T> => {
    const model = serving;
    const first = await Promise.resolve(
      call(model, servingOptions(options)),
    ).then(
      (value) => ({ ok: true as const, value }),
      (error: Error) => ({ ok: false as const, error }),
    );
    const refusedValue =
      first.ok && classifyValue && !failedOver && model === primary
        ? classifyValue(first.value)
        : null;
    if (first.ok && refusedValue === null) {
      failedTries = 0;
      return first.value;
    }
    // A refused answer stands as the answer when no next route takes it.
    const outcome = first.ok
      ? {
          ok: false as const,
          error: new Error(CONTENT_FILTER_BEFORE_OUTPUT),
          refused: first.value,
        }
      : { ...first, refused: undefined };
    const kind =
      refusedValue ??
      (failedOver || model !== primary ? null : classify(outcome.error));
    if (kind === null || options.abortSignal?.aborted) {
      return Promise.reject(outcome.error);
    }
    failedOver = true;
    const retryable =
      outcome.refused === undefined &&
      APICallError.isInstance(outcome.error) &&
      outcome.error.isRetryable;
    failedTries = retryable ? failedTries + 1 : 0;
    const hostTriedAgain = retryable && failedTries < SDK_ATTEMPTS_PER_REQUEST;
    if (!hostTriedAgain) {
      failedTries = 0;
    }
    const next = await resolveNext(
      kind,
      options,
      outcome.error,
      hostTriedAgain,
    );
    const sdkRetries = retryable && !options.abortSignal?.aborted;
    if (!next || options.abortSignal?.aborted) {
      // The next try of this host is watched like the first one.
      failedOver = !sdkRetries;
      onOutcome?.({
        kind,
        recovered: false,
        ending: "no-other-route",
        error: outcome.error,
        sdkRetries,
        nextError: null,
      });
      return outcome.refused !== undefined
        ? outcome.refused
        : Promise.reject(outcome.error);
    }
    const nextOutcome = await Promise.resolve(
      call(next.model, withOutputLimit(options, next.maxOutputTokens)),
    ).then(
      (value) => ({ ok: true as const, value }),
      (error: Error) => ({ ok: false as const, error }),
    );
    // The next route takes the turn only once it answered, as in the stream.
    if (nextOutcome.ok) {
      next.onFailover();
      serving = next.model;
      servingOutputLimit = next.maxOutputTokens;
      if (observeAlternate) {
        return observeAlternate(nextOutcome.value, {
          kind,
          error: outcome.error,
        });
      }
    }
    onOutcome?.({
      kind,
      recovered: nextOutcome.ok,
      ending: nextOutcome.ok ? "recovered" : "next-route-failed",
      error: outcome.error,
      nextError: nextOutcome.ok ? null : nextOutcome.error,
      ...(!nextOutcome.ok && { sdkRetries }),
    });
    if (!nextOutcome.ok) {
      if (outcome.refused !== undefined) {
        return outcome.refused;
      }
      // The first host asked to be tried again: a next route that cannot
      // take the request must not end it with its own refusal.
      return Promise.reject(sdkRetries ? outcome.error : nextOutcome.error);
    }
    return nextOutcome.value;
  };

  function observeAlternateStream(
    result: LanguageModelV4StreamResult,
    refusal: Pick<
      RouteRefusalOutcome,
      "kind" | "error" | "refusedStream" | "brokenAnswer"
    >,
  ): ReadableStream<LanguageModelV4StreamPart> {
    return onOutcome
      ? observeReplacementOutput(
          result,
          (ending, nextError, replacementStream) =>
            onOutcome({
              ...refusal,
              ending,
              // The replacement route took the request over. A consumer that
              // stops it mid-answer (a stop, a closed client) ends a request
              // that was being served, not a failed failover.
              recovered:
                ending === "recovered" ||
                (ending === "next-route-cancelled" &&
                  replacementStream.textChars +
                    replacementStream.reasoningChars >
                    0),
              nextError,
              replacementStream,
            }),
        )
      : result.stream;
  }

  const wrapped: LanguageModelV4 = {
    specificationVersion: primary.specificationVersion,
    get provider(): string {
      return serving.provider;
    },
    get modelId(): string {
      return serving.modelId;
    },
    get supportedUrls(): LanguageModelV4["supportedUrls"] {
      return serving.supportedUrls;
    },
    doGenerate: (options: LanguageModelV4CallOptions) =>
      run(
        options,
        (model, callOptions) => model.doGenerate(callOptions),
        // A provider that accepts content-filter finishes for stream failover
        // can also fail over a non-streaming refusal.
        (value) =>
          classifyPart?.({
            type: "finish",
            finishReason: value.finishReason,
            usage: value.usage,
          }) === "content-policy"
            ? classifyRouteRefusalResult(value)
            : null,
        (value, refusal) => {
          const ending = replacementEnding(
            value.finishReason.unified,
            value.content.some(
              (part) =>
                (part.type === "text" && part.text.trim().length > 0) ||
                part.type === "tool-call" ||
                part.type === "tool-result" ||
                part.type === "file",
            ),
          );
          onOutcome?.({
            ...refusal,
            ending,
            recovered: ending === "recovered",
            nextError: null,
          });
          return value;
        },
      ),
    doStream: async (options: LanguageModelV4CallOptions) => {
      const result = await run(
        options,
        (model, callOptions) => model.doStream(callOptions),
        undefined,
        (value, refusal) => ({
          ...value,
          stream: observeAlternateStream(value, refusal),
        }),
      );
      if (failedOver || serving !== primary) {
        return result;
      }
      const replaceBrokenAnswer =
        continueBrokenAnswer && options.includeRawChunks === true;
      if (!classifyPart && !replaceBrokenAnswer) {
        return result;
      }
      // The SDK retains this response object through step settlement. Once
      // another route serves the step, the original headers name its refusal.
      const response = { ...result.response };
      const setReplacementHeaders = (
        replacement: LanguageModelV4StreamResult,
      ): void => {
        response.headers = replacement.response?.headers;
      };
      const stream = classifyPart
        ? watchStreamStart(result, options, classifyPart, setReplacementHeaders)
        : result.stream;
      return {
        ...result,
        response,
        stream: replaceBrokenAnswer
          ? watchBrokenAnswer(stream, result, options, setReplacementHeaders)
          : stream,
      };
    },
  };

  servingModels.set(wrapped, () => serving);
  return wrapped;

  /**
   * Pass the primary route's stream through until the provider breaks it off.
   * Then the request goes ONCE to the next route, and ONCE to the same host
   * where that is allowed (`sameHostAgain`): the open blocks are closed,
   * the replace marker drops what the broken attempt showed, and the next
   * route's answer follows. Prod 2026-12-25 4thcmuSS6kglWsLX: Venice ended a
   * GLM 5.3 Flash Uncensored answer after 149 s with an in-stream
   * `stream_inactivity_timeout`; the turn ended there although two other
   * hosts serve the model. Not replaced: a step whose tool call was already
   * handed over (it may have run), a stop, and a failure of the next route.
   */
  function watchBrokenAnswer(
    stream: ReadableStream<LanguageModelV4StreamPart>,
    result: LanguageModelV4StreamResult,
    options: LanguageModelV4CallOptions,
    setReplacementHeaders: (replacement: LanguageModelV4StreamResult) => void,
  ): ReadableStream<LanguageModelV4StreamPart> {
    let startedAt = new Date();
    const openBlocks = new Map<
      string,
      "text-end" | "reasoning-end" | "tool-input-end"
    >();
    let active = stream.getReader();
    let replaced = false;
    let askedSameHost = false;
    let restarted = false;
    let cancelled = false;
    let final = false;
    let failureLogged = false;
    let failureSent = false;
    let responseId: string | null = null;
    let outputChars = 0;
    // The request being read: a same-host retry has its own id.
    let answering = result;

    const note = (part: LanguageModelV4StreamPart): void => {
      switch (part.type) {
        case "text-start":
        case "reasoning-start":
        case "tool-input-start":
          openBlocks.set(
            part.id,
            part.type === "text-start"
              ? "text-end"
              : part.type === "reasoning-start"
                ? "reasoning-end"
                : "tool-input-end",
          );
          return;
        case "text-end":
        case "reasoning-end":
        case "tool-input-end":
          openBlocks.delete(part.id);
          return;
        case "text-delta":
        case "reasoning-delta":
        case "tool-input-delta":
          outputChars += part.delta.length;
          return;
        case "raw":
          failureLogged ||= hasStreamFailureReceipt(part.rawValue);
          return;
        case "response-metadata":
          responseId =
            part.id?.match(/^[a-z0-9_.:-]{1,128}$/i)?.[0] ?? responseId;
          return;
        case "stream-start":
        case "error":
          return;
        default:
          // A finish, or output that cannot be taken back (tool call, file).
          final = true;
      }
    };

    /** The next route's stream, or undefined when the failure stands. */
    const openNext = async (
      cause: Error,
    ): Promise<
      | {
          stream: LanguageModelV4StreamResult["stream"];
          rule: string;
          /** The next route serves now: nothing comes after it. */
          last: boolean;
        }
      | undefined
    > => {
      const error = failureLogged ? markProviderFailureLogged(cause) : cause;
      const refusal = {
        kind: "answer-interrupted" as const,
        error,
        refusedStream: {
          requestId: streamHeaderRequestId(answering),
          responseId,
        },
        brokenAnswer: {
          outputChars,
          promptChars: promptTextChars(options.prompt),
          startedAt,
        },
      };
      const start = (
        model: LanguageModelV4,
        maxOutputTokens?: number,
      ): Promise<
        | { ok: true; value: LanguageModelV4StreamResult }
        | { ok: false; nextError: Error }
      > =>
        Promise.resolve(
          model.doStream(withOutputLimit(options, maxOutputTokens)),
        ).then(
          (value) => ({ ok: true as const, value }),
          (nextError: Error) => ({ ok: false as const, nextError }),
        );
      const next = failedOver
        ? undefined
        : await resolveNext(refusal.kind, options, refusal.error);
      let started: Awaited<ReturnType<typeof start>> | undefined;
      const askNext = async (): ReturnType<typeof openNext> => {
        if (!next || options.abortSignal?.aborted) {
          return undefined;
        }
        failedOver = true;
        started = await start(next.model, next.maxOutputTokens);
        if (!started.ok) {
          return undefined;
        }
        next.onFailover();
        serving = next.model;
        servingOutputLimit = next.maxOutputTokens;
        setReplacementHeaders(started.value);
        return {
          stream: observeAlternateStream(started.value, refusal),
          rule: ROUTE_FAILOVER_RULE,
          last: true,
        };
      };
      const askSameHost = async (): ReturnType<typeof openNext> => {
        if (!continueBrokenAnswer?.sameHostAgain || askedSameHost) {
          return undefined;
        }
        askedSameHost = true;
        if (!(await pauseBeforeSameHost(options.abortSignal))) {
          return undefined;
        }
        started = await start(primary);
        if (!started.ok) {
          return undefined;
        }
        answering = started.value;
        setReplacementHeaders(started.value);
        return {
          stream: observeAlternateStream(started.value, refusal),
          rule: UPSTREAM_BODY_READ_RETRY_RULE,
          last: false,
        };
      };
      const replacement = next?.sameHostFirst
        ? ((await askSameHost()) ?? (await askNext()))
        : ((await askNext()) ?? (await askSameHost()));
      if (replacement) {
        return replacement;
      }
      onOutcome?.({
        ...refusal,
        recovered: false,
        ending: started ? "next-route-failed" : "no-other-route",
        nextError: started?.ok === false ? started.nextError : null,
      });
      return undefined;
    };

    return new ReadableStream<LanguageModelV4StreamPart>({
      async pull(controller): Promise<void> {
        for (;;) {
          const read = await active
            .read()
            .catch((failure: Error) => ({ failure }));
          if (cancelled) {
            return;
          }
          if (!("failure" in read) && read.done) {
            controller.close();
            return;
          }
          const part = "failure" in read ? null : (read.value ?? null);
          if (replaced) {
            if ("failure" in read) {
              controller.error(read.failure);
              return;
            }
            // The step has started already.
            if (part === null || part.type === "stream-start") {
              continue;
            }
            controller.enqueue(part);
            return;
          }
          if (restarted && part?.type === "stream-start") {
            continue;
          }
          // The adapter invents this finish when the body ends without one.
          const unfinished =
            !final &&
            part?.type === "finish" &&
            part.finishReason.unified === "other" &&
            part.finishReason.raw === undefined &&
            !(outputChars === 0 && promptOwesNoAnswer(options.prompt));
          const broken = unfinished
            ? new Error(UPSTREAM_COMPLETION_MISSING)
            : "failure" in read
              ? read.failure
              : part?.type === "error" &&
                  classifyRouteRefusalPart(part) !== "content-policy"
                ? streamPartError(part)
                : null;
          if (
            broken !== null &&
            !final &&
            !(continueBrokenAnswer?.beforeOutputOnly && outputChars > 0) &&
            options.abortSignal?.aborted !== true &&
            !isAbortError(broken) &&
            !isStreamAbort(broken)
          ) {
            const next = await openNext(broken);
            if (next) {
              void active.cancel().catch(() => undefined);
              active = next.stream.getReader();
              replaced = next.last;
              for (const [id, type] of openBlocks) {
                controller.enqueue({ type, id });
              }
              // The same host answers anew: watched like its first attempt.
              openBlocks.clear();
              startedAt = new Date();
              restarted = true;
              failureLogged = false;
              failureSent = false;
              responseId = null;
              outputChars = 0;
              controller.enqueue({
                type: "raw",
                rawValue: {
                  choices: [],
                  [ATTEMPT_REPLACED_MARKER_KEY]: {
                    rule: next.rule,
                    host: primary.provider,
                  },
                },
              });
              return;
            }
          }
          if ("failure" in read) {
            controller.error(read.failure);
            return;
          }
          if (part !== null) {
            if (unfinished && !failureSent && !options.abortSignal?.aborted) {
              // Half an answer must not pass for a whole one.
              controller.enqueue({
                type: "error",
                error: new Error(UPSTREAM_COMPLETION_MISSING),
              });
            }
            failureSent ||= part.type === "error";
            note(part);
            controller.enqueue(part);
            return;
          }
        }
      },
      cancel(reason): Promise<void> {
        cancelled = true;
        return active.cancel(reason);
      },
    });
  }

  /**
   * Pass the primary route's stream through, except a route refusal sent as
   * its first event: then the request goes ONCE to the next route and that
   * route's stream continues in its place (nothing was shown yet). No next
   * route, or it fails to start: the refusal (or the next route's error)
   * reaches the turn as before.
   */
  function watchStreamStart(
    result: LanguageModelV4StreamResult,
    options: LanguageModelV4CallOptions,
    classifyStartPart: (
      part: LanguageModelV4StreamPart,
    ) => RouteRefusalKind | null,
    setReplacementHeaders: (replacement: LanguageModelV4StreamResult) => void,
  ): ReadableStream<LanguageModelV4StreamPart> {
    let active = result.stream.getReader();
    let watching = true;
    let held: LanguageModelV4StreamPart[] = [];
    const flushHeld = (
      controller: ReadableStreamDefaultController<LanguageModelV4StreamPart>,
    ): void => {
      for (const part of held) {
        controller.enqueue(part);
      }
      held = [];
    };
    return new ReadableStream<LanguageModelV4StreamPart>({
      async pull(controller): Promise<void> {
        for (;;) {
          const read = await active.read();
          if (read.done) {
            flushHeld(controller);
            controller.close();
            return;
          }
          const part = read.value;
          if (!watching) {
            controller.enqueue(part);
            return;
          }
          if (PRELUDE_PART_TYPES.has(part.type) || isBlankBlockPart(part)) {
            held.push(part);
            continue;
          }
          watching = false;
          const kind = failedOver ? null : classifyStartPart(part);
          if (kind === null) {
            flushHeld(controller);
            controller.enqueue(part);
            return;
          }
          failedOver = true;
          const error = streamPartError(part);
          const refusedStream = refusedStreamReceipt(result, held);
          const next = options.abortSignal?.aborted
            ? undefined
            : await resolveNext(kind, options, error);
          if (!next || options.abortSignal?.aborted) {
            onOutcome?.({
              kind,
              recovered: false,
              ending: "no-other-route",
              error,
              nextError: null,
              refusedStream,
            });
            flushHeld(controller);
            controller.enqueue(part);
            return;
          }
          // The next route serves the turn only once its stream started.
          // A start that fails (no request sent, or rejected) leaves the
          // refused request as the step's answer: switching the turn's route
          // first billed and recorded that refusal under the next route
          // (prod 2026-12-17 17:07 and 20:26, c1vzH9dD: one NanoGPT Claude
          // Sonnet 5.5 refusal, request req_5a214c1a, stored twice as an
          // unpaid attempt, as nano-gpt and as aimlapi) and sent the turn's
          // later steps to a route that had just failed.
          const started = await Promise.resolve(
            next.model.doStream(withOutputLimit(options, next.maxOutputTokens)),
          ).then(
            (value) => ({ ok: true as const, value }),
            (nextError: Error) => ({ ok: false as const, error: nextError }),
          );
          if (started.ok) {
            next.onFailover();
            serving = next.model;
            servingOutputLimit = next.maxOutputTokens;
            setReplacementHeaders(started.value);
          }
          if (!started.ok) {
            onOutcome?.({
              kind,
              recovered: false,
              ending: "next-route-failed",
              error,
              nextError: started.error,
              refusedStream,
            });
            // The primary stream's remainder (its finish) still follows.
            flushHeld(controller);
            controller.enqueue({ type: "error", error: started.error });
            return;
          }
          // The refused stream ends here; the next route's own prelude
          // (stream-start, response metadata) replaces the held one.
          held = [];
          void active.cancel().catch(() => undefined);
          active = observeAlternateStream(started.value, {
            kind,
            error,
            refusedStream,
          }).getReader();
        }
      },
      cancel(reason): Promise<void> {
        return active.cancel(reason);
      },
    });
  }
}
