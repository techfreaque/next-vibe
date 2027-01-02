/**
 * The user-facing message for an upstream error part.
 *
 * When a provider's stream fails, the AI SDK only throws a generic
 * "No output generated" (or the stream ends empty); the real cause is the
 * error part that arrived before it (ctx.lastProviderErrorText). Without this
 * mapping every such turn showed "The AI did not generate a response" -
 * no hint whether to wait, retry, or switch model (prod 2026-11-17: 56 turns).
 */

import { ANTIGRAVITY_TOOL_PERMISSION_DENIED } from "../../providers/native-agent/antigravity/constants";
import { endedRouteCodeSchema } from "../../providers/routing/ended-route-code";
import { isProviderCapacityRefusal } from "../../providers/wire/capacity-refusal";
import { REQUEST_TEXT_FIREWALL_ERROR } from "../../providers/wire/upstream-error";
import type { AiStreamTranslationKey } from "../../stream/i18n";
import { isContextOverflowText } from "../loop/prompt-size";
import type { ProviderFailureDetail } from "../timing/turn-timing-schema";
import { NO_PROVIDER_PATTERN, UPSTREAM_INTERRUPTED_PATTERN } from "./transient";

// "The request is prohibited due to a violation of provider Terms Of Service"
// (OpenRouter 403, prod 12-08: Anthropic/Google refused the request content
// while other models on the same account answered): a content refusal, not
// an unavailable model. Checked before UNAVAILABLE_PATTERN, which matches 403.
const PROVIDER_TERMS_REFUSAL_PATTERN =
  /violation of (?:the )?provider terms of service/i;

// "The content you provided or machine outputted is blocked." with type
// censorship_blocked (StepFun via OpenRouter, HTTP 451, prod 2026-12-15
// 1wc3_kCmfziW9eOG): the upstream refused the request content.
const CONTENT_FILTER_PATTERN =
  /inappropriate content|\bprohibited[ _-]content\b|content.?filter|content.?policy|\bblocked by (?:the )?safety filters?\b|moderation|flagged|\bcensorship[ _-]blocked\b|\bcontent you provided(?: or machine outputted)? is blocked\b/i;

/**
 * The router refused the request under its upstream's Terms of Service
 * (OpenRouter 403). Since 2026-12-08 OpenRouter refuses every Anthropic,
 * Google and OpenAI request of our account this way, so the route itself is
 * refused, not this one prompt: the turn setup skips it for the model's next
 * route (route-stall-breaker.ts).
 */
export function isProviderTermsRefusalText(text: string | null): boolean {
  return PROVIDER_TERMS_REFUSAL_PATTERN.test(text ?? "");
}

const BUSY_PATTERN =
  /\b(429|502|503|504|529)\b|overloaded|rate.?limit|temporarily unavailable|service unavailable|timed? ?out|provider_unavailable|\bupstream_unavailable\b|try again (later|after)|other running requests have reserved credits|temporary authorization of \d+ credits|the model failed to generate a response\.?\s*please try again/i;

export function explicitUpstreamHttpStatus(
  text: string | null,
): number | undefined {
  const match = /\bHTTP\s+([45]\d{2})\b/i.exec(text ?? "")?.[1];
  return match ? Number(match) : undefined;
}

export function upstreamHttpFailureClass(
  status: number | null | undefined,
):
  | "rate-limit"
  | "upstream-overload"
  | "upstream-timeout"
  | "upstream-server-failure"
  | null {
  if (status === 429) {
    return "rate-limit";
  }
  if (status === 503 || status === 529) {
    return "upstream-overload";
  }
  if (status === 504) {
    return "upstream-timeout";
  }
  return status !== null &&
    status !== undefined &&
    status >= 500 &&
    status < 600
    ? "upstream-server-failure"
    : null;
}

/** Our provider account, the provider's edge, or the model itself refused. */
const UNAVAILABLE_PATTERN =
  /requires more credits|can only afford|can use up to \d+ credits based on its maximum output setting|only \d+ credits are available|insufficient (balance|quota|funds)|\b403\b|forbidden|\binvalid or inactive API key\b|\bselected model provider denied access\b|\b(?:free_tier_ended|model_deprecated|model_retired)\b/i;

const API_CREDITS_PATTERN =
  /\binsufficient[ _-]+api[ _-]+credits?\b|\binsufficient_quota\b|\bcredits are used up\b|"code"\s*:\s*"api_key_usd_limit"/i;

const WORKER_RESOURCE_LIMIT_PATTERN =
  /\bWORKER_RESOURCE_LIMIT\b|\bworker exceeded (?:its )?resource limits\b/i;

const MEDIA_ROUTE_UNAVAILABLE_PATTERN =
  /\bno available route\b.{0,100}\bsupports non-text media input\b|\bat most 0 image\(s\) may be provided\b/i;

/**
 * The provider's own server code crashed on the request and it returned the
 * script error as its answer (uncensored.ai HTTP 400 "syns is not iterable",
 * prod 2026-12-30: one conversation refused four times in a row while others
 * were answered). A retry met the same crash, so another model is the way out.
 */
const PROVIDER_SCRIPT_CRASH_PATTERN =
  /\bis not (?:iterable|a function|a constructor|defined)\b|\bcannot read propert(?:y|ies) of (?:undefined|null)\b/i;

/** Only with an HTTP error answer: our own script errors carry no status. */
export function isProviderScriptCrash(
  text: string | null,
  upstreamStatus: number | undefined,
): boolean {
  return (
    upstreamStatus !== undefined &&
    upstreamStatus >= 400 &&
    PROVIDER_SCRIPT_CRASH_PATTERN.test(text ?? "")
  );
}

const REQUEST_TOO_LARGE_PATTERN =
  /\bHTTP 413\b|\b(?:request (?:entity|body)|request payload|payload|content) too large\b|\b413[ :] *request too large\b/i;

const IMAGE_DECODE_PATTERN =
  /\bimage data (?:could not|cannot) be decoded\b|\bsend (?:a )?complete base64 encoded image\b/i;

/**
 * The provider could not parse the model's tool call (NanoGPT: "Partial
 * response received, but the final tool call was malformed and was not
 * executed.", prod 2026-11-20, GLM 5.3 Uncensored writing a large cortex
 * file). The partial reply is saved and a Continue usually succeeds.
 */
const MALFORMED_TOOL_CALL_PATTERN =
  /\bmalformed_tool_call\b|tool.?call.{0,40}(malformed|invalid|could not be parsed|failed to parse|mismatched arguments?|missing argument (?:opening|closing) tag)|(malformed|invalid) tool.?call|\bincomplete\b.{0,40}\btools? frame\b/i;

/**
 * The model spent its whole output budget on reasoning and wrote no answer
 * (Gab AI error code response_budget_exhausted, "The model used its output
 * budget for reasoning without producing an answer. Increase max_tokens for
 * a new request.", prod 2026-12-15, Arya after a tool step). Used to read
 * "The AI response failed to complete", which hid that a retry, a shorter
 * request or a model with a larger output budget is the way out.
 */
const REASONING_BUDGET_EXHAUSTED_PATTERN =
  /\bresponse_budget_exhausted\b|\bused (?:its|the) (?:whole |entire )?output budget (?:for|on) reasoning\b/i;

/**
 * The request carried more images than the route takes in one request
 * (NanoGPT 400 `image_input_limit_exceeded`, "This request includes 18 image
 * inputs. A maximum of 10 image inputs is allowed per request", prod
 * 2026-12-18 on obliterated Kimi). Used to read the generic stream error;
 * chat requests go out once more within the stated limit
 * (providers/wire/request-media.ts). Venice words it "At most 10 image(s)
 * may be provided in one request" (prod 2026-12-27).
 */
const IMAGE_INPUT_LIMIT_PATTERN =
  /\bimage_input_limit_exceeded\b|\b(?:maximum of|at most) [1-9]\d* image(?:\(s\)|s)?(?: inputs?)?(?!\w)|\btoo many (?:images|image inputs)\b/i;

/**
 * The provider ended the request at its own maximum request duration
 * (NanoGPT: "The request exceeded the maximum supported duration. Please
 * retry.", prod 2026-12-18 fkWs, GLM 5.3 Uncensored after 29 min and 87k
 * chars of answer). Venice reports the same limit as
 * stream_over_activity_timeout (prod 2026-12-25, after 900 seconds).
 * The answer was cut at a fixed limit, so Continue or a shorter answer helps.
 */
const DURATION_LIMIT_PATTERN =
  /\b(?:stream_over_activity_timeout|exceeded the maximum (?:supported|allowed) (?:request )?duration|request exceeded the \d+[- ]seconds?)\b/i;

export function providerErrorTranslationKey(
  providerErrorText: string | null,
  upstreamStatus?: number,
  detail?: ProviderFailureDetail,
): AiStreamTranslationKey | null {
  for (const rawToken of [detail?.code, detail?.type]) {
    const token = rawToken?.toLowerCase();
    if (endedRouteCodeSchema.safeParse(token).success) {
      return "errors.modelUnavailable";
    }
    switch (token) {
      case "empty_response":
        return "errors.noResponse";
      case "model_unavailable":
      case "worker_resource_limit":
        return "errors.modelUnavailable";
      case "provider_unavailable":
      case "upstream_unavailable":
      case "rate_limit_exceeded":
        return "errors.providerBusy";
      case "content_filter":
      case "content_policy_violation":
      case "censorship_blocked":
        return "errors.contentFiltered";
      case "insufficient_quota":
      case "api_key_usd_limit":
        return "errors.providerCreditsUnavailable";
      case "response_budget_exhausted":
        return "errors.reasoningBudgetExhausted";
    }
  }
  const httpFailure = upstreamHttpFailureClass(
    detail?.upstreamStatus ?? upstreamStatus,
  );
  if (!providerErrorText) {
    return httpFailure ? "errors.providerBusy" : null;
  }
  if (providerErrorText.includes(REQUEST_TEXT_FIREWALL_ERROR)) {
    return "errors.providerRequestTextFirewall";
  }
  if (providerErrorText === ANTIGRAVITY_TOOL_PERMISSION_DENIED) {
    return "errors.antigravityToolPermissionDenied";
  }
  if (
    /\bimage exceeds (?:the )?(?:\d+(?:\.\d+)?\s*(?:Mi?B|Ki?B|bytes?|pixels?)|maximum (?:size|dimensions?))\b|(?:downloaded )?image(?: content)? (?:cannot|must not) exceed \d+(?:\.\d+)?\s*(?:Mi?B|Ki?B|MB|KB|bytes?)/i.test(
      providerErrorText,
    )
  ) {
    return "errors.imageTooLarge";
  }
  if (IMAGE_INPUT_LIMIT_PATTERN.test(providerErrorText)) {
    return "errors.tooManyImages";
  }
  if (REASONING_BUDGET_EXHAUSTED_PATTERN.test(providerErrorText)) {
    return "errors.reasoningBudgetExhausted";
  }
  // "maximum context length is 65536 tokens ... your prompt contains at least
  // 64537 input tokens" (prod 2026-11-25, a 248k-char pasted message on
  // Uncensored LM): truncation never drops the current user message, so only
  // the user can fix it. Used to read "The AI did not generate a response".
  if (isContextOverflowText(providerErrorText)) {
    return "errors.contextTooLong";
  }
  if (REQUEST_TOO_LARGE_PATTERN.test(providerErrorText)) {
    return "errors.providerRequestTooLarge";
  }
  if (IMAGE_DECODE_PATTERN.test(providerErrorText)) {
    return "errors.providerInvalidImage";
  }
  if (MALFORMED_TOOL_CALL_PATTERN.test(providerErrorText)) {
    return "errors.malformedToolCall";
  }
  if (DURATION_LIMIT_PATTERN.test(providerErrorText)) {
    return "errors.providerDurationLimit";
  }
  if (
    CONTENT_FILTER_PATTERN.test(providerErrorText) ||
    isProviderTermsRefusalText(providerErrorText)
  ) {
    return "errors.contentFiltered";
  }
  if (API_CREDITS_PATTERN.test(providerErrorText)) {
    return "errors.providerCreditsUnavailable";
  }
  if (/\bbilling status is uncertain\b/i.test(providerErrorText)) {
    return "errors.providerBillingUncertain";
  }
  if (
    /\bempty_response\b|\bthe model returned an empty response\b/i.test(
      providerErrorText,
    )
  ) {
    return "errors.noResponse";
  }
  if (MEDIA_ROUTE_UNAVAILABLE_PATTERN.test(providerErrorText)) {
    return "mediaCompatibility.providerMediaUnsupported";
  }
  if (
    WORKER_RESOURCE_LIMIT_PATTERN.test(providerErrorText) ||
    UNAVAILABLE_PATTERN.test(providerErrorText) ||
    (!httpFailure && /cloudflare/i.test(providerErrorText))
  ) {
    return "errors.modelUnavailable";
  }
  // "stream stalled (ReadTimeout)" (prod 2026-12-04, OpenUncensored GLM 5.3
  // Uncensored after 205-354 s of visible output): the host stopped sending
  // mid-response. Not overload, so it must not read "overloaded, retry in a
  // few seconds"; checked before BUSY_PATTERN, which matches "Timeout".
  // "Stream ended before a terminal response event" (prod 2026-12-11,
  // OpenRouter grok-4.7, 5-36 s into the answer): the upstream stream closed
  // before its completion event, same class. "The provider stopped
  // responding in the middle of the stream; please retry." (prod 2026-12-19,
  // OpenUncensored GLM 5.3 Uncensored after 370 s without output) is the same
  // stall in the host's other wording; unmatched, the turn ended in a
  // generic error with no re-send and no failover.
  if (UPSTREAM_INTERRUPTED_PATTERN.test(providerErrorText)) {
    return "errors.upstreamConnectionClosed";
  }
  if (httpFailure) {
    return "errors.providerBusy";
  }
  if (
    isProviderScriptCrash(
      providerErrorText,
      detail?.upstreamStatus ?? upstreamStatus,
    )
  ) {
    return "errors.modelUnavailable";
  }
  if (
    BUSY_PATTERN.test(providerErrorText) ||
    NO_PROVIDER_PATTERN.test(providerErrorText) ||
    isProviderCapacityRefusal(providerErrorText)
  ) {
    return "errors.providerBusy";
  }
  return null;
}
