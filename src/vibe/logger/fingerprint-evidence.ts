import { createHash } from "node:crypto";

import type { ErrorLogLevel, LoggerMetadata } from "./types";

const BROWSER_TRANSPORT =
  /^\[client\] Endpoint transport failed: [\w./[\]-]+\/(?:GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)$/;
const DOM_GUARD_PREFIX = "[client] [dom-guard] ";
const CHAT_ERROR_BUBBLE = "[client] Chat: Error message bubble shown to user";
const WS_DROPS = new Set([
  "[client] [WS Client] Connection lost",
  "[client] [WS Client] Reconnected after disconnect",
  "[client] [WS Client] Reconnected after server restart",
]);
const CHUNK_REPORTS = new Set([
  "[client] [chunk] Load failed while a reload is pending",
  "[client] [chunk] Load failed during the reload guard window",
  "[client] [chunk] Load still failing after an automatic reload",
  "[client] [chunk] Load failed, reloading once",
  "[client] [chunk] Load failed and no reload guard is available",
  "[client] [chunk] Page started after reload",
  "[client] [chunk] Page started on a later navigation",
]);
const EVENT_LOOP_REPORTS = new Set([
  "[EventLoop] Elevated lag",
  "[EventLoop] Elevated lag while the host stole CPU",
  "[EventLoop] High lag - requests may be timing out",
  "[EventLoop] High lag - requests may be timing out while the host stole CPU",
]);

function isEvidenceRecord(
  value: LoggerMetadata,
): value is { [key: string]: LoggerMetadata } {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    !(value instanceof Error) &&
    !(value instanceof Date)
  );
}

type EvidenceValue = string | number | boolean | null;

// Structured fields here describe different failure modes. The stored sample
// still carries IDs, URLs, stacks, timing, retry outcomes, and measurements.
function getEvidence(
  message: string,
  metadata: readonly LoggerMetadata[],
): EvidenceValue[] | undefined {
  const fields = new Map(
    metadata.filter(isEvidenceRecord).flatMap((entry) => Object.entries(entry)),
  );
  const field = (key: string): EvidenceValue => {
    const value = fields.get(key);
    return typeof value === "string" ||
      typeof value === "number" ||
      typeof value === "boolean"
      ? value
      : null;
  };

  if (BROWSER_TRANSPORT.test(message)) {
    const kind = field("networkFailureKind");
    if (field("responseReceived") !== false || typeof kind !== "string") {
      return undefined;
    }
    return [
      kind,
      field("failurePhase"),
      field("preRequestFailure"),
      field("keepalive"),
      field("isPublicUser"),
      typeof field("retryOfRequestId") === "string",
    ];
  }

  if (WS_DROPS.has(message)) {
    const cause = field("dropCause");
    const code = field("code");
    if (typeof cause !== "string" || typeof code !== "number") {
      return undefined;
    }
    return [
      cause,
      code,
      field("reason") || null,
      field("socketErrorPhase"),
      field("lastFailedHandshakeCode"),
      field("recovered"),
    ];
  }

  if (CHUNK_REPORTS.has(message)) {
    const kind = field("chunkFailKind");
    if (kind !== "error" && kind !== "timeout" && kind !== "missing") {
      return undefined;
    }
    const before = field("buildIdBefore");
    const after = field("buildIdAfter");
    return [
      kind,
      field("source"),
      field("online"),
      field("resourceFailureKind"),
      field("responseStatus"),
      field("responseSource"),
      field("firstFailKind"),
      field("firstResponseStatus"),
      field("recoveredByReload"),
      field("retriedAssetStatus"),
      field("retriedAssetFailureKind"),
      field("timeoutBeforeLoaderLimit"),
      typeof before === "string" && typeof after === "string"
        ? before !== after
        : null,
    ];
  }

  if (EVENT_LOOP_REPORTS.has(message)) {
    const cause = field("schedulerEvidence");
    return typeof cause === "string"
      ? [cause, field("profileEvidence")]
      : undefined;
  }

  if (message.startsWith(DOM_GUARD_PREFIX)) {
    const operation = field("operation");
    const resolution = field("resolution");
    if (typeof operation !== "string" || typeof resolution !== "string") {
      return undefined;
    }
    return [
      field("summary") === true,
      operation,
      resolution,
      field("translatedClass") === true,
      field("extensionMarkers"),
    ];
  }

  if (message === CHAT_ERROR_BUBBLE) {
    if (field("component") !== "ErrorMessageBubble") {
      return undefined;
    }
    return [
      field("errorType"),
      field("streamErrorKey"),
      field("structuredErrorKey"),
      field("presentedErrorCode"),
      field("localOnly") === true,
      field("followsPartialAnswer") === true,
    ];
  }

  return undefined;
}

/**
 * Fingerprint for high-volume reports with an explicit failure classification.
 * Legacy reports missing that classification keep the general fingerprint.
 */
export function fingerprintFromEvidence(
  level: ErrorLogLevel,
  errorType: string | null,
  message: string,
  metadata: readonly LoggerMetadata[],
): string | undefined {
  if (
    !BROWSER_TRANSPORT.test(message) &&
    !WS_DROPS.has(message) &&
    !CHUNK_REPORTS.has(message) &&
    !EVENT_LOOP_REPORTS.has(message) &&
    !message.startsWith(DOM_GUARD_PREFIX) &&
    message !== CHAT_ERROR_BUBBLE
  ) {
    return undefined;
  }
  const evidence = getEvidence(message, metadata);
  if (!evidence) {
    return undefined;
  }
  return createHash("sha256")
    .update(JSON.stringify(["evidence", level, errorType, message, evidence]))
    .digest("base64url")
    .slice(0, 16);
}
