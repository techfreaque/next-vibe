/**
 * Provider failures whose wrapper already wrote the ERROR row (the receipt:
 * provider, kind, attempts, retry budget). The chat loop and the turn's
 * error handler see the same error object afterwards; they log their detail
 * at info so one provider event stays one error row, grouped by the
 * receipt's provider and kind (prod 2026-12-17 17:01: one Parasail 429
 * behind Uncensored AI was three error rows: the receipt, the loop's
 * "transient error part" and the turn's "Stream error").
 */

import { RetryError } from "ai";

const receipted = new WeakSet<Error>();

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
    if (receipted.has(current)) {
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
