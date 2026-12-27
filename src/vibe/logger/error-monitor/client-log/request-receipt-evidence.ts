/**
 * Stamps a browser transport failure with what the app nodes saw of that
 * request (see realtime/server/request-receipts.ts): did the upload die
 * mid-body (and at which byte), or did the browser leave before the response.
 * "none-recorded" means there is no receipt in the stores queried.
 */

import "server-only";

import { readEdgeRequestId } from "../../../realtime/core/proxy-timing";
import {
  readRequestReceipt,
  readStoppedRun,
  recordRequestReceipt,
  type RequestReceiptStore,
  tracksBrowserHandlerReceipt,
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
  tracksHandlerReceipt: boolean;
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
    const original = receiptId(entry["requestId"]);
    if (original !== null) {
      const retry = receiptId(entry["retryRequestId"]);
      const endpoint = entry["endpoint"];
      return {
        original,
        prior: receiptId(entry["retryOfRequestId"]),
        retry: retry !== original ? retry : null,
        edge: receiptId(entry["edgeRequestId"]),
        retryEdge: receiptId(entry["retryEdgeRequestId"]),
        tracksHandlerReceipt:
          typeof endpoint === "string" &&
          tracksBrowserHandlerReceipt(
            endpoint.replace(/\/(GET|POST|PATCH)$/, ""),
          ),
      };
    }
  }
  return {
    original: null,
    prior: null,
    retry: null,
    edge: null,
    retryEdge: null,
    tracksHandlerReceipt: false,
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
  tracksHandlerReceipt: boolean,
  store?: RequestReceiptStore,
): Promise<Record<string, LoggerMetadata>> {
  const [request, upload, receivedResponse, handler] = await Promise.all([
    attemptReceipt(id, store),
    attemptReceipt(id, store, "edge-upload"),
    responseEdgeId !== null && responseEdgeId !== id
      ? appResponseReceipt(responseEdgeId, store)
      : null,
    tracksHandlerReceipt ? readRequestReceipt(id, store, "handler") : null,
  ]);
  // When the browser lost the response before headers, a server receipt can
  // still name the ingress ID under which the response copy was saved.
  const serverIngressId =
    receiptId(request["serverReceiptIngressRequestId"]) ??
    receiptId(upload["serverReceiptIngressRequestId"]);
  const joinedEdgeId = serverIngressId ?? responseEdgeId;
  const ingressIdMismatch =
    serverIngressId !== null &&
    responseEdgeId !== null &&
    serverIngressId !== responseEdgeId;
  const response =
    joinedEdgeId === null || joinedEdgeId === id
      ? null
      : joinedEdgeId === responseEdgeId
        ? receivedResponse
        : await appResponseReceipt(joinedEdgeId, store);
  return {
    ...(request["serverReceipt"] === "found" ? request : upload),
    ...(handler?.outcome === "api-handler-returned" && {
      handlerReceiptStage: handler.handlerStage ?? null,
      handlerReceiptStatus: handler.responseStatus ?? null,
      handlerReceiptClientDisconnected:
        handler.handlerClientDisconnected ?? null,
    }),
    ...(upload["serverReceipt"] === "found" && { edgeUploadReceipt: upload }),
    ...(ingressIdMismatch && { responseIngressIdMismatch: true }),
    // A failover can produce two response-copy receipts. The app binds its
    // attempt to one ingress ID and the browser can observe a different one.
    // Keep the observed copy alongside the app-bound attempt when it exists.
    ...(ingressIdMismatch &&
      receivedResponse?.["appReceipt"] === "found" && {
        browserResponseServerReceipt: {
          edgeRequestId: responseEdgeId,
          ...receivedResponse,
        },
      }),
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
  const { original, prior, retry, edge, retryEdge, tracksHandlerReceipt } =
    requestAttempts(metadata);
  if (original === null) {
    return null;
  }
  const parent = prior !== original && prior !== retry ? prior : null;
  const [originalReceipt, priorReceipt, retryReceipt] = await Promise.all([
    httpAttemptReceipt(original, edge, tracksHandlerReceipt, store),
    parent
      ? httpAttemptReceipt(parent, null, tracksHandlerReceipt, store)
      : null,
    retry
      ? httpAttemptReceipt(retry, retryEdge, tracksHandlerReceipt, store)
      : null,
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

/**
 * A stop whose stream-finished never reached the page (the report names the
 * missing acknowledgement): how the run ended on the server, or null for any
 * other report.
 */
export async function stoppedRunEvidence(
  metadata: ClientLogRequestOutput["metadata"],
  store?: RequestReceiptStore,
): Promise<Record<string, LoggerMetadata> | null> {
  for (const entry of metadata ?? []) {
    if (
      entry === null ||
      typeof entry !== "object" ||
      Array.isArray(entry) ||
      entry instanceof Date ||
      entry["missingAck"] !== "stream-finished-ws-event" ||
      typeof entry["threadId"] !== "string"
    ) {
      continue;
    }
    const run = await readStoppedRun(entry["threadId"], store);
    return run
      ? {
          stoppedRun: run.by,
          stoppedRunFinalState: run.finalState,
          stoppedRunSuperseded: run.superseded,
          stoppedRunPublishScheduled: run.messagesPublishScheduled,
          stoppedRunRelayed: run.messagesRelayed,
          stoppedRunAt: new Date(run.at).toISOString(),
        }
      : { stoppedRun: "none-recorded" };
  }
  return null;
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
    const lastFailed = entry["lastFailedHandshakeRequestId"];
    const pending = entry["pendingHandshakeRequestId"];
    const retries = entry["retryHandshakes"];
    const retryIds = Array.isArray(retries)
      ? retries.slice(-6).map(handshakeRequestId)
      : [];
    const ids = [
      ...new Set(
        [
          entry["requestId"],
          entry["upgradeRequestId"],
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
      const receipts = await Promise.all(
        ids.map(async (id): Promise<Record<string, LoggerMetadata>> => ({
          ...(await attemptReceipt(id, store, "websocket")),
          serverReceiptRequestId: id,
        })),
      );
      const pendingReceipt = receipts.find(
        (receipt) => receipt["serverReceiptRequestId"] === pending,
      );
      const failedId =
        lastFailed ?? (entry["upgradeRequestId"] ? entry["requestId"] : null);
      const failedReceipt = receipts.find(
        (receipt) => receipt["serverReceiptRequestId"] === failedId,
      );
      return {
        websocketServerReceipts: receipts,
        ...(pendingReceipt && {
          pendingHandshakeReceiptOutcome:
            pendingReceipt["serverReceiptOutcome"] ??
            pendingReceipt["serverReceipt"],
        }),
        ...(failedReceipt && {
          failedHandshakeReceiptOutcome:
            failedReceipt["serverReceiptOutcome"] ??
            failedReceipt["serverReceipt"],
        }),
      };
    }
  }
  return null;
}

/**
 * The browser left the page (`pagehide`) while its WebSocket reconnect was
 * still in flight, so the client reported "Connection was still down when
 * the page left", yet our server receipt proves the pending retry handshake
 * had already upgraded (prod `eF-H84X84MPhjLs4` 12-20 08:44: Firefox left
 * 1.4 s after a handshake drop, 303 ms after the server upgraded the pending
 * retry in 23 ms).
 */
export function pendingWebsocketRetryUpgraded(
  metadata: ClientLogRequestOutput["metadata"],
  receipt: Record<string, LoggerMetadata> | null,
): boolean {
  if (!receipt) {
    return false;
  }
  let pendingId: string | null = null;
  for (const entry of metadata ?? []) {
    if (
      entry !== null &&
      typeof entry === "object" &&
      !Array.isArray(entry) &&
      !(entry instanceof Date)
    ) {
      pendingId = receiptId(entry["pendingHandshakeRequestId"]);
      if (pendingId !== null) {
        break;
      }
    }
  }
  if (pendingId === null) {
    return false;
  }
  const receipts = receipt["websocketServerReceipts"];
  if (!Array.isArray(receipts)) {
    return false;
  }
  return receipts.some(
    (item) =>
      item !== null &&
      typeof item === "object" &&
      !Array.isArray(item) &&
      !(item instanceof Date) &&
      "serverReceiptRequestId" in item &&
      "serverReceipt" in item &&
      "serverReceiptOutcome" in item &&
      item.serverReceiptRequestId === pendingId &&
      item.serverReceipt === "found" &&
      item.serverReceiptOutcome === "websocket-retry-upgraded",
  );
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
    const requestId = receiptId(receipt["edgeReceiptRequestId"]);
    const ingressRequestId = receiptId(receipt["edgeIngressRequestId"]);
    const elapsedMs = receiptNumber(receipt["elapsedMs"]);
    const receivedBytes = receiptNumber(receipt["bytesRead"]);
    const contentLength = receiptNumber(receipt["contentLength"]);
    if (
      requestId !== null &&
      elapsedMs !== null &&
      receivedBytes !== null &&
      contentLength !== null &&
      Number.isSafeInteger(receivedBytes) &&
      Number.isSafeInteger(contentLength) &&
      receivedBytes < contentLength
    ) {
      await recordRequestReceipt(
        requestId,
        {
          outcome: "edge-upload-cut",
          receivedBytes,
          contentLength,
          elapsedMs,
          at: Date.now(),
          ...(ingressRequestId !== null && { ingressRequestId }),
        },
        store,
        "edge-upload",
      );
      return;
    }
  }
}
