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
 * minute of the outage window (edge-served.ts). Unknown node, missing counts
 * (HA_NODE unset, no Redis) or a gap minute: no proof, the row stays the error.
 *
 * Either way the row carries the check (`visitorNetworkCheck`), and a
 * reclassified outage stays a visible row of its own.
 */

import "server-only";

import {
  type EdgeServedStore,
  readEdgeServedWindow,
} from "../../../realtime/server/edge-served";
import type { LoggerMetadata } from "../../types";
import type { ClientLogRequestOutput } from "./definition";

export const WS_OUTAGE_DEADLINE_MESSAGE =
  "[WS Client] Connection did not recover by the outage deadline";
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
  return isRecord(value) ? value : null;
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

/** Runs both proofs for one deadline report. Never throws. */
export async function checkVisitorNetworkOutage(
  metadata: ClientLogRequestOutput["metadata"],
  store?: EdgeServedStore,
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
  const rtt = num(handshake?.["connectionRttMs"]);
  const downlink = num(handshake?.["connectionDownlinkMbps"]);
  const effectiveType = str(handshake?.["connectionEffectiveType"]);
  const linkReported =
    rtt !== null || downlink !== null || effectiveType !== null;
  const weakLink =
    (rtt !== null && rtt >= WEAK_RTT_MS) ||
    (downlink !== null && downlink <= WEAK_DOWNLINK_MBPS) ||
    (effectiveType !== null && WEAK_EFFECTIVE_TYPES.has(effectiveType));
  const network = { rtt, downlink, effectiveType };
  if (linkReported && !weakLink) {
    return kept("link-not-weak", { network });
  }

  const transport = asRecord(drop["browserTransportDetail"]);
  const nodes = [
    ...new Set(
      [
        str(handshake?.["documentEdgeTimingNode"]),
        str(asRecord(transport?.["edgeResponse"])?.["node"]),
        str(asRecord(transport?.["precedingEdgeResponse"])?.["node"]),
      ].filter((node): node is string => node !== null),
    ),
  ];
  if (nodes.length === 0) {
    return kept("edge-node-unknown", { network });
  }
  const served: MetaRecord = {};
  for (const node of nodes) {
    const servedWindow = await readEdgeServedWindow(
      node,
      closedAt,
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
  return {
    verdict: "visitor-network",
    evidence: { network, edgeServed: served },
  };
}
