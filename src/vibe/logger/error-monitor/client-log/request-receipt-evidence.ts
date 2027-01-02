/**
 * Stamps a browser transport failure with what the app nodes saw of that
 * request (see realtime/server/request-receipts.ts): did the upload die
 * mid-body (and at which byte), or did the browser leave before the response.
 * "none-recorded" means there is no receipt in the stores queried.
 */

import "server-only";

import { z } from "zod";

import { DefaultFolderId } from "../../../core/execution-context";
import { parseJsonData, type WidgetData } from "../../../core/utils/json";
import { readEdgeRequestId } from "../../../realtime/core/proxy-timing";
import {
  readRequestReceipt,
  readStoppedRun,
  readThreadFinishDelivery,
  readWebsocketProgress,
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
  opaqueRedirect: boolean;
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
        opaqueRedirect: entry["responseType"] === "opaqueredirect",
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
    opaqueRedirect: false,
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
      // Splits a late answer into server time and line time, which the
      // receipt can no longer do once it expires.
      handlerReceiptElapsedMs: handler.elapsedMs,
      handlerReceiptAt: handler.at,
      handlerReceiptClientDisconnected:
        handler.handlerClientDisconnected ?? null,
      ...(handler.handlerCancelled !== undefined && {
        handlerReceiptCancelled: handler.handlerCancelled,
      }),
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
  const {
    original,
    prior,
    retry,
    edge,
    retryEdge,
    opaqueRedirect,
    tracksHandlerReceipt,
  } = requestAttempts(metadata);
  if (original === null) {
    return null;
  }
  const parent = prior !== original && prior !== retry ? prior : null;
  const [originalReceipt, priorReceipt, retryReceipt, redirect] =
    await Promise.all([
      httpAttemptReceipt(original, edge, tracksHandlerReceipt, store),
      parent
        ? httpAttemptReceipt(parent, null, tracksHandlerReceipt, store)
        : null,
      retry
        ? httpAttemptReceipt(retry, retryEdge, tracksHandlerReceipt, store)
        : null,
      opaqueRedirect
        ? readRequestReceipt(original, store, "upstream-api-redirect")
        : null,
    ]);
  return {
    ...originalReceipt,
    ...(opaqueRedirect && {
      upstreamRedirect: redirect
        ? {
            status: redirect.responseStatus ?? null,
            target: redirect.redirectTarget ?? null,
            ingressRequestId: redirect.ingressRequestId ?? null,
          }
        : "none-recorded",
    }),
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
    const channel = readStoppedChannel(entry["channelDelivery"]);
    const [run, finish] = await Promise.all([
      readStoppedRun(entry["threadId"], store),
      channel
        ? readThreadFinishDelivery(
            entry["threadId"],
            channel.rootFolderId,
            store,
          )
        : null,
    ]);
    const runEvidence = run
      ? {
          stoppedRun: run.by,
          stoppedRunFinalState: run.finalState,
          stoppedRunSuperseded: run.superseded,
          stoppedRunPublishScheduled: run.messagesPublishScheduled,
          stoppedRunRelayed: run.messagesRelayed,
          stoppedRunAt: new Date(run.at).toISOString(),
        }
      : { stoppedRun: "none-recorded" };
    if (!finish || !channel) {
      return runEvidence;
    }
    return {
      ...runEvidence,
      // The latest matching hub observation may be from another turn. Keep
      // its time alongside the run's stop time so the two can be compared.
      latestThreadFinishAt: new Date(finish.at).toISOString(),
      latestThreadFinishSequence: finish.sequence,
      latestThreadFinishAccepted: finish.accepted,
      latestThreadFinishQueued: finish.queued,
      latestThreadFinishDropped: finish.dropped,
      stoppedThreadChannelCursor: channel.channelCursor,
    };
  }
  return null;
}

const stoppedChannelSchema = z.object({
  rootFolderId: z.enum(DefaultFolderId),
  channelCursor: z.number().nullable(),
});

function readStoppedChannel(
  value: WidgetData,
): z.infer<typeof stoppedChannelSchema> | undefined {
  try {
    const decoded = typeof value === "string" ? parseJsonData(value) : value;
    return stoppedChannelSchema.safeParse(decoded).data;
  } catch {
    return undefined;
  }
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
    const races = entry["raceFailures"];
    const retryIds = [retries, races].flatMap((attempts) =>
      Array.isArray(attempts) ? attempts.slice(-6).map(handshakeRequestId) : [],
    );
    const ids = [
      ...new Set(
        [
          entry["requestId"],
          entry["upgradeRequestId"],
          entry["reconnectRequestId"],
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
    const postIds = streamFramePostIds(entry["streamSend"]);
    // A plain request that failed beside the new connection: its receipt tells
    // whether anything of this page still reached us.
    const failedHttp = receiptId(entry["httpFailedAfterReopenRequestId"]);
    if (ids.length > 0 || postIds.length > 0) {
      const [receipts, framePosts, failedHttpReceipt] = await Promise.all([
        Promise.all(
          ids.map(async (id): Promise<Record<string, LoggerMetadata>> => {
            const [receipt, progress] = await Promise.all([
              attemptReceipt(id, store, "websocket"),
              readWebsocketProgress(id, store),
            ]);
            return {
              ...receipt,
              serverReceiptRequestId: id,
              ...(progress && { serverSocketProgress: progress }),
            };
          }),
        ),
        Promise.all(
          postIds.map(async (id) => {
            const receipt = await readRequestReceipt(id, store);
            return {
              requestId: id,
              outcome: receipt?.outcome ?? "none-recorded",
              status: receipt?.responseStatus ?? null,
              elapsedMs: receipt?.elapsedMs ?? null,
              ...(typeof receipt?.bodyReadMs === "number" && {
                bodyReadMs: receipt.bodyReadMs,
              }),
              ingressRequestId: receipt?.ingressRequestId ?? null,
            };
          }),
        ),
        failedHttp === null ? null : attemptReceipt(failedHttp, store),
      ]);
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
        ...(failedHttpReceipt && {
          httpFailedAfterReopenReceipt: {
            ...failedHttpReceipt,
            serverReceiptRequestId: failedHttp,
          },
        }),
        ...(framePosts.length > 0 && {
          eventStreamFramePostReceipts: framePosts,
        }),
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

export function streamFramePostIds(value: LoggerMetadata): string[] {
  let evidence = value;
  if (typeof evidence === "string") {
    // Older tabs serialized this small transport record as a string.
    if (evidence.length > 2048) {
      return [];
    }
    try {
      evidence = parseJsonData(evidence);
    } catch {
      return [];
    }
  }
  if (
    !evidence ||
    typeof evidence !== "object" ||
    Array.isArray(evidence) ||
    evidence instanceof Date
  ) {
    return [];
  }
  const startup =
    "startupPostRequestIds" in evidence ? evidence.startupPostRequestIds : null;
  const retry =
    "latestRetryPostRequestId" in evidence &&
    typeof evidence.latestRetryPostRequestId === "string"
      ? evidence.latestRetryPostRequestId
      : null;
  const attempts = [
    ...(Array.isArray(startup) ? startup.slice(-2) : []),
    retry,
  ];
  return [...new Set(attempts.map(receiptId).filter((id) => id !== null))];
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
