/**
 * The live transport to the public registers. Every call is a plain HTTPS
 * request to a free government service; failures come back as values.
 */

import "server-only";

import { parseError } from "next-vibe/core/utils/parse-error";

import type { HttpRequest, HttpResponse, HttpTransport } from "./types";

/** Government services can hang; a dead connection must not block a check. */
const REGISTER_REQUEST_TIMEOUT_MS = 30_000;

export const liveRegisterTransport: HttpTransport = async (
  request: HttpRequest,
): Promise<HttpResponse> => {
  try {
    // oxlint-disable-next-line restricted/no-raw-fetch -- external API
    const response = await fetch(request.url, {
      method: request.method,
      headers: request.headers,
      body: request.body,
      signal: AbortSignal.timeout(REGISTER_REQUEST_TIMEOUT_MS),
    });
    return {
      status: response.status,
      body: new Uint8Array(await response.arrayBuffer()),
      lastModified: response.headers.get("last-modified"),
      networkError: null,
    };
  } catch (error) {
    return {
      status: 0,
      body: new Uint8Array(),
      lastModified: null,
      networkError: parseError(error).message,
    };
  }
};

/** Shares one answer between checks that send the same request in one run. */
export function memoizedTransport(inner: HttpTransport): HttpTransport {
  const answers = new Map<string, Promise<HttpResponse>>();
  return (request) => {
    const key = `${request.method} ${request.url} ${request.body ?? ""}`;
    const existing = answers.get(key);
    if (existing) {
      return existing;
    }
    const pending = inner(request);
    answers.set(key, pending);
    return pending;
  };
}
