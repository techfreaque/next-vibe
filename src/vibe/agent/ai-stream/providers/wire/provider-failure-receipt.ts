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
import { z } from "zod";

const receipted = new WeakSet<Error>();
const MAX_LOGGED_REQUEST_FAILURES = 512;

/**
 * Internal response header for wrappers that log an HTTP failure as its
 * error row and hand the failed Response (not an error) to the AI SDK: the
 * SDK builds the APICallError itself, so the mark rides on the response
 * headers it copies (prod 2026-12-17: every NanoGPT outage was a
 * "[NanoGPT] API Error" receipt plus the loop's "Provider emitted transient
 * error part" for the same request). Never sent to a client.
 */
export const PROVIDER_FAILURE_LOGGED_HEADER = "x-vibe-provider-failure-logged";
/**
 * The provider owns a deferred receipt that will flush when its retry ends.
 * The value is the receipt's key (`registerPendingProviderReceipt`).
 */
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

// An SSE error can arrive without a provider response ID. The SDK turns an
// early error into an APICallError with the response headers. For a live
// stream it forwards the raw frame before the error part. Both paths use
// the same app receipt without inventing a provider ID for cost lookup.
export const PROVIDER_STREAM_RECEIPT_HEADER = "x-vibe-provider-stream-receipt";
const streamReceipts = new Set<string>();
const streamFailureSchema = z.object({
  vibeRecordedProviderFailure: z.string(),
  error: z.json(),
});

export function markStreamFailureReceipt(receipt: string): {
  vibeRecordedProviderFailure: string;
} {
  streamReceipts.add(receipt);
  if (streamReceipts.size > MAX_LOGGED_REQUEST_FAILURES) {
    const oldest = streamReceipts.values().next().value;
    if (oldest !== undefined) {
      streamReceipts.delete(oldest);
    }
  }
  return { vibeRecordedProviderFailure: receipt };
}

/** Whether a raw frame carries a logged failure's receipt (kept in place). */
export function hasStreamFailureReceipt(
  raw: Parameters<typeof streamFailureSchema.safeParse>[0],
): boolean {
  const frame = streamFailureSchema.safeParse(raw).data;
  return (
    frame !== undefined && streamReceipts.has(frame.vibeRecordedProviderFailure)
  );
}

export function takeStreamFailureReceipt(
  raw: Parameters<typeof streamFailureSchema.safeParse>[0],
): boolean {
  const frame = streamFailureSchema.safeParse(raw).data;
  return (
    frame !== undefined &&
    streamReceipts.delete(frame.vibeRecordedProviderFailure)
  );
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
    const headers = APICallError.isInstance(current)
      ? current.responseHeaders
      : undefined;
    const streamReceipt = headers?.[PROVIDER_STREAM_RECEIPT_HEADER];
    if (
      receipted.has(current) ||
      headers?.[PROVIDER_FAILURE_LOGGED_HEADER] !== undefined ||
      (streamReceipt !== undefined && streamReceipts.has(streamReceipt))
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
 * Provider request IDs whose failures a stream wrapper already logged. The
 * turn and its finalizer use the same receipt to avoid creating a second error
 * group. Keep only the newest IDs in this process.
 */
const loggedRequestFailures = new Set<string>();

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

/**
 * Deferred provider receipts: a wrapper that holds a failed attempt for the
 * AI SDK's retry registers the way to flush it here, under the provider's
 * request id. When the chat's route failover takes the request over, the
 * SDK's retry never starts (prod 2026-12-27 9Du0QNnrKxU5q707: NanoGPT 429
 * model_overloaded, OpenRouter answered 3 s later, the held receipt was
 * logged 65 s later as "retry-not-started", not recovered). The failover
 * settles the receipt with its real outcome at once.
 */
export interface ProviderReceiptSettlement {
  /** The request was answered by another route. */
  recovered: boolean;
}

const pendingReceipts = new Map<
  string,
  (settlement: ProviderReceiptSettlement) => void
>();

/** Returns the receipt's key: a failing proxy often names no request id. */
export function registerPendingProviderReceipt(
  requestId: string | null | undefined,
  flush: (settlement: ProviderReceiptSettlement) => void,
): string {
  const key = requestId ?? crypto.randomUUID();
  pendingReceipts.delete(key);
  pendingReceipts.set(key, flush);
  if (pendingReceipts.size > MAX_LOGGED_REQUEST_FAILURES) {
    const oldest = pendingReceipts.keys().next().value;
    if (oldest !== undefined) {
      pendingReceipts.delete(oldest);
    }
  }
  return key;
}

/** The key of the receipt a failed answer left pending, if it did. */
export function pendingProviderReceiptKey(
  error: Error | null | undefined,
): string | undefined {
  const last = RetryError.isInstance(error) ? error.lastError : error;
  return APICallError.isInstance(last)
    ? last.responseHeaders?.[PROVIDER_FAILURE_PENDING_HEADER]
    : undefined;
}

export function forgetPendingProviderReceipt(
  requestId: string | null | undefined,
): void {
  if (requestId) {
    pendingReceipts.delete(requestId);
  }
}

/** Flushes the receipt held for `requestId`; false when none is pending. */
export function settlePendingProviderReceipt(
  requestId: string | null | undefined,
  settlement: ProviderReceiptSettlement,
): boolean {
  const flush = requestId ? pendingReceipts.get(requestId) : undefined;
  if (!requestId || !flush) {
    return false;
  }
  pendingReceipts.delete(requestId);
  flush(settlement);
  return true;
}
