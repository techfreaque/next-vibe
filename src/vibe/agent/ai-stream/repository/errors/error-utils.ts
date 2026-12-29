/**
 * Error Serialization Utilities
 * Centralized utilities for handling ErrorResponseType serialization/deserialization
 */

import { APICallError, type JSONValue } from "ai";
import type { ErrorResponseType } from "next-vibe/core/route/response.schema";
import { z } from "zod";

import { extractHeaderRequestId } from "../../../media/shared/provider-job-id";

/**
 * Serialize ErrorResponseType to JSON string for storage/transmission
 */
export function serializeError(error: ErrorResponseType): string {
  return JSON.stringify(error);
}

const upstreamCode = z.union([
  z.string().regex(/^[a-z0-9_.:-]{1,80}$/i),
  z.number().int(),
]);
const upstreamFailureBody = z.object({
  code: upstreamCode.optional().catch(undefined),
  error: z.object({ code: upstreamCode }).optional().catch(undefined),
  venice_request_id: z.string().uuid().optional().catch(undefined),
});
const upstreamReasonText = z.string().trim().min(1);
const upstreamReasonBody = z.object({
  error: z
    .union([upstreamReasonText, z.object({ message: upstreamReasonText })])
    .optional()
    .catch(undefined),
  message: upstreamReasonText.optional().catch(undefined),
  detail: upstreamReasonText.optional().catch(undefined),
});
/** Longest provider reason kept on an attempt receipt. */
const UPSTREAM_REASON_CHARS = 200;

/**
 * The provider's own words for a rejection, when it sent no machine code.
 * Prod 2026-12-19 yo9WfV1VN_w9H6kr: Venice answered a failover request with
 * 422 and the receipt kept only "Unprocessable Entity", so the cause of the
 * failed failover could not be named.
 */
function upstreamReason(error: APICallError): string | null {
  const textOf = (
    parsed: z.infer<typeof upstreamReasonBody> | undefined,
  ): string | undefined => {
    const nested = parsed?.error;
    return (
      (typeof nested === "string" ? nested : nested?.message) ??
      parsed?.message ??
      parsed?.detail
    );
  };
  let reason = textOf(upstreamReasonBody.safeParse(error.data).data);
  if (reason === undefined && error.responseBody) {
    try {
      reason = textOf(
        upstreamReasonBody.safeParse(JSON.parse(error.responseBody)).data,
      );
    } catch {
      reason = error.responseBody.trim() || undefined;
    }
  }
  return reason ? reason.slice(0, UPSTREAM_REASON_CHARS) : null;
}

/** Supplier receipts for HTTP rejections, including before any SSE output. */
export function upstreamHttpAttempt(error: APICallError): {
  status: number | null;
  providerRequestId: string | null;
  code: string | number | null;
  /** The provider's message, only when it sent no machine-readable code. */
  reason?: string;
} {
  const parsedData = upstreamFailureBody.safeParse(error.data).data;
  const receiptHeader = extractHeaderRequestId(error.responseHeaders)?.match(
    /^[a-z0-9_.:-]{1,128}$/i,
  )?.[0];
  const parsedCode = parsedData?.error?.code ?? parsedData?.code;
  let failureBody: z.infer<typeof upstreamFailureBody> | undefined;
  if (
    (parsedCode === undefined ||
      (!receiptHeader && !parsedData?.venice_request_id)) &&
    error.responseBody
  ) {
    try {
      failureBody = upstreamFailureBody.safeParse(
        JSON.parse(error.responseBody),
      ).data;
    } catch {
      failureBody = undefined;
    }
  }
  const code =
    parsedCode ?? failureBody?.error?.code ?? failureBody?.code ?? null;
  const reason = code === null ? upstreamReason(error) : null;
  return {
    status: error.statusCode ?? null,
    providerRequestId:
      receiptHeader ??
      parsedData?.venice_request_id ??
      failureBody?.venice_request_id ??
      null,
    code,
    ...(reason !== null && { reason }),
  };
}

const UPSTREAM_CONNECTION_CODES = new Set([
  "EAI_AGAIN",
  "ENOTFOUND",
  "ECONNREFUSED",
  "ECONNRESET",
  "ENETUNREACH",
  "EHOSTUNREACH",
  "ETIMEDOUT",
  "UND_ERR_CONNECT_TIMEOUT",
  "UND_ERR_HEADERS_TIMEOUT",
  "UND_ERR_BODY_TIMEOUT",
  "UND_ERR_SOCKET",
  "CERT_HAS_EXPIRED",
  "ERR_TLS_CERT_ALTNAME_INVALID",
  "UNABLE_TO_VERIFY_LEAF_SIGNATURE",
]);

/** Record bounded connection codes, including individual address failures
 * hidden by the AggregateError used by the network stack. */
export function upstreamConnectionCodes(error: APICallError | null): string[] {
  const codes = new Set<string>();
  const visit = (cause: Error, depth: number): void => {
    if (
      "code" in cause &&
      typeof cause.code === "string" &&
      UPSTREAM_CONNECTION_CODES.has(cause.code)
    ) {
      codes.add(cause.code);
    }
    if (depth >= 4) {
      return;
    }
    if (cause.cause instanceof Error) {
      visit(cause.cause, depth + 1);
    }
    if (cause instanceof AggregateError) {
      for (const nested of cause.errors.slice(0, 4)) {
        if (nested instanceof Error) {
          visit(nested, depth + 1);
        }
      }
    }
  };
  if (error?.cause instanceof Error) {
    visit(error.cause, 0);
  }
  return [...codes].toSorted();
}

/**
 * Socket codes that mean the peer or the path to it died while the response
 * body was streaming. A kernel read timeout (`read ETIMEDOUT`, prod
 * 2026-12-09 12:42 OpenUncensored: 70 s of silence after the first events)
 * is the same outcome for the user as a reset: the answer was cut, a new
 * request is the remedy.
 */
const MID_BODY_DISCONNECT_CODES: ReadonlySet<string> = new Set([
  "UND_ERR_SOCKET",
  "UND_ERR_BODY_TIMEOUT",
  "ECONNRESET",
  "ECONNABORTED",
  "EPIPE",
  "ETIMEDOUT",
]);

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
      typeof cause.code === "string" &&
      MID_BODY_DISCONNECT_CODES.has(cause.code)
    ) {
      return cause.code;
    }
    cause = cause.cause;
  }
  return null;
}
