/**
 * What one browser failure or host diagnostic batch looked like.
 *
 * An error row stores only its newest sample, and the browser groups mix
 * endpoints, browsers and causes under one fingerprint. With one sample a
 * group of 351 lost POSTs could only be judged by its last one, so causes were
 * claimed for occurrences nobody had seen (2026-12-26 patch audit: 63 groups
 * reopened). These signals go to the row's `recent_evidence` ring (db-persist
 * takeOccurrenceEvidence), which keeps the last 20 occurrences.
 */

import { readEdgeRequestId } from "../../../realtime/core/proxy-timing";
import type { LoggerMetadata } from "../../types";

const CORRELATION_KEYS = [
  "documentEdgeRequestId",
  "requestId",
  "edgeRequestId",
  "responseRequestId",
  "retryRequestId",
  "retryEdgeRequestId",
  "pendingHandshakeRequestId",
  "lastFailedHandshakeRequestId",
] as const;

const REQUEST_RECEIPT_KEYS = [
  "serverReceipt",
  "serverReceiptOutcome",
  "serverReceiptReceivedBytes",
  "serverReceiptContentLength",
  "handlerReceiptStage",
  "handlerReceiptStatus",
  "handlerReceiptElapsedMs",
  "handlerReceiptClientDisconnected",
  "handlerReceiptCancelled",
  "pendingHandshakeReceiptOutcome",
  "failedHandshakeReceiptOutcome",
] as const;

const HOST_DIAGNOSTIC_KEYS = [
  "minioCause",
  "redisCause",
  "postgresApplication",
  "postgresDiagnostic",
  "postgresColumnContext",
] as const;

const REDIS_BUFFER_COUNTERS = [
  "redisOutputBufferBytes",
  "redisSubscriptions",
  "redisPatternSubscriptions",
  "redisShardSubscriptions",
] as const;

/** Copied as they are. Ids are ours (request, build), never a person's. */
const EVIDENCE_KEYS = [
  // One report: a repeated id without a count is the same POST arriving again
  "reportId",
  "occurrences",
  // The page
  "route",
  "documentNavigationType",
  "documentNavigationOffsetMs",
  "transportPagehideAfterFailureMs",
  "transportPagehidePersisted",
  "visibility",
  "online",
  "pageBuildId",
  // A lost or refused request
  "endpoint",
  "edgeTimingNode",
  "status",
  "errorKey",
  "errorName",
  "failurePhase",
  "recordDeadlineState",
  "durationMs",
  "requestTrigger",
  "networkFailureKind",
  "preRequestFailure",
  "visibilityAtStart",
  "visibilityAtFailure",
  "requestBodySize",
  "keepalive",
  "resendPolicy",
  "unsentProof",
  "retryOutcome",
  "lostWriteSettledBy",
  "lostReadSettledBy",
  "lifecycle",
  // A realtime outage
  "dropCause",
  "transportMode",
  "offlineMs",
  "attempts",
  "connectedForMs",
  "lastFailedHandshakeCode",
  "failedHandshakesDuringDrop",
  "pendingHandshakeMs",
  "lifecycleReason",
  // A stop whose end never reached the page
  "finishEvent",
  "deliveryCheckOutcome",
  "deliveryCheckMs",
  "deliveryCheckEvents",
  "serverStreamingStateAtTimeout",
  "stoppedRun",
  "stoppedRunFinalState",
  "stoppedRunSuperseded",
  "stoppedRunPublishScheduled",
  "stoppedRunRelayed",
  "stoppedRunAt",
  "latestThreadFinishAt",
  "latestThreadFinishSequence",
  "latestThreadFinishAccepted",
  "latestThreadFinishQueued",
  "latestThreadFinishDropped",
  "stoppedThreadChannelCursor",
  // A replacement socket that never confirmed its subscriptions
  "newSocketLastFrameAgeMs",
  "newSocketHeartbeatAgeMs",
  "deviceWokeAfterReopenMs",
  "edgeAnsweredHttpAfterReopenMs",
  "lastEdgeAnswerAfterReopenMs",
  "httpFailedAfterReopenMs",
  "httpFailedAfterReopenRequestId",
  // A file or script that did not load
  "pagehideAfterFailureMs",
  "pagehidePersisted",
  "resource",
  "chunkUrl",
  "responseSource",
  "responseStatus",
  "deliveryType",
  "transferSize",
  "encodedBodySize",
  "attachmentLookupDenial",
  // A player that did not load
  "mediaErrorCode",
  "mediaErrorMessage",
  "decodedBodySize",
  // A page changed by a translator or an extension
  "operation",
  "resolution",
  "domGuardStructure",
  "extensionMarkers",
  // What the failing browser measured (browser-failure-evidence.ts)
  "browserFailureFacts",
  "releaseFile",
  // The row's own browser
  "userAgent",
] as const;

/** Browser and version, without the device build and app tail of the string. */
function browserName(userAgent: string): string {
  const system = /\(([^;)]+(?:;[^;)]+)?)/.exec(userAgent)?.[1] ?? "";
  const engine = [
    ...userAgent.matchAll(
      /\b(?!Mozilla|AppleWebKit|Gecko|Version|Mobile|Safari)([A-Za-z]{2,20})\/v?(\d+)/g,
    ),
  ]
    .slice(0, 4)
    .map((match) => `${match[1]}/${match[2]}`);
  const safari = /Version\/(\d+(?:\.\d+)?).*Safari/.exec(userAgent)?.[1];
  return [system, ...engine, ...(safari ? [`Safari/${safari}`] : [])]
    .filter(Boolean)
    .join(" ");
}

function metadataField(value: LoggerMetadata, key: string): LoggerMetadata {
  if (
    value === null ||
    typeof value !== "object" ||
    Array.isArray(value) ||
    value instanceof Date ||
    value instanceof Error ||
    !Object.hasOwn(value, key)
  ) {
    return undefined;
  }
  return Object.entries<LoggerMetadata>(value).find(
    ([name]) => name === key,
  )?.[1];
}

function correlationId(value: LoggerMetadata): string | null {
  return typeof value === "string" ? readEdgeRequestId(value) : null;
}

/** The signals of this occurrence, or null when the report carries none. */
export function clientOccurrenceEvidence(
  metadata: readonly LoggerMetadata[],
  requestReceipt?: Readonly<Record<string, LoggerMetadata>> | null,
  reportRequestId?: string | null,
): Record<string, string | number | boolean> | null {
  const evidence: Record<string, string | number | boolean> = {};
  for (const key of EVIDENCE_KEYS) {
    for (const record of metadata) {
      const value = metadataField(record, key);
      if (
        (typeof value === "string" && value !== "") ||
        typeof value === "number" ||
        typeof value === "boolean"
      ) {
        evidence[key] =
          key === "userAgent" ? browserName(String(value)) : value;
        break;
      }
    }
  }
  // Receipt fields describe the server's observation and must come from its lookup.
  for (const key of REQUEST_RECEIPT_KEYS) {
    const value = requestReceipt?.[key];
    if (
      typeof value === "string" ||
      typeof value === "number" ||
      typeof value === "boolean"
    ) {
      evidence[key] = value;
    }
  }
  const serverIngressId = correlationId(
    requestReceipt?.["serverReceiptIngressRequestId"],
  );
  if (serverIngressId) {
    evidence["serverReceiptIngressRequestId"] = serverIngressId;
  }
  for (const key of CORRELATION_KEYS) {
    for (const record of metadata) {
      const id = correlationId(metadataField(record, key));
      if (id) {
        evidence[key] = id;
        break;
      }
    }
  }
  for (const record of metadata) {
    const hostReceipt = metadataField(record, "hostRuntimeReceipt");
    // Keep diagnostic labels with the host's batch before the next batch
    // replaces the row metadata. Leave raw fields and nested samples there.
    let hasHostDiagnostic = false;
    for (const key of HOST_DIAGNOSTIC_KEYS) {
      const label = metadataField(hostReceipt, key);
      if (typeof label === "string" && /^[a-z][a-z0-9-]{0,39}$/.test(label)) {
        evidence[key] = label;
        hasHostDiagnostic = true;
      }
    }
    const sqlstate = metadataField(hostReceipt, "postgresSqlstate");
    if (typeof sqlstate === "string" && /^[0-9A-Z]{5}$/.test(sqlstate)) {
      evidence["postgresSqlstate"] = sqlstate;
      hasHostDiagnostic = true;
    }
    if (evidence["redisCause"] === "client-output-buffer-limit") {
      const connectionId = correlationId(
        metadataField(hostReceipt, "redisRealtimeConnectionId"),
      );
      if (connectionId) {
        evidence["redisRealtimeConnectionId"] = connectionId;
      }
      for (const key of REDIS_BUFFER_COUNTERS) {
        const count = metadataField(hostReceipt, key);
        if (
          typeof count === "number" &&
          Number.isSafeInteger(count) &&
          count >= 0
        ) {
          evidence[key] = count;
        }
      }
    }
    if (hasHostDiagnostic) {
      const node = metadataField(record, "reportedBy");
      if (node === "s1" || node === "s2") {
        evidence["reportedBy"] = node;
      }
      for (const key of ["firstSeen", "lastSeen"]) {
        const time = metadataField(record, key);
        if (
          typeof time === "string" &&
          /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?Z$/.test(time)
        ) {
          evidence[key] = time;
        }
      }
      const count = metadataField(record, "occurrences");
      if (
        typeof count === "number" &&
        Number.isSafeInteger(count) &&
        count > 0
      ) {
        evidence["occurrences"] = count;
      }
      break;
    }
  }
  for (const record of metadata) {
    const handshake = metadataField(record, "handshakeContext");
    const afterClose = metadataField(record, "httpAfterClose");
    const documentId = correlationId(
      metadataField(handshake, "documentEdgeRequestId"),
    );
    const httpFailureId = correlationId(
      metadataField(afterClose, "lastFailureRequestId"),
    );
    if (documentId) {
      evidence["documentEdgeRequestId"] ??= documentId;
    }
    if (httpFailureId) {
      evidence["lastHttpFailureRequestId"] ??= httpFailureId;
    }
  }
  const pendingId = evidence["pendingHandshakeRequestId"];
  const receipts = requestReceipt?.["websocketServerReceipts"];
  if (pendingId && Array.isArray(receipts)) {
    const receipt = receipts.find(
      (sample: LoggerMetadata) =>
        metadataField(sample, "serverReceiptRequestId") === pendingId,
    );
    const ingressId = correlationId(
      metadataField(receipt, "serverReceiptIngressRequestId"),
    );
    if (ingressId) {
      evidence["pendingHandshakeIngressRequestId"] = ingressId;
    }
  }
  if (Object.keys(evidence).length === 0) {
    return null;
  }
  // The report's own request: two entries with one id are one POST delivered
  // twice, two ids are two POSTs of the page.
  const reportId = correlationId(reportRequestId);
  if (reportId) {
    evidence["reportRequestId"] = reportId;
  }
  return evidence;
}
