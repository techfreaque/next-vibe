/**
 * Provider failures whose wrapper already wrote the ERROR row (the receipt:
 * provider, kind, attempts, retry budget). The chat loop and the turn's
 * error handler see the same error object afterwards; they log their detail
 * at info so one provider event stays one error row, grouped by the
 * receipt's provider and kind (prod 2026-12-17 17:01: one Parasail 429
 * behind Uncensored AI was three error rows: the receipt, the loop's
 * "transient error part" and the turn's "Stream error").
 */

import { APICallError, RetryError } from "ai";

const receipted = new WeakSet<Error>();

/**
 * Internal response header for wrappers that log an HTTP failure as its
 * error row and hand the failed Response (not an error) to the AI SDK: the
 * SDK builds the APICallError itself, so the mark rides on the response
 * headers it copies (prod 2026-12-17: every NanoGPT outage was a
 * "[NanoGPT] API Error" receipt plus the loop's "Provider emitted transient
 * error part" for the same request). Never sent to a client.
 */
export const PROVIDER_FAILURE_LOGGED_HEADER = "x-vibe-provider-failure-logged";
/** The provider owns a deferred receipt that will flush when its retry ends. */
export const PROVIDER_FAILURE_PENDING_HEADER =
  "x-vibe-provider-failure-pending";

/** `response` with the logged-failure mark (same status, body, headers). */
export function markResponseFailureLogged(response: Response): Response {
  const headers = new Headers(response.headers);
  headers.set(PROVIDER_FAILURE_LOGGED_HEADER, "1");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

/** Records that `error`'s failure is already logged as an error row. */
export function markProviderFailureLogged<E extends Error>(error: E): E {
  receipted.add(error);
  return error;
}

/**
 * Whether a provider wrapper already logged this failure as an error row.
 * Follows the AI SDK's retry wrapper (lastError) and the cause chain.
 */
export function isProviderFailureLogged(
  error: Error | null | undefined,
): boolean {
  let current: Error | null | undefined = error;
  for (let depth = 0; current && depth < 6; depth += 1) {
    if (
      receipted.has(current) ||
      (APICallError.isInstance(current) &&
        current.responseHeaders?.[PROVIDER_FAILURE_LOGGED_HEADER] !== undefined)
    ) {
      return true;
    }
    const next: Error | null | undefined = RetryError.isInstance(current)
      ? current.lastError instanceof Error
        ? current.lastError
        : null
      : current.cause instanceof Error
        ? current.cause
        : null;
    current = next;
  }
  return false;
}

/**
 * Provider request ids whose failure a stream wrapper logged as an
 * unrecovered error row (tool-call-delta-buffer: "[NanoGPT] Upstream
 * reported an empty response after its retries", replacement failed too).
 * The turn's empty-answer line for the same request is then info (prod
 * 2026-12-17 23:03: w7mY receipt + ZkKw "Final step after tool results
 * returned no answer", one GPT-6.1 Terra request). Bounded: the newest
 * ids of this process.
 */
const loggedRequestFailures = new Set<string>();
const MAX_LOGGED_REQUEST_FAILURES = 512;

export function markProviderRequestFailureLogged(
  requestId: string | null | undefined,
): void {
  if (!requestId) {
    return;
  }
  loggedRequestFailures.delete(requestId);
  loggedRequestFailures.add(requestId);
  if (loggedRequestFailures.size > MAX_LOGGED_REQUEST_FAILURES) {
    const oldest = loggedRequestFailures.values().next().value;
    if (oldest !== undefined) {
      loggedRequestFailures.delete(oldest);
    }
  }
}

export function isProviderRequestFailureLogged(
  requestId: string | null | undefined,
): boolean {
  return requestId ? loggedRequestFailures.has(requestId) : false;
}
