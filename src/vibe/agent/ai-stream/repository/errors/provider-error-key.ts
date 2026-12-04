/**
 * The user-facing message for an upstream error part.
 *
 * When a provider's stream fails, the AI SDK only throws a generic
 * "No output generated" (or the stream ends empty); the real cause is the
 * error part that arrived before it (ctx.lastProviderErrorText). Without this
 * mapping every such turn showed "The AI did not generate a response" -
 * no hint whether to wait, retry, or switch model (prod 2026-11-17: 56 turns).
 */

import type { AiStreamTranslationKey } from "../../stream/i18n";
import { isContextOverflowText } from "../loop/prompt-size";

const CONTENT_FILTER_PATTERN =
  /inappropriate content|\bprohibited[ _-]content\b|content.?filter|content.?policy|moderation|flagged/i;

const BUSY_PATTERN =
  /\b(429|502|503|504|529)\b|overloaded|rate.?limit|temporarily unavailable|service unavailable|timed? ?out|provider_unavailable|try again (later|after)/i;

/** Our provider account, the provider's edge, or the model itself refused. */
const UNAVAILABLE_PATTERN =
  /requires more credits|can only afford|insufficient (balance|quota|funds)|\b403\b|forbidden|cloudflare|\bmodel_retired\b|model.{0,40}(not found|unavailable|does not exist)/i;

const API_CREDITS_PATTERN =
  /\binsufficient[ _-]+api[ _-]+credits?\b|"code"\s*:\s*"api_key_usd_limit"/i;

const WORKER_RESOURCE_LIMIT_PATTERN =
  /\bWORKER_RESOURCE_LIMIT\b|\bworker exceeded (?:its )?resource limits\b/i;

const MEDIA_ROUTE_UNAVAILABLE_PATTERN =
  /\bno available route\b.{0,100}\bsupports non-text media input\b/i;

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
  /tool.?call.{0,40}(malformed|invalid|could not be parsed|failed to parse|mismatched arguments?|missing argument (?:opening|closing) tag)|(malformed|invalid) tool.?call|\bincomplete\b.{0,40}\btools? frame\b/i;

export function providerErrorTranslationKey(
  providerErrorText: string | null,
): AiStreamTranslationKey | null {
  if (!providerErrorText) {
    return null;
  }
  if (
    /\bimage exceeds (?:the )?(?:\d+(?:\.\d+)?\s*(?:Mi?B|Ki?B|bytes?|pixels?)|maximum (?:size|dimensions?))\b/i.test(
      providerErrorText,
    )
  ) {
    return "errors.imageTooLarge";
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
  if (CONTENT_FILTER_PATTERN.test(providerErrorText)) {
    return "errors.contentFiltered";
  }
  if (API_CREDITS_PATTERN.test(providerErrorText)) {
    return "errors.providerCreditsUnavailable";
  }
  if (MEDIA_ROUTE_UNAVAILABLE_PATTERN.test(providerErrorText)) {
    return "mediaCompatibility.providerMediaUnsupported";
  }
  if (
    WORKER_RESOURCE_LIMIT_PATTERN.test(providerErrorText) ||
    UNAVAILABLE_PATTERN.test(providerErrorText)
  ) {
    return "errors.modelUnavailable";
  }
  // "stream stalled (ReadTimeout)" (prod 2026-12-04, OpenUncensored GLM 5.3
  // Uncensored after 205-354 s of visible output): the host stopped sending
  // mid-response. Not overload, so it must not read "overloaded, retry in a
  // few seconds"; checked before BUSY_PATTERN, which matches "Timeout".
  if (
    /\bupstream (?:connection closed|closed the connection)\b|\bmodel stopped responding\b|\bstream (?:interrupted|stalled)\b|\bpeer closed connection\b|\bresponse stream ended without a finish reason\b/i.test(
      providerErrorText,
    )
  ) {
    return "errors.upstreamConnectionClosed";
  }
  if (BUSY_PATTERN.test(providerErrorText)) {
    return "errors.providerBusy";
  }
  return null;
}
