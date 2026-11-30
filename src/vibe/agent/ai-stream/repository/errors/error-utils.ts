/**
 * Error Serialization Utilities
 * Centralized utilities for handling ErrorResponseType serialization/deserialization
 */

import { APICallError, type JSONValue } from "ai";
import type { ErrorResponseType } from "next-vibe/core/route/response.schema";

/**
 * Serialize ErrorResponseType to JSON string for storage/transmission
 */
export function serializeError(error: ErrorResponseType): string {
  return JSON.stringify(error);
}

/** The AI SDK wraps a successful HTTP response whose body read disconnected. */
export function upstreamDisconnectCode(
  error: Error | JSONValue,
): string | null {
  if (
    !APICallError.isInstance(error) ||
    error.statusCode === undefined ||
    error.statusCode < 200 ||
    error.statusCode >= 300
  ) {
    return null;
  }

  let cause = error.cause;
  for (let depth = 0; depth < 4 && cause instanceof Error; depth += 1) {
    if (
      "code" in cause &&
      (cause.code === "UND_ERR_SOCKET" || cause.code === "ECONNRESET")
    ) {
      return cause.code;
    }
    cause = cause.cause;
  }
  return null;
}
