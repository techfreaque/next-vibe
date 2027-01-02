/**
 * Transient upstream failure detection - ONE definition, shared by the stream
 * loop (log level) and the task retry policy (retry or not).
 *
 * Upstream capacity/availability problems (rate limit, 5xx, overload,
 * timeouts) are outside our control and usually clear on their own.
 */

export const TRANSIENT_ERROR_PATTERN =
  /\b(429|500|502|503|504|529)\b|rate.?limit|concurrent request limit|overloaded|provider_unavailable|temporarily unavailable|timed? ?out|ECONNRESET|stream failed/i;

/**
 * A router with no host for the model right now (OpenUncensored: "This model is
 * temporarily busy or unavailable", code no_provider_available). It reads as a
 * busy provider: asked again, then the next route.
 */
export const NO_PROVIDER_PATTERN =
  /\bno_provider_available\b|\btemporarily busy or unavailable\b/i;

/**
 * The host stopped sending mid-response or closed the stream before its
 * terminal event. providerErrorTranslationKey maps it to
 * errors.upstreamConnectionClosed (one re-send, then the next route); the
 * same text is transient for the loop's log line and the task retry policy.
 *
 * "error sending request ... connection reset" is a gateway that lost its own
 * connection to the host. UncensoredAI answers it as HTTP 400 "invalid
 * request" (prod 2026-12-24 16rIufA2gFjEMfoZ), so only the text shows that
 * the request itself was fine.
 */
export const UPSTREAM_INTERRUPTED_PATTERN =
  /\bupstream (?:connection closed|closed the connection|stream stopped making progress)\b|\b(?:model|provider|upstream) stopped responding\b|\bstream (?:interrupted|stalled)\b|\bpeer closed connection\b|\bstream ended without a finish (?:reason|chunk)\b|\bstream ended before a terminal response event\b|\brouter_restarting\b|\berror sending request\b[\s\S]{0,400}\bconnection (?:reset|refused|closed)\b/i;

export function isTransientErrorText(errorText: string): boolean {
  return (
    TRANSIENT_ERROR_PATTERN.test(errorText) ||
    NO_PROVIDER_PATTERN.test(errorText) ||
    UPSTREAM_INTERRUPTED_PATTERN.test(errorText)
  );
}
