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
 *   fallback of a phone resumed from freeze), or a realtime attempt that goes
 *   over HTTP waited and never reached us (prod 1F-joI9ZgSwCMDDC), and no
 *   request got an answer from our edge since the close;
 * - when the browser reports its link, the link is weak (rtt, downlink or
 *   effective type). A good one counts only while something got through: the
 *   browser measures with answers, so in a silence it repeats its last value
 *   (prod 8YJqDpD3i5wDO2Mv 01-01). Our firewall dropping the visitor is as
 *   silent, but then the report would not arrive within seconds either.
 * A line can also crawl instead of being down: some requests get through, the
 * attempts do not. That counts only with a link the browser itself reports as
 * weak, and with a request that failed or an attempt we answered at once whose
 * answer never arrived (prod 3thVegwKB6zS4A8T 12-28: 0.2 Mbps, our answer was
 * on its way for 13 s).
 * Browsers without link data (Firefox, Safari) give the same proof by the time
 * an attempt needed to reach us (prod AtUmUIinIZ14q4I0 12-22: 20 s).
 * An answer that came only after everything had failed is the end of the
 * outage, not a line that worked during it (prod 3thVegwKB6zS4A8T 12-30: the
 * first answer 20.2 s after the close, the last attempt lost at 15.5 s).
 * A line can also break again right after the new connection opened: a request
 * failed after our last answer, and no subscribe frame got here in full (prod
 * qaTnZ_kQ_hOiOdeF 01-01: answers stopped, the next report of the same tab
 * proved 50 s without any).
 * Server proof: every edge node the page used served other visitors in every
 * minute of the outage window (edge-served.ts), and each attempt the report
 * names either never reached us in full or was answered at once, counted from
 * the last byte of its body (request-receipts.ts; prod xPSqYeOZ2wn_AlX0 12-31:
 * 0.15 Mbps, a frame post needed 18.9 s to come in and was answered then).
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
import { streamFramePostIds } from "./request-receipt-evidence";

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
/** Safari and Firefox report none: that of an ordinary mobile line. */
const UNREPORTED_RTT_MS = 100;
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
/** Realtime attempts that are HTTP requests. */
const HTTP_TRANSPORTS: ReadonlySet<string> = new Set([
  "event-stream",
  "long-poll",
]);
/** A report this fresh came over a line we do not block: bans last minutes. */
const FRESH_REPORT_MS = 60_000;
/** A browser that refuses a request at once says nothing about the line. */
const WAITED_MS = 1_000;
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
        str(drop["httpFailedAfterReopenRequestId"]),
        str(drop["lastFailedHandshakeRequestId"]),
        str(asRecord(drop["firstFailedRetry"])?.["requestId"]),
        // The one that got through, too late. A report on missing subscriptions
        // comes from the open connection itself: that attempt has arrived.
        num(drop["unacknowledgedChannels"]) === null
          ? str(drop["reconnectRequestId"])
          : null,
        ...(Array.isArray(retries)
          ? retries.map((retry) => str(asRecord(retry)?.["requestId"]))
          : []),
        ...streamFramePostIds(drop["streamSend"]),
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

/** The failed retries that went over HTTP and waited for an answer. */
function waitedHttpRetries(drop: MetaRecord): Set<string> {
  const retries = drop["retryHandshakes"];
  const waited = new Set<string>();
  for (const entry of Array.isArray(retries) ? retries : []) {
    const retry = asRecord(entry);
    const id = str(retry?.["requestId"]);
    if (
      id !== null &&
      HTTP_TRANSPORTS.has(str(retry?.["transport"]) ?? "") &&
      (num(retry?.["durationMs"]) ?? 0) >= WAITED_MS
    ) {
      waited.add(id);
    }
  }
  return waited;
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
  if (receipt.elapsedMs - (receipt.bodyReadMs ?? 0) > ANSWERED_AT_ONCE_MS) {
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

function isBodyMissing(receipt: RequestReceipt): boolean {
  return (
    receipt.outcome === "client-left-during-upload" ||
    (receipt.outcome === "event-stream-post-admitted" &&
      typeof receipt.bodyReadMs !== "number")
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
  /** Those among them the page gave up: our answer never got there. */
  answeredAndLost: number;
  /** An attempt over HTTP waited for an answer and never reached us. */
  httpAttemptLost: boolean;
  /** The longest time an attempt needed to reach us. */
  slowestArrivalMs: number;
  unexplained: { requestId: string; outcome: string } | null;
}> {
  // The frame posts belong to the connection that came back: `requestId` is
  // the lost one (prod bNlX3a9dsYWpQRCc 01-01).
  const openedStreamId =
    str(drop["reconnectRequestId"]) ?? str(drop["requestId"]);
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
      // The page gave up while its body was still on the way.
      return receipt && !isBodyMissing(receipt)
        ? {
            requestId,
            outcome: receipt.outcome,
            answeredAtOnce: wasAnsweredAtOnce(receipt, streamOpenedAt),
            arrivalMs: Math.max(
              receipt.bodyReadMs ?? 0,
              receipt.at -
                receipt.elapsedMs -
                pageClockBehindMs -
                (starts.get(requestId) ?? Infinity),
            ),
          }
        : null;
    }),
  );
  const arrived = found.filter((attempt) => attempt !== null);
  const waitedHttp = waitedHttpRetries(drop);
  const unexplained = arrived.find(({ answeredAtOnce }) => !answeredAtOnce);
  return {
    answeredAtOnce: arrived.filter(({ answeredAtOnce }) => answeredAtOnce)
      .length,
    answeredAndLost: arrived.filter(
      ({ answeredAtOnce, requestId }) =>
        answeredAtOnce && starts.has(requestId),
    ).length,
    httpAttemptLost: ids.some(
      (id, index) => waitedHttp.has(id) && found[index] === null,
    ),
    slowestArrivalMs: Math.max(0, ...arrived.map(({ arrivalMs }) => arrivalMs)),
    unexplained: unexplained
      ? { requestId: unexplained.requestId, outcome: unexplained.outcome }
      : null,
  };
}

/**
 * Our edge first answered the page after its last attempt and request had
 * failed. An attempt or request on its way when the line came back still needs
 * a round trip, so it can run out just after that answer (prod 8YJqDpD3i5wDO2Mv
 * 01-01: 2 ms after, at 100 ms; 76VcMk1v9iafeBT3 01-01: 29 ms after, on an
 * iPhone, which reports no round trip).
 */
function cameBackAtTheEnd(
  drop: MetaRecord,
  closedAt: number,
  roundTripMs: number,
): boolean {
  const after = asRecord(drop["httpAfterClose"]);
  const answeredAfter = num(after?.["edgeAnsweredAfterCloseMs"]);
  const retries = drop["retryHandshakes"];
  if (answeredAfter === null || !Array.isArray(retries)) {
    return false;
  }
  const failedAfter = retries.map((retry) => {
    const startedAt = num(asRecord(retry)?.["startedAtMs"]);
    const durationMs = num(asRecord(retry)?.["durationMs"]);
    return startedAt === null || durationMs === null
      ? Infinity
      : startedAt + durationMs - closedAt;
  });
  return (
    failedAfter.length > 0 &&
    answeredAfter + roundTripMs >=
      Math.max(...failedAfter, num(after?.["lastFailureAfterCloseMs"]) ?? 0)
  );
}

/** A request failed after our last answer to the reopened page. */
function brokeAfterReopen(drop: MetaRecord): boolean {
  const failedAfter = num(drop["httpFailedAfterReopenMs"]);
  const answeredAfter = num(drop["lastEdgeAnswerAfterReopenMs"]);
  return (
    num(drop["unacknowledgedChannels"]) !== null &&
    failedAfter !== null &&
    str(drop["httpFailedAfterReopenRequestId"]) !== null &&
    failedAfter > (answeredAfter ?? 0)
  );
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
  const {
    answeredAtOnce,
    answeredAndLost,
    httpAttemptLost,
    slowestArrivalMs,
    unexplained,
  } = await arrivedAttempts(ids, drop, reportedAt, receipts);
  const brokeAgain = answeredAtOnce === 0 && brokeAfterReopen(drop);
  const httpFailed =
    failedAcrossClose || failedAfterClose || httpAttemptLost || brokeAgain;
  const downUntilTheEnd =
    answeredAndLost === 0 &&
    cameBackAtTheEnd(drop, closedAt, chosenLink.rtt ?? UNREPORTED_RTT_MS);
  const crawls = weakLink || slowestArrivalMs >= SLOW_ARRIVAL_MS;
  if (!httpFailed && answeredAtOnce === 0) {
    return kept("no-http-failure-across-close");
  }
  const silentThenBack =
    (!edgeAnswered || downUntilTheEnd) &&
    answeredAtOnce === 0 &&
    unexplained === null &&
    Math.abs(Date.now() - reportedAt) <= FRESH_REPORT_MS;
  if (linkReported && !crawls && !silentThenBack) {
    return kept("link-not-weak", { network });
  }
  if (
    !crawls &&
    !downUntilTheEnd &&
    !brokeAgain &&
    (edgeAnswered || answeredAtOnce > 0)
  ) {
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
        str(after?.["edgeAnsweredNode"]),
      ].filter((node): node is string => node !== null),
    ),
  ];
  if (nodes.length === 0) {
    return kept("edge-node-unknown", { network });
  }
  const windowStart = attemptWindowStart(drop, closedAt, reportedAt);
  // A report on missing subscriptions is written when the connection opens and
  // sent when their time is over.
  const windowEnd =
    reportedAt +
    (num(drop["subscriptionVisibleWaitMs"]) ?? 0) +
    (num(drop["subscriptionHiddenWaitMs"]) ?? 0);
  // A report from the future proves a page clock that runs ahead by at least
  // that much, and the counts are kept by ours (prod 76VcMk1v9iafeBT3: 10 s).
  const pageClockAheadMs = Math.max(0, reportedAt - Date.now());
  const served: MetaRecord = {};
  for (const node of nodes) {
    const servedWindow = await readEdgeServedWindow(
      node,
      windowStart - pageClockAheadMs,
      windowEnd - pageClockAheadMs,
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
      downUntilTheEnd,
      brokeAgain,
    },
  };
}
