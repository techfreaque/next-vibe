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
 * The host stopped sending mid-response or closed the stream before its
 * terminal event. providerErrorTranslationKey maps it to
 * errors.upstreamConnectionClosed (one re-send, then the next route); the
 * same text is transient for the loop's log line and the task retry policy.
 */
export const UPSTREAM_INTERRUPTED_PATTERN =
  /\bupstream (?:connection closed|closed the connection|stream stopped making progress)\b|\b(?:model|provider|upstream) stopped responding\b|\bstream (?:interrupted|stalled)\b|\bpeer closed connection\b|\bstream ended without a finish (?:reason|chunk)\b|\bstream ended before a terminal response event\b|\brouter_restarting\b/i;

export function isTransientErrorText(errorText: string): boolean {
  return (
    TRANSIENT_ERROR_PATTERN.test(errorText) ||
    UPSTREAM_INTERRUPTED_PATTERN.test(errorText)
  );
}
