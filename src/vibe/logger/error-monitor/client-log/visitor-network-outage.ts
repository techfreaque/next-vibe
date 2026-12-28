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
 * A line can also crawl instead of being down: some requests get through, the
 * attempts do not. That counts only with a link the browser itself reports as
 * weak, and with a request that failed or an attempt we answered at once whose
 * answer never arrived (prod 3thVegwKB6zS4A8T 12-28: 0.2 Mbps, our answer was
 * on its way for 13 s).
 * Browsers without link data (Firefox, Safari) give the same proof by the time
 * an attempt needed to reach us (prod AtUmUIinIZ14q4I0 12-22: 20 s).
 * Server proof: every edge node the page used served other visitors in every
 * minute of the outage window (edge-served.ts), and each attempt the report
 * names either never reached us or was answered at once (request-receipts.ts).
 * Unknown node, missing counts (HA_NODE unset, no Redis), a gap minute or an
 * attempt we refused or answered late: no proof, the row stays the error. The length of the outage does not matter as long as
 * that evidence is kept; the report itself is the page's first contact after it.
 *
 * Either way the row carries the check (`visitorNetworkCheck`), and a
 * reclassified outage stays a visible row of its own.
 */

import "server-only";

import { parseJsonData } from "../../../core/utils/json";
import { LONG_POLL_IDLE_MS } from "../../../realtime/core/event-stream";
import {
  type EdgeServedStore,
  readEdgeServedWindow,
} from "../../../realtime/server/edge-served";
import {
  readRequestReceipt,
  type RequestReceipt,
  type RequestReceiptOutcome,
  type RequestReceiptStore,
} from "../../../realtime/server/request-receipts";
import type { LoggerMetadata } from "../../types";
import type { ClientLogRequestOutput } from "./definition";

export const WS_OUTAGE_DEADLINE_MESSAGE =
  "[WS Client] Connection did not recover by the outage deadline";
export const WS_FAST_RECONNECT_EXHAUSTED_MESSAGE =
  "[WS Client] Fast reconnect attempts exhausted";
/** The new connection stands, its subscribe frames wait for an answer. */
export const WS_SUBSCRIPTIONS_NOT_RESTORED_MESSAGE =
  "[WS Client] Reconnected socket did not restore subscriptions";
export const WS_STILL_DOWN_MESSAGE =
  "[WS Client] Connection was still down when the page left";
export const WS_OUTAGE_MESSAGES: ReadonlySet<string> = new Set([
  WS_STILL_DOWN_MESSAGE,
  WS_OUTAGE_DEADLINE_MESSAGE,
  WS_FAST_RECONNECT_EXHAUSTED_MESSAGE,
  WS_SUBSCRIPTIONS_NOT_RESTORED_MESSAGE,
]);
/** The reclassified row. Kept to zero like every warning. */
export const VISITOR_NETWORK_OUTAGE_MESSAGE =
  "[WS Client] Outage on the visitor's network while our edge served others";

/** Rtt at or above this is a weak link. */
const WEAK_RTT_MS = 1_000;
/** Downlink at or below this is a weak link. */
const WEAK_DOWNLINK_MBPS = 0.5;
/**
 * Chromium's answer when it has measured nothing: its fastest value for each
 * field (rtt 0, 10 Mbit/s, 4g). Pages with a dead line since their start send
 * exactly this, and it is no proof of a good one (prod 50-3psKWisNxxylq).
 */
const UNMEASURED_DOWNLINK_MBPS = 10;
/** The hub had its answer ready within this time: the wait was not ours. */
const ANSWERED_AT_ONCE_MS = 1_000;
/** An attempt that needed this long to reach us crossed a crawling line. */
const SLOW_ARRIVAL_MS = 5_000;
const ANSWERED_OUTCOMES: ReadonlySet<RequestReceiptOutcome> = new Set([
  "event-stream-opened",
  "long-poll-opened",
  "websocket-retry-upgraded",
]);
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
 * A page that slept through part of the outage tried nothing meanwhile: only
 * the stretch since its last wake is judged (prod AtUmUIinIZ14q4I0 12-22: a
 * laptop asleep for 15 h, then five attempts lost in two minutes).
 */
function attemptWindowStart(
  drop: MetaRecord,
  closedAt: number,
  reportedAt: number,
): number {
  const wokeAt = num(drop["lastWakeAtMs"]);
  if (wokeAt !== null && wokeAt > closedAt && wokeAt <= reportedAt) {
    return wokeAt;
  }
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

/** The page's failed or unanswered attempts since the close, as far as the report names them. */
function attemptIds(drop: MetaRecord): string[] {
  const retries = drop["retryHandshakes"];
  const acrossClose = asRecord(drop["httpAcrossClose"]);
  return [
    ...new Set(
      [
        acrossClose?.["responded"] === true
          ? null
          : str(acrossClose?.["requestId"]),
        str(asRecord(drop["httpAfterClose"])?.["lastFailureRequestId"]),
        str(drop["lastFailedHandshakeRequestId"]),
        str(asRecord(drop["firstFailedRetry"])?.["requestId"]),
        // The one that got through, too late.
        str(drop["reconnectRequestId"]),
        ...(Array.isArray(retries)
          ? retries.map((retry) => str(asRecord(retry)?.["requestId"]))
          : []),
        ...framePostIds(drop),
      ].filter((id): id is string => id !== null),
    ),
  ];
}

/** When the page started each retry, on its own clock. */
function retryStarts(drop: MetaRecord): Map<string, number> {
  const retries = drop["retryHandshakes"];
  const starts = new Map<string, number>();
  for (const retry of Array.isArray(retries) ? retries : []) {
    const id = str(asRecord(retry)?.["requestId"]);
    const startedAt = num(asRecord(retry)?.["startedAtMs"]);
    if (id !== null && startedAt !== null) {
      starts.set(id, startedAt);
    }
  }
  return starts;
}

/** The subscribe frames an HTTP connection posted and got no answer to. */
function framePostIds(drop: MetaRecord): (string | null)[] {
  const ids = asRecord(drop["streamSend"])?.["startupPostRequestIds"];
  return Array.isArray(ids) ? ids.map((id) => str(id)) : [];
}

/**
 * The hub had its answer ready at once. A frame post for an unknown stream
 * (404) counts only when it arrived after the stream it belongs to had waited
 * its whole idle time: the post was that long on the way.
 */
function wasAnsweredAtOnce(
  receipt: RequestReceipt,
  streamOpenedAt: number | null,
): boolean {
  if (receipt.elapsedMs > ANSWERED_AT_ONCE_MS) {
    return false;
  }
  if (receipt.outcome !== "event-stream-post-returned") {
    return ANSWERED_OUTCOMES.has(receipt.outcome);
  }
  return (
    receipt.responseStatus === 204 ||
    (receipt.responseStatus === 404 &&
      streamOpenedAt !== null &&
      receipt.at - streamOpenedAt >= LONG_POLL_IDLE_MS)
  );
}

/**
 * The attempts that did reach us: how many the hub answered at once, and the
 * first one it did not. That one is ours to explain.
 */
async function arrivedAttempts(
  ids: readonly string[],
  drop: MetaRecord,
  reportedAt: number,
  receipts?: RequestReceiptStore,
): Promise<{
  answeredAtOnce: number;
  /** The longest time an attempt needed to reach us. */
  slowestArrivalMs: number;
  unexplained: { requestId: string; outcome: string } | null;
}> {
  const openedStreamId = str(drop["requestId"]);
  const starts = retryStarts(drop);
  // The page's clock can be off by any amount. The report arrives after it was
  // written, so this only ever makes an attempt look faster than it was.
  const pageClockBehindMs = Date.now() - reportedAt;
  const openedStream =
    openedStreamId === null
      ? null
      : await readRequestReceipt(openedStreamId, receipts, "websocket");
  const streamOpenedAt =
    openedStream?.outcome === "long-poll-opened" ? openedStream.at : null;
  const found = await Promise.all(
    ids.map(async (requestId) => {
      const receipt =
        (await readRequestReceipt(requestId, receipts, "websocket")) ??
        (await readRequestReceipt(requestId, receipts));
      return receipt
        ? {
            requestId,
            outcome: receipt.outcome,
            answeredAtOnce: wasAnsweredAtOnce(receipt, streamOpenedAt),
            arrivalMs:
              receipt.at -
              receipt.elapsedMs -
              pageClockBehindMs -
              (starts.get(requestId) ?? Infinity),
          }
        : null;
    }),
  );
  const arrived = found.filter((attempt) => attempt !== null);
  const unexplained = arrived.find(({ answeredAtOnce }) => !answeredAtOnce);
  return {
    answeredAtOnce: arrived.filter(({ answeredAtOnce }) => answeredAtOnce)
      .length,
    slowestArrivalMs: Math.max(0, ...arrived.map(({ arrivalMs }) => arrivalMs)),
    unexplained: unexplained
      ? { requestId: unexplained.requestId, outcome: unexplained.outcome }
      : null,
  };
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
    num(http["settledAfterCloseMs"]) !== null;
  const after = asRecord(drop["httpAfterClose"]);
  const failedAfterClose =
    after !== null && str(after["lastFailureRequestId"]) !== null;
  const httpFailed = failedAcrossClose || failedAfterClose;
  const edgeAnswered =
    http?.["edgeAnsweredSinceClose"] === true ||
    after?.["edgeAnsweredSinceClose"] === true;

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
    const unmeasured =
      rtt === 0 &&
      downlink === UNMEASURED_DOWNLINK_MBPS &&
      effectiveType === "4g";
    const reported =
      !unmeasured &&
      (rtt !== null || downlink !== null || effectiveType !== null);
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
  const ids = attemptIds(drop);
  const { answeredAtOnce, slowestArrivalMs, unexplained } =
    await arrivedAttempts(ids, drop, reportedAt, receipts);
  const crawls = weakLink || slowestArrivalMs >= SLOW_ARRIVAL_MS;
  if (!httpFailed && answeredAtOnce === 0) {
    return kept("no-http-failure-across-close");
  }
  if (linkReported && !crawls) {
    return kept("link-not-weak", { network });
  }
  if (!crawls && (edgeAnswered || answeredAtOnce > 0)) {
    return kept("line-worked-and-link-unknown", { edgeAnswered });
  }
  if (unexplained) {
    return kept("attempt-reached-server", { network, arrived: unexplained });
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
  return {
    verdict: "visitor-network",
    evidence: {
      network,
      edgeServed: served,
      attemptsNotReceived: ids.length - answeredAtOnce,
      attemptsAnsweredAtOnce: answeredAtOnce,
      slowestArrivalMs,
      edgeAnswered,
    },
  };
}
