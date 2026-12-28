/**
 * A WebSocket outage report the browser files at the outage deadline looks the
 * same whether the visitor's network failed or our edge did. This intake check
 * reclassifies it as the visitor's network only with proof from both sides,
 * and keeps it the error otherwise (prod uFAUD0NKlji0i3rS 12-19 14:35: a 2g
 * phone, upgrades timed out with no edge receipt, its vote POST failed with
 * no answer).
 *
 * Client proof (all of it):
 * - an HTTP request in flight across the close ended with no response
 *   (`httpAcrossClose`), or one started after the close did
 *   (`httpAfterClose`, prod uFAUD0NKlji0i3rS 12-19 17:54: the event-stream
 *   fallback of a phone resumed from freeze), and no request got an answer
 *   from our edge since the close;
 * - when the browser reports its link, the link is weak (rtt, downlink or
 *   effective type).
 * Server proof: every edge node the page used served other visitors in every
 * minute of the outage window (edge-served.ts), and none of the attempts the
 * report names reached us (request-receipts.ts). Unknown node, missing counts
 * (HA_NODE unset, no Redis), a gap minute or an attempt that arrived: no proof,
 * the row stays the error. The length of the outage does not matter as long as
 * that evidence is kept; the report itself is the page's first contact after it.
 *
 * Either way the row carries the check (`visitorNetworkCheck`), and a
 * reclassified outage stays a visible row of its own.
 */

import "server-only";

import { parseJsonData } from "../../../core/utils/json";
import {
  type EdgeServedStore,
  readEdgeServedWindow,
} from "../../../realtime/server/edge-served";
import {
  readRequestReceipt,
  type RequestReceiptStore,
} from "../../../realtime/server/request-receipts";
import type { LoggerMetadata } from "../../types";
import type { ClientLogRequestOutput } from "./definition";

export const WS_OUTAGE_DEADLINE_MESSAGE =
  "[WS Client] Connection did not recover by the outage deadline";
export const WS_FAST_RECONNECT_EXHAUSTED_MESSAGE =
  "[WS Client] Fast reconnect attempts exhausted";
export const WS_VISITOR_NETWORK_CHECK_MESSAGES: ReadonlySet<string> = new Set([
  WS_OUTAGE_DEADLINE_MESSAGE,
  WS_FAST_RECONNECT_EXHAUSTED_MESSAGE,
]);
/** The reclassified row. Kept to zero like every warning. */
export const VISITOR_NETWORK_OUTAGE_MESSAGE =
  "[WS Client] Outage on the visitor's network while our edge served others";

/** Rtt at or above this is a weak link. */
const WEAK_RTT_MS = 1_000;
/** Downlink at or below this is a weak link. */
const WEAK_DOWNLINK_MBPS = 0.5;
const WEAK_EFFECTIVE_TYPES = new Set(["slow-2g", "2g", "3g"]);

type MetaRecord = { [key: string]: LoggerMetadata };

function isRecord(value: LoggerMetadata | undefined): value is MetaRecord {
  return (
    value !== null &&
    value !== undefined &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    !(value instanceof Date) &&
    !(value instanceof Error) &&
    !("errorType" in value && "message" in value && "success" in value)
  );
}

function asRecord(value: LoggerMetadata | undefined): MetaRecord | null {
  if (isRecord(value)) {
    return value;
  }
  // Older browser builds stringified httpAcrossClose / httpAfterClose before
  // they joined STRUCTURED_TRANSPORT_EVIDENCE in logger/client.ts.
  if (typeof value === "string" && value.startsWith("{")) {
    try {
      const parsed = parseJsonData(value);
      return isRecord(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }
  return null;
}

function num(value: LoggerMetadata | undefined): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function str(value: LoggerMetadata | undefined): string | null {
  return typeof value === "string" ? value : null;
}

export type VisitorNetworkCheck =
  | { verdict: "visitor-network"; evidence: MetaRecord }
  | { verdict: "kept-error"; evidence: MetaRecord };

function kept(reason: string, extra: MetaRecord = {}): VisitorNetworkCheck {
  return { verdict: "kept-error", evidence: { reason, ...extra } };
}

/**
 * The proof that our edge served others must cover the time the page was
 * trying to reach it. A tab that was hidden when the socket closed makes no
 * attempt until it wakes (the retries wait for the tab), so a deploy swap
 * minute during the hidden stretch says nothing about the failed attempts
 * (prod iIHsrs2ZhZxkFPH7 12-27: closed 20:24:50 at the S2 swap, hidden until
 * 20:31:13, six timed-out handshakes with S2 serving 100+ requests a minute).
 * A request that was in flight across the close is an attempt at the close
 * itself, so that window still starts there.
 */
function attemptWindowStart(
  drop: MetaRecord,
  closedAt: number,
  reportedAt: number,
): number {
  if (drop["hiddenAtClose"] !== true || asRecord(drop["httpAcrossClose"])) {
    return closedAt;
  }
  const retries = drop["retryHandshakes"];
  const starts = [
    num(asRecord(drop["firstFailedRetry"])?.["startedAtMs"]),
    ...(Array.isArray(retries)
      ? retries.map((retry) => num(asRecord(retry)?.["startedAtMs"]))
      : []),
  ].filter(
    (start): start is number =>
      start !== null && start >= closedAt && start <= reportedAt,
  );
  return starts.length === 0 ? closedAt : Math.min(...starts);
}

/** The page's attempts since the close, as far as the report names them. */
function attemptIds(drop: MetaRecord): string[] {
  const retries = drop["retryHandshakes"];
  return [
    ...new Set(
      [
        str(asRecord(drop["httpAcrossClose"])?.["requestId"]),
        str(asRecord(drop["httpAfterClose"])?.["lastFailureRequestId"]),
        str(drop["lastFailedHandshakeRequestId"]),
        str(asRecord(drop["firstFailedRetry"])?.["requestId"]),
        ...(Array.isArray(retries)
          ? retries.map((retry) => str(asRecord(retry)?.["requestId"]))
          : []),
      ].filter((id): id is string => id !== null),
    ),
  ];
}

/** An attempt that did reach us: the visitor's line was not down. */
async function arrivedAttempt(
  ids: readonly string[],
  receipts?: RequestReceiptStore,
): Promise<{ requestId: string; outcome: string } | null> {
  const found = await Promise.all(
    ids.map(async (requestId) => {
      const receipt =
        (await readRequestReceipt(requestId, receipts, "websocket")) ??
        (await readRequestReceipt(requestId, receipts));
      return receipt ? { requestId, outcome: receipt.outcome } : null;
    }),
  );
  return found.find((attempt) => attempt !== null) ?? null;
}

/** Runs both proofs for one deadline report. Never throws. */
export async function checkVisitorNetworkOutage(
  metadata: ClientLogRequestOutput["metadata"],
  store?: EdgeServedStore,
  receipts?: RequestReceiptStore,
): Promise<VisitorNetworkCheck> {
  const drop = (metadata ?? [])
    .map((entry) => asRecord(entry))
    .find((entry) => entry !== null && num(entry["closedAtMs"]) !== null);
  if (!drop) {
    return kept("no-drop-evidence");
  }
  const closedAt = num(drop["closedAtMs"]);
  const reportedAt = num(drop["reportedAtMs"]);
  if (closedAt === null || reportedAt === null) {
    return kept("no-window");
  }

  const http = asRecord(drop["httpAcrossClose"]);
  const failedAcrossClose =
    http !== null &&
    http["responded"] === false &&
    num(http["settledAfterCloseMs"]) !== null &&
    http["edgeAnsweredSinceClose"] === false;
  const after = asRecord(drop["httpAfterClose"]);
  const failedAfterClose =
    after !== null &&
    str(after["lastFailureRequestId"]) !== null &&
    after["edgeAnsweredSinceClose"] === false;
  if (!failedAcrossClose && !failedAfterClose) {
    return kept("no-http-failure-across-close");
  }

  const handshake = asRecord(drop["handshakeContext"]);
  const lastFailed = asRecord(drop["lastFailedHandshakeContext"]);
  // A mobile wake can still carry the pre-sleep 4g link in handshakeContext
  // while the retries during the outage observe the degraded link in
  // lastFailedHandshakeContext (prod NhUReZgdh_PnN18B 12-20 04:09Z: 4g/200ms
  // -> 3g/1000ms). Check both snapshots.
  const readLink = (
    ctx: MetaRecord | null,
  ): {
    rtt: number | null;
    downlink: number | null;
    effectiveType: string | null;
    reported: boolean;
    weak: boolean;
  } => {
    const rtt = num(ctx?.["connectionRttMs"]);
    const downlink = num(ctx?.["connectionDownlinkMbps"]);
    const effectiveType = str(ctx?.["connectionEffectiveType"]);
    const reported =
      rtt !== null || downlink !== null || effectiveType !== null;
    const weak =
      (rtt !== null && rtt >= WEAK_RTT_MS) ||
      (downlink !== null && downlink <= WEAK_DOWNLINK_MBPS) ||
      (effectiveType !== null && WEAK_EFFECTIVE_TYPES.has(effectiveType));
    return { rtt, downlink, effectiveType, reported, weak };
  };
  const startLink = readLink(handshake);
  const lastLink = readLink(lastFailed);
  const linkReported = startLink.reported || lastLink.reported;
  const weakLink = startLink.weak || lastLink.weak;
  const chosenLink = lastLink.weak
    ? lastLink
    : startLink.weak
      ? startLink
      : lastLink.reported
        ? lastLink
        : startLink;
  const network = {
    rtt: chosenLink.rtt,
    downlink: chosenLink.downlink,
    effectiveType: chosenLink.effectiveType,
  };
  if (linkReported && !weakLink) {
    return kept("link-not-weak", { network });
  }

  const transport = asRecord(drop["browserTransportDetail"]);
  const nodes = [
    ...new Set(
      [
        str(handshake?.["documentEdgeTimingNode"]),
        str(lastFailed?.["documentEdgeTimingNode"]),
        str(asRecord(transport?.["edgeResponse"])?.["node"]),
        str(asRecord(transport?.["precedingEdgeResponse"])?.["node"]),
      ].filter((node): node is string => node !== null),
    ),
  ];
  if (nodes.length === 0) {
    return kept("edge-node-unknown", { network });
  }
  const windowStart = attemptWindowStart(drop, closedAt, reportedAt);
  const served: MetaRecord = {};
  for (const node of nodes) {
    const servedWindow = await readEdgeServedWindow(
      node,
      windowStart,
      reportedAt,
      store,
    );
    if (servedWindow === null) {
      return kept("edge-served-unavailable", { network, node });
    }
    served[servedWindow.node] = servedWindow.minutes;
    if (Object.values(servedWindow.minutes).some((count) => count <= 0)) {
      return kept("edge-gap-minute", { network, edgeServed: served });
    }
  }
  const ids = attemptIds(drop);
  const arrived = await arrivedAttempt(ids, receipts);
  if (arrived) {
    return kept("attempt-reached-server", { network, arrived });
  }
  return {
    verdict: "visitor-network",
    evidence: { network, edgeServed: served, attemptsNotReceived: ids.length },
  };
}
