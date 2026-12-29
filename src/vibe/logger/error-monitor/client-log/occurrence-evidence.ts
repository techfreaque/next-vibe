/**
 * What one browser failure looked like, in a few flat signals.
 *
 * An error row stores only its newest sample, and the browser groups mix
 * endpoints, browsers and causes under one fingerprint. With one sample a
 * group of 351 lost POSTs could only be judged by its last one, so causes were
 * claimed for occurrences nobody had seen (2026-12-26 patch audit: 63 groups
 * reopened). These signals go to the row's `recent_evidence` ring (db-persist
 * takeOccurrenceEvidence), which keeps the last 20 occurrences.
 */

import type { LoggerMetadata } from "../../types";

/** Copied as they are. Ids are ours (request, build), never a person's. */
const EVIDENCE_KEYS = [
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
  "requestId",
  "edgeRequestId",
  "edgeTimingNode",
  "status",
  "errorKey",
  "errorName",
  "failurePhase",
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
  "serverReceipt",
  "handlerReceiptStage",
  "handlerReceiptStatus",
  "handlerReceiptClientDisconnected",
  // A realtime outage
  "dropCause",
  "transportMode",
  "offlineMs",
  "attempts",
  "connectedForMs",
  "lastFailedHandshakeCode",
  "failedHandshakesDuringDrop",
  "pendingHandshakeMs",
  "pendingHandshakeReceiptOutcome",
  "failedHandshakeReceiptOutcome",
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
  "httpFailedAfterReopenMs",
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

/** The signals of this occurrence, or null when the report carries none. */
export function clientOccurrenceEvidence(
  metadata: readonly LoggerMetadata[],
): Record<string, string | number | boolean> | null {
  const evidence: Record<string, string | number | boolean> = {};
  for (const key of EVIDENCE_KEYS) {
    for (const record of metadata) {
      if (
        record === null ||
        typeof record !== "object" ||
        Array.isArray(record) ||
        record instanceof Date ||
        record instanceof Error ||
        !Object.hasOwn(record, key)
      ) {
        continue;
      }
      const value = Object.entries(record).find(([name]) => name === key)?.[1];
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
  return Object.keys(evidence).length > 0 ? evidence : null;
}
