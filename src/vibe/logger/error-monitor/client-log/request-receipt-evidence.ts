/**
 * Stamps a browser transport failure with what the app nodes saw of that
 * request (see realtime/server/request-receipts.ts): did the upload die
 * mid-body (and at which byte), or did the browser leave before the response.
 * Absence is stated as "none-recorded": no app node saw the request end
 * abnormally, so it either finished here or never arrived.
 */

import "server-only";

import { readEdgeRequestId } from "../../../realtime/core/proxy-timing";
import {
  readRequestReceipt,
  recordRequestReceipt,
  type RequestReceiptStore,
} from "../../../realtime/server/request-receipts";
import type { LoggerMetadata } from "../../types";
import type { ClientLogRequestOutput } from "./definition";
import { appResponseReceipt } from "./edge-incomplete-response";

function requestAttempts(metadata: ClientLogRequestOutput["metadata"]): {
  original: string | null;
  prior: string | null;
  retry: string | null;
  edge: string | null;
  retryEdge: string | null;
} {
  for (const entry of metadata ?? []) {
    if (
      entry === null ||
      typeof entry !== "object" ||
      Array.isArray(entry) ||
      entry instanceof Date
    ) {
      continue;
    }
    const original = entry["requestId"];
    const retry = entry["retryRequestId"];
    if (typeof original === "string" && original.length > 0) {
      return {
        original,
        prior: receiptId(entry["retryOfRequestId"]),
        retry: typeof retry === "string" && retry !== original ? retry : null,
        edge: receiptId(entry["edgeRequestId"]),
        retryEdge: receiptId(entry["retryEdgeRequestId"]),
      };
    }
  }
  return {
    original: null,
    prior: null,
    retry: null,
    edge: null,
    retryEdge: null,
  };
}

async function attemptReceipt(
  id: string,
  store?: RequestReceiptStore,
  scope: "http" | "websocket" | "edge-upload" = "http",
): Promise<Record<string, LoggerMetadata>> {
  const receipt = await readRequestReceipt(id, store, scope);
  return receipt
    ? {
        serverReceipt: "found",
        serverReceiptRequestId: id,
        serverReceiptOutcome: receipt.outcome,
        serverReceiptReceivedBytes: receipt.receivedBytes,
        serverReceiptContentLength: receipt.contentLength,
        serverReceiptElapsedMs: receipt.elapsedMs,
        serverReceiptAgeMs: Math.max(0, Date.now() - receipt.at),
        ...(receipt.upload ? { serverReceiptUpload: receipt.upload } : {}),
        ...(receipt.outcome === "client-left-during-response" ||
        receipt.outcome === "upstream-response-interrupted" ||
        receipt.outcome === "websocket-upgrade-refused"
          ? {
              serverReceiptResponse: {
                status: receipt.responseStatus ?? null,
                bytes: receipt.responseBytes ?? null,
                ttfbMs: receipt.ttfbMs ?? null,
                appCompleted: receipt.appCompleted ?? null,
              },
            }
          : {}),
        ...(receipt.ingressRequestId
          ? { serverReceiptIngressRequestId: receipt.ingressRequestId }
          : {}),
      }
    : { serverReceipt: "none-recorded" };
}

async function httpAttemptReceipt(
  id: string,
  responseEdgeId: string | null,
  store?: RequestReceiptStore,
): Promise<Record<string, LoggerMetadata>> {
  const [request, upload, receivedResponse] = await Promise.all([
    attemptReceipt(id, store),
    attemptReceipt(id, store, "edge-upload"),
    responseEdgeId !== null && responseEdgeId !== id
      ? appResponseReceipt(responseEdgeId, store)
      : null,
  ]);
  // When the browser lost the response before headers, only the app's
  // receipt may know the ingress ID under which the response copy was saved.
  const appIngressId = receiptId(request["serverReceiptIngressRequestId"]);
  const joinedEdgeId = appIngressId ?? responseEdgeId;
  const ingressIdMismatch =
    appIngressId !== null &&
    responseEdgeId !== null &&
    appIngressId !== responseEdgeId;
  const response =
    joinedEdgeId === null || joinedEdgeId === id
      ? null
      : joinedEdgeId === responseEdgeId
        ? receivedResponse
        : await appResponseReceipt(joinedEdgeId, store);
  return {
    ...(request["serverReceipt"] === "found" ? request : upload),
    ...(upload["serverReceipt"] === "found" && { edgeUploadReceipt: upload }),
    ...(ingressIdMismatch && { responseIngressIdMismatch: true }),
    ...(response && {
      responseServerReceipt: { edgeRequestId: joinedEdgeId, ...response },
    }),
  };
}

/** Evidence record, or null when the report carries no request id. */
export async function requestReceiptEvidence(
  metadata: ClientLogRequestOutput["metadata"],
  store?: RequestReceiptStore,
): Promise<Record<string, LoggerMetadata> | null> {
  const { original, prior, retry, edge, retryEdge } = requestAttempts(metadata);
  if (original === null) {
    return null;
  }
  const parent = prior !== original && prior !== retry ? prior : null;
  const [originalReceipt, priorReceipt, retryReceipt] = await Promise.all([
    httpAttemptReceipt(original, edge, store),
    parent ? httpAttemptReceipt(parent, null, store) : null,
    retry ? httpAttemptReceipt(retry, retryEdge, store) : null,
  ]);
  return {
    ...originalReceipt,
    ...(priorReceipt && {
      priorAttemptServerReceipt: {
        ...priorReceipt,
        serverReceiptRequestId: parent,
      },
    }),
    ...(retryReceipt && {
      retryServerReceipt: { ...retryReceipt, serverReceiptRequestId: retry },
    }),
  };
}

/** Join the failed upgrade attempts, distinct from the original live socket. */
export async function websocketReceiptEvidence(
  metadata: ClientLogRequestOutput["metadata"],
  store?: RequestReceiptStore,
): Promise<Record<string, LoggerMetadata> | null> {
  for (const entry of metadata ?? []) {
    if (
      entry === null ||
      typeof entry !== "object" ||
      Array.isArray(entry) ||
      entry instanceof Date
    ) {
      continue;
    }
    const requestId = entry["requestId"];
    if (typeof requestId !== "string") {
      continue;
    }
    const lastFailed = entry["lastFailedHandshakeRequestId"];
    const pending = entry["pendingHandshakeRequestId"];
    const retries = entry["retryHandshakes"];
    const retryIds = Array.isArray(retries)
      ? retries.slice(-6).map(handshakeRequestId)
      : [];
    const ids = [
      ...new Set(
        [
          requestId,
          lastFailed,
          pending,
          handshakeRequestId(entry["firstFailedRetry"]),
          handshakeRequestId(entry["slowestFailedHandshake"]),
          ...retryIds,
        ].flatMap((value) => {
          const id = receiptId(value);
          return id ? [id] : [];
        }),
      ),
    ];
    if (ids.length > 0) {
      return {
        websocketServerReceipts: await Promise.all(
          ids.map(async (id) => ({
            ...(await attemptReceipt(id, store, "websocket")),
            serverReceiptRequestId: id,
          })),
        ),
      };
    }
  }
  return null;
}

function handshakeRequestId(value: LoggerMetadata | undefined): string | null {
  if (
    value === null ||
    typeof value !== "object" ||
    Array.isArray(value) ||
    value instanceof Date ||
    !("requestId" in value) ||
    typeof value.requestId !== "string"
  ) {
    return null;
  }
  return readEdgeRequestId(value.requestId);
}

const EDGE_REQUEST_ID = /^[0-9a-f-]{36}$/i;

function receiptId(value: LoggerMetadata | undefined): string | null {
  return typeof value === "string" ? readEdgeRequestId(value) : null;
}

function receiptNumber(value: LoggerMetadata | undefined): number | null {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? value
    : null;
}

/**
 * Stores the edge's report of an upload that ended early under the browser's
 * request id (host report: hostRuntimeReceipt.edgeReceiptRequestId, bytesRead,
 * contentLength, elapsedMs). Malformed reports are ignored.
 */
export async function edgeUploadReceipt(
  metadata: ClientLogRequestOutput["metadata"],
  store?: RequestReceiptStore,
): Promise<void> {
  for (const entry of metadata ?? []) {
    if (
      entry === null ||
      typeof entry !== "object" ||
      Array.isArray(entry) ||
      entry instanceof Date
    ) {
      continue;
    }
    const receipt = entry["hostRuntimeReceipt"];
    if (
      receipt === null ||
      typeof receipt !== "object" ||
      Array.isArray(receipt) ||
      receipt instanceof Date
    ) {
      continue;
    }
    const requestId = receipt["edgeReceiptRequestId"];
    const elapsedMs = receiptNumber(receipt["elapsedMs"]);
    if (
      typeof requestId === "string" &&
      EDGE_REQUEST_ID.test(requestId) &&
      elapsedMs !== null
    ) {
      await recordRequestReceipt(
        requestId,
        {
          outcome: "edge-upload-cut",
          receivedBytes: receiptNumber(receipt["bytesRead"]),
          contentLength: receiptNumber(receipt["contentLength"]),
          elapsedMs,
          at: Date.now(),
        },
        store,
        "edge-upload",
      );
      return;
    }
  }
}
