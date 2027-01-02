/**
 * WebSocket server (+ HTTP-proxy composition).
 *
 * Single Bun.serve() on the main port that:
 *   1. Owns all WebSocket concerns in-process: the /ws upgrade, channel
 *      registry, subscribe/unsubscribe, broadcast, and the /ws/broadcast sink.
 *   2. Delegates every non-WS HTTP request to handleHttpProxy (http-proxy.ts),
 *      which reverse-proxies to Next.js on an internal port (main + offset).
 *
 * The WS concern and the web-proxy concern are separate modules; this file only
 * composes them — WS first, proxy as the fallback.
 *
 * Auth uses httpOnly cookies (token + lead_id), sent automatically because
 * cookies are scoped by domain+path, not port.
 *
 * NOTE: Bun CLI context only (dynamically imported from dev/start repositories).
 */

/// <reference types="bun-types" />

// Side-effect import: claims the emitter's relay slot (core/relay-hook). The
// emitter no longer reaches for the bridge itself, so SOMETHING in a process that
// can relay has to load it — and "runs the WS server" is exactly the set of
// processes that have a database and peers. A CLI/MCP process never imports this
// module, which is the point: no bridge, no DB, relay simply off.
import "../remote-event-bridge/repository";

import type { Server, ServerWebSocket } from "bun";
import { z } from "zod";

import { REQUEST_ID_HEADER_NAME } from "@/env/constants";
import { hostingAsnFromCache } from "@/leads/geo/asn/lookup";

import {
  COMPACTION_HUB_PATH,
  compactionHubRequestSchema,
  compactionNoticeChannel,
  isCompactionNoticeChannel,
} from "../../agent/ai-stream/compaction/compaction-notice";
import {
  DRAIN_HANDOFF_CHANNEL,
  DRAIN_HANDOFF_EVENT,
  drainHandoffSignalSchema,
} from "../../agent/ai-stream/repository/revival/drain-handoff-signal";
import { isIncognitoPageContactChannel } from "../../agent/ai-stream/stream/incognito-page-contact";
import {
  PUBLIC_BAN_REVOCATION_CHANNEL,
  PUBLIC_BAN_REVOCATION_EVENT,
  publicBanRevocationSchema,
  READER_CHANNEL_CLOSED_EVENT,
  readerChannelClosedSchema,
} from "../../agent/chat/moderation/public-ban/revocation";
import { coreEnv } from "../../core/env";
import { DefaultFolderId } from "../../core/execution-context";
import type { CountryLanguage } from "../../core/i18n/core/config";
import { CountryLanguageValues } from "../../core/i18n/core/config";
import { MAX_SERVER_REQUEST_BODY_BYTES } from "../../core/route/body-limit";
import { combineAbortSignals } from "../../core/utils/combine-abort-signals";
import { parseError } from "../../core/utils/parse-error";
import type { JwtPayloadType } from "../../identity/auth/types";
import {
  matchDeclaredCrawler,
  verifyCrawler,
} from "../../identity/middleware/lead-id/verified-crawler";
import { UserPermissionRole } from "../../identity/roles/enum";
import { LINE_MOMENT_PARAM, readLineMoment } from "../../logger/line-names";
import { OperationalOutcome } from "../../logger/operational-outcomes";
import { readPageBuildId } from "../../logger/page-build-header";
import { userAgentFamily } from "../../logger/request-diagnostics";
import {
  logSecurityRejection,
  securityClientIp,
} from "../../logger/security-event";
import { readServerBuildId } from "../../logger/server-build";
import type { EndpointLogger } from "../../logger/types";
import {
  isDrainRequested,
  isWebSocketDrainActive,
} from "../../platforms/web/drain";
import {
  recordPeerSocketClose,
  recordPeerSocketOpen,
  touchPeerSockets,
} from "../../remote-connection/peer-presence";
import {
  EVENT_STREAM_ACK_PARAM,
  EVENT_STREAM_ID_PARAM,
  EVENT_STREAM_LONG_POLL_PARAM,
  EVENT_STREAM_PATH,
  EVENT_STREAM_UNKNOWN,
  isEventStreamBodyReadAbort,
  LINE_CHECK_CONNECTION_PARAM,
  LINE_CHECK_REQUEST_PARAM,
  LINE_CHECK_STREAM_ID,
  type LineCheckAnswer,
  LONG_POLL_HOLD_MS,
  LONG_POLL_IDLE_MS,
  type LongPollResponse,
  parseEventStreamPostBody,
} from "../core/event-stream";
import {
  wsHandshakeRefusalCookie,
  WsHandshakeRefusalReason,
} from "../core/handshake-refusal";
import {
  clearLocalBroadcast,
  registerLocalBroadcast,
} from "../core/local-broadcast";
import { EDGE_LAST_LANE_HEADER, readEdgeRequestId } from "../core/proxy-timing";
import type { AnyEndpointEventEnvelope } from "../core/structured-events";
import type {
  WsBatchEvent,
  WsClientMessage,
  WsConnectionData,
  WsStoredMessage,
  WsSubscribedFrame,
  WsWireMessage,
} from "../core/types";
import {
  MAX_WS_CLIENT_FRAME_BYTES,
  parseWsClientMessage,
  WS_BROWSER_HEARTBEAT_FRAME,
  WS_BROWSER_HEARTBEAT_PARAM,
  WS_CONNECTOR_PEER_USER_PARAM,
  WS_DOCUMENT_BUILD_PARAM,
  WS_LOGIN_ENDED_CODE,
  WS_SELF_HUB_PARAM,
  WS_SUBSCRIBE_REFUSAL_PARAM,
  type WsSubscribeRefusedFrame,
} from "../core/types";
import {
  recordWsBroadcast,
  recordWsBroadcastPost,
  recordWsNativeUpgrade,
  recordWsOpen,
  recordWsSubscribe,
} from "./activity";
import { sendArrival } from "./arrived-requests";
import { ChatCompaction, COMPACTION_CONTROL_CHANNEL } from "./chat-compaction";
import {
  acceptsCompactionRequest,
  COMPACTION_PROOF_HEADER,
} from "./chat-compaction-auth";
import {
  type ConnectionHealth,
  createConnectionHealth,
} from "./connection-health";
import { flushEdgeServed } from "./edge-served";
import { EventStreamPeer } from "./event-stream-peer";
import { handleHttpProxy, HTTP_IDLE_TIMEOUT_SECONDS } from "./http-proxy";
import { IncognitoDepartures, stopLeftAnswer } from "./incognito-departure";
import { LongPollPeer, type LongPollResult } from "./long-poll-peer";
import {
  cancelPendingSubscribes,
  endSubscribe,
  type PendingSubscribe,
  startSubscribe,
  waitingSubscribes,
} from "./pending-subscribes";
import { getPubSubAdapter } from "./pubsub/index";
import type { PubSubUnsubscribe } from "./pubsub/types";
import type { RealtimePeer, WsConnectionDataWithProxy } from "./realtime-peer";
import {
  answerPageRead,
  pageReadGapAgeMs,
  type PageReadTime,
  preferReadOverLongReplay,
  REPLAY_TOUCH_INTERVAL_MS,
  type ReplayPrepareResult,
  seqOfPageRead,
} from "./replay-buffer";
import {
  recordRequestReceipt,
  recordThreadFinishDelivery,
  recordWebsocketProgress,
} from "./request-receipts";
import {
  authenticateWsRequest,
  authorizeWsChannel,
  canRegisterConnectorSocket,
  classifyHandledSubscribeRefreshOutcome,
  describeCookieNames,
  describeGuestLeadMismatch,
  describeSubscribeIdentity,
  describeWsUpgradeCredentials,
  describeWsUpgradeOrigin,
  isAppUpgradeWithoutCookies,
  isCrawlerPageUpgradeWithoutLead,
  isForeignCookielessUpgrade,
  isLeadlessAppPageUpgrade,
  isRequestedUidLinkedLead,
  shouldRefreshSignedInSocketPage,
} from "./ws-channel-auth";
import { closeSockets, terminateStragglers } from "./ws-drain-sweep";
import { sendWsIdentityRefresh } from "./ws-identity-refresh";
import {
  diagnoseWsClose,
  isAbandonedBrowserHandshake,
  isCleanIdleBrowserSleep,
  isCleanIdleConnectorSleep,
  isKeepaliveDue,
  isOpenProbePong,
  recordWsBrowserHeartbeatWrite,
  recordWsPingWrite,
  shouldCloseIdleWs,
  WS_HEARTBEAT_TIMEOUT_CODE,
  WS_HEARTBEAT_TIMEOUT_REASON,
  WS_KEEPALIVE_TICK_MS,
  WS_OPEN_PING_PAYLOAD,
  WS_PERIODIC_PING_PAYLOAD,
  WS_RECHECK_INTERVAL_MS,
} from "./ws-keepalive";
import { wireText, writeSubscriptionReplay } from "./ws-replay-write";

// ============================================================================
// CHANNEL REGISTRY (singleton)
// ============================================================================

/** All active /ws connections, keyed by channel → set of sockets */
const channels = new Map<string, Set<RealtimePeer>>();
const socketRelays = new Map<string, PubSubUnsubscribe>();
let chatCompaction: ChatCompaction | undefined;

/**
 * Reverse-ws connector sockets, keyed by connectorInstanceId.
 * Populated on upgrade when the ?connectorInstanceId= param is present.
 * Lets disconnect close the inbound socket immediately without waiting
 * for the remote side to close its outbound connector first.
 */
const connectorSockets = new Map<string, ServerWebSocket<WsConnectionData>>();

/**
 * Every open /ws socket (browser clients and connectors, with or without
 * channels). The deploy drain counts and closes these; the channel map alone
 * misses sockets that have not subscribed yet.
 */
const wsClients = new Set<RealtimePeer>();
const publicFolderChannels = new WeakMap<WsConnectionData, Set<string>>();
const publicFolderRevocations = new WeakMap<WsConnectionData, number>();

const WS_REQUEST_ID = /^[a-z0-9-]{8,64}$/;
const wsLocaleSchema = z.enum(CountryLanguageValues);

function closeConnectorSocket(instanceId: string): void {
  const ws = connectorSockets.get(instanceId);
  if (!ws) {
    return;
  }
  connectorSockets.delete(instanceId);
  try {
    ws.close();
  } catch {
    /* already closing */
  }
}

/**
 * True for every spelling of the loopback address. The proxy listens on "::",
 * so an IPv4 loopback peer is reported as the IPv4-mapped form
 * "::ffff:127.0.0.1"; plain "127.0.0.1" and IPv6 "::1" also occur.
 */
function isLoopbackAddress(addr: string): boolean {
  return (
    addr === "127.0.0.1" ||
    addr === "::1" ||
    addr === "::ffff:127.0.0.1" ||
    addr.startsWith("127.")
  );
}

/** RFC 6455 1012 "Service Restart": sent to every client on a clean stop. */
const WS_SERVER_RESTART_CODE = 1012;
const WS_SERVER_RESTART_REASON = "server-restart";
/** Reason sent with 1012 when a deploy drains this node (the server stays up). */
const WS_SERVER_DRAIN_REASON = "server-draining";
const WS_TRY_AGAIN_LATER_CODE = 1013;
/** Least wait before a socket is given back; up to as much again is added. */
const SUBSCRIPTION_RETRY_PAUSE_MS = 1_000;

/**
 * The database could not answer a subscribe. Nothing resends a first
 * subscription on an open socket, so close it and let the page reconnect. A
 * page retries a socket that had opened at once, so the pause here keeps every
 * open tab from asking a struggling database again in the same moment.
 */
function returnUnansweredSubscribe(
  ws: RealtimePeer,
  pending: PendingSubscribe,
): void {
  setTimeout(
    () => {
      if (!pending.cancelled && ws.readyState === 1) {
        ws.close(WS_TRY_AGAIN_LATER_CODE, "subscription-unavailable");
      }
    },
    SUBSCRIPTION_RETRY_PAUSE_MS * (1 + Math.random()),
  );
}

function databaseUnavailableResponse(): Response {
  return new Response("Session lookup unavailable", {
    status: 503,
    headers: { "Retry-After": "1", "Cache-Control": "no-store" },
  });
}

/**
 * Close every open /ws socket with 1012 + `reason`; returns how many. A drain
 * keeps this process's own loopback hub sockets (`keepSelfHub`): the stream
 * waiting on such a signal keeps running here until the process stops.
 */
function closeAllWsClients(reason: string, keepSelfHub = false): number {
  return closeSockets(wsClients, WS_SERVER_RESTART_CODE, reason, keepSelfHub)
    .length;
}

/** Grace for clients to finish the 1012 close handshake before termination. */
const WS_DRAIN_FORCE_AFTER_MS = 3000;

/**
 * Deploy drain sweep: 1012 to every client, then after the grace period
 * terminate whoever is still open (a client that ignores close frames must not
 * fail the deploy) and log how many, by client class and age.
 */
function sweepWsClientsForDrain(
  logger: EndpointLogger,
  onTerminated: (ws: RealtimePeer) => void,
): number {
  const swept = closeSockets(
    wsClients,
    WS_SERVER_RESTART_CODE,
    WS_SERVER_DRAIN_REASON,
    true,
  );
  const timer = setTimeout(() => {
    const forced = terminateStragglers(swept, wsClients, Date.now(), (ws) => {
      wsClients.delete(ws);
      onTerminated(ws);
    });
    if (forced.forced > 0) {
      logger.warn("[WS] Deploy drain force-closed unresponsive clients", {
        forced: forced.forced,
        swept: swept.length,
        byClass: forced.byClass,
        oldestAgeMs: forced.oldestAgeMs,
      });
    }
  }, WS_DRAIN_FORCE_AFTER_MS);
  // Never keep a draining process alive just for the straggler sweep.
  unrefTimer(timer);
  return swept.length;
}

/**
 * Node/Bun timers are objects with unref(). Taken as a parameter so the union
 * survives (a typed const narrows to whichever setTimeout overload the active
 * lib picked).
 */
function unrefTimer(handle: number | { unref?: () => void }): void {
  if (typeof handle === "object") {
    handle.unref?.();
  }
}

/**
 * Deliver an already-sequenced event to this process's sockets on `channel`.
 * Called by the pub/sub adapter (local publish, or the Redis relay
 * subscription) — never directly by emitters, which go through `publish` so
 * the event gets its replay seq and lands in the replay buffer.
 * A socket whose subscribe ack is still being prepared gets the event queued
 * (see syncSubscription) instead of sent.
 */

/**
 * Shape of the upgrade request headers (never their values beyond the
 * protocol tokens). Bun refuses to upgrade a request whose Connection/Upgrade
 * pair or WebSocket key/version is missing or malformed, so a refused upgrade
 * is only diagnosable from which of these the ingress forwarded.
 */
/**
 * Length of the trimmed `Sec-WebSocket-Key`, or null without one. RFC 6455
 * 4.1 requires the base64 form of a 16-byte nonce, always 24 characters, and
 * Bun's `server.upgrade` returns false for any other length (verified on Bun
 * 1.3/1.4: lengths 3 and 28 fail, a padded 24 upgrades).
 */
function readWebSocketKeyLength(headers: Headers): number | null {
  const key = headers.get("sec-websocket-key");
  return key === null ? null : key.trim().length;
}

function readWsIngressRequestId(headers: Headers): string | null {
  return (
    readEdgeRequestId(headers.get("x-vibe-edge-request-id") ?? undefined) ??
    readEdgeRequestId(headers.get(REQUEST_ID_HEADER_NAME) ?? undefined)
  );
}

/** The browser reached us over TLS (directly or through the edge). */
function isHttpsRequest(req: Request, url: URL): boolean {
  return (
    url.protocol === "https:" ||
    req.headers.get("x-forwarded-proto")?.toLowerCase() === "https"
  );
}

function describeUpgradeHeaders(headers: Headers): {
  connectionHasUpgrade: boolean;
  upgradeHeader: string | null;
  hasWebSocketKey: boolean;
  webSocketKeyLength: number | null;
  webSocketExtensionsPresent: boolean;
  webSocketProtocolPresent: boolean;
  webSocketVersion: string | null;
  forwardedProto: string | null;
  viaPresent: boolean;
  hasForwardedFor: boolean;
} {
  const connection = headers.get("connection");
  const upgrade = headers.get("upgrade");
  return {
    connectionHasUpgrade:
      connection?.toLowerCase().includes("upgrade") ?? false,
    upgradeHeader: upgrade ? upgrade.toLowerCase().slice(0, 24) : null,
    hasWebSocketKey: headers.has("sec-websocket-key"),
    webSocketKeyLength: readWebSocketKeyLength(headers),
    webSocketExtensionsPresent: headers.has("sec-websocket-extensions"),
    webSocketProtocolPresent: headers.has("sec-websocket-protocol"),
    webSocketVersion: headers.get("sec-websocket-version")?.slice(0, 8) ?? null,
    forwardedProto: headers.get("x-forwarded-proto")?.slice(0, 8) ?? null,
    viaPresent: headers.has("via"),
    hasForwardedFor: headers.has("x-forwarded-for"),
  };
}

const broadcastEventItemSchema: z.ZodType<WsBatchEvent> = z.object({
  channel: z.string(),
  event: z.string(),
  data: z.custom<AnyEndpointEventEnvelope>(() => true),
});

const broadcastBodySchema = z.union([
  z.object({
    type: z.literal("batch"),
    events: z.array(broadcastEventItemSchema),
  }),
  z.object({
    channel: z.string(),
    event: z.string(),
    data: z.custom<WsWireMessage["data"]>(() => true),
  }),
]);

const threadFinishEnvelopeSchema = z.object({
  endpointPath: z.tuple([
    z.literal("vibe"),
    z.literal("agent"),
    z.literal("chat"),
    z.literal("threads"),
    z.literal("[threadId]"),
    z.literal("messages"),
  ]),
  endpointMethod: z.literal("GET"),
  eventName: z.literal("stream-finished"),
  urlPathParams: z.object({ threadId: z.string() }),
});
const threadFinishFolderSchema = z.enum(DefaultFolderId);

export function broadcastLocalToAll(
  channel: string,
  event: string,
  data: AnyEndpointEventEnvelope,
  seq: number,
  serialized?: string,
): void {
  const subscribers = channels.get(channel);
  if (!subscribers || subscribers.size === 0) {
    return;
  }

  const message: WsStoredMessage = { channel, event, data, seq, serialized };
  const finish =
    data?.eventName === "stream-finished"
      ? threadFinishEnvelopeSchema.safeParse(data).data
      : undefined;
  let accepted = 0;
  let queued = 0;
  let dropped = 0;

  const sendStart = performance.now();
  let payload: string | null = null;
  for (const ws of subscribers) {
    const queue = ws.data.replayQueues?.get(channel);
    if (queue) {
      queue.push(message);
      if (finish) {
        queued += 1;
      }
      continue;
    }
    payload ??= wireText(message);
    try {
      const sent = ws.send(payload);
      if (finish) {
        if (sent > 0) {
          accepted += 1;
        } else if (sent < 0) {
          queued += 1;
        } else {
          dropped += 1;
        }
      }
    } catch {
      // Socket may be closing - silently skip
      if (finish) {
        dropped += 1;
      }
    }
  }
  if (payload !== null) {
    recordWsBroadcast(channel, payload.length, performance.now() - sendStart);
  }
  // The folder is a bound cache-key field in the channel, so this event's
  // payload does not include it in requestData.
  const rootFolderId =
    finish &&
    threadFinishFolderSchema.safeParse(
      /-{"rootFolderId":"([a-z]+)"}$/.exec(channel)?.[1],
    ).data;
  if (finish && rootFolderId && seq > 0) {
    void recordThreadFinishDelivery(
      finish.urlPathParams.threadId,
      rootFolderId,
      { sequence: seq, at: Date.now(), accepted, queued, dropped },
    );
  }
}

/**
 * Publish several events (the /ws/broadcast batch body). Each goes through the
 * adapter like a single publish, so every event gets its replay seq and
 * reaches the other node in WS_PUBSUB_TYPE=redis.
 */
export function broadcastLocalBatch(events: WsBatchEvent[]): void {
  for (const e of events) {
    publish(e.channel, e.event, e.data);
  }
}

/**
 * Publish an event through the pub/sub adapter: assigns the replay seq,
 * records it for catch-up, and delivers to every node's subscribers.
 * NOTE: Route handlers should use createEndpointEmitter() from emitter.ts instead.
 */
export function publish(
  channel: string,
  event: string,
  data: AnyEndpointEventEnvelope,
): void {
  getPubSubAdapter().publish(channel, event, data);
}

/**
 * Get the number of active connections on a channel.
 */
export function getChannelSize(channel: string): number {
  return channels.get(channel)?.size ?? 0;
}

/**
 * Whether an emit on `channel` has to be published at all: a local socket
 * listens, the channel keeps a replay buffer (a client may be mid-reconnect),
 * or (Redis) another node may hold its subscribers.
 */
export function isChannelLive(channel: string): boolean {
  return getChannelSize(channel) > 0 || getPubSubAdapter().mustPublish(channel);
}

const MAX_RECONNECT_REPLAY_WRITE_REPORTS = 16;

/**
 * Answer a replay-aware subscribe: replay what the socket missed after
 * `since` (or hand out the cursor on a first subscribe), then send the
 * `subscribed` ack. Live events that arrive meanwhile are queued on the socket
 * and flushed after the replay, skipping what the replay already covered, so
 * the client sees one ordered, gap-free sequence. Authorization already ran:
 * this only ever replays a channel the socket was just admitted to.
 */
async function syncSubscription(
  ws: RealtimePeer,
  channel: string,
  since: number | undefined,
  logger: EndpointLogger,
  subscribeFrame: {
    frameReceivedAt: number;
    authorizeMs: number;
    replayLimit: number | undefined;
    pageRead: PageReadTime;
    readCheckId: number | undefined;
    pending: PendingSubscribe;
  },
): Promise<void> {
  const queues = (ws.data.replayQueues ??= new Map());
  if (queues.has(channel)) {
    return; // a sync for this channel is already running
  }
  const queue: WsStoredMessage[] = [];
  queues.set(channel, queue);
  // An unsubscribe drops the queue. If the list opened again meanwhile, the
  // channel is subscribed but belongs to the newer replay.
  const isCurrent = (): boolean => queues.get(channel) === queue;

  const adapter = getPubSubAdapter();
  // Older pages sent replay cursors for presence channels that carry no events.
  const presenceOnly = isIncognitoPageContactChannel(channel);
  const replayAfter = presenceOnly ? undefined : since;
  const readSeq =
    !presenceOnly && since === undefined
      ? seqOfPageRead(subscribeFrame.pageRead, subscribeFrame.frameReceivedAt)
      : undefined;
  let result: ReplayPrepareResult;
  let replayReadFailed = false;
  let queuedFlushed = 0;
  let writes: Awaited<ReturnType<typeof writeSubscriptionReplay>>;
  let totalSentEvents = 0;
  let relaySubscribeMs: number | null = null;
  let replayReadMs: number | null = null;
  /** The replay was longer than the client's limit: it reads instead. */
  let replacedByRead = false;
  try {
    try {
      // The relay subscription must be live before the buffer is read, or an
      // event published in between is in neither.
      const relayStartedAt = Date.now();
      subscribeFrame.pending.stage = "relay";
      await adapter.whenSubscribed(channel);
      relaySubscribeMs = Date.now() - relayStartedAt;
      subscribeFrame.pending.stage = "replay";
      const prepared = await adapter.prepareReplay(
        channel,
        replayAfter ?? readSeq,
      );
      const buffered =
        readSeq === undefined ? prepared : answerPageRead(prepared);
      replayReadMs = Date.now() - relayStartedAt - relaySubscribeMs;
      result = preferReadOverLongReplay(buffered, subscribeFrame.replayLimit);
      replacedByRead = result !== buffered;
    } catch (err) {
      replayReadFailed = true;
      logger.warn("[WS] Replay read failed - client will refetch", {
        channel,
        since,
        error: err instanceof Error ? err.message : String(err),
      });
      result = {
        cursor: 0,
        complete: replayAfter === undefined && readSeq === undefined,
        events: [],
      };
    }
    // Read once per process; null outside the production image.
    const serverBuild = await readServerBuildId();
    if (!isCurrent()) {
      return; // unsubscribed (or closed) while the replay was read
    }

    subscribeFrame.pending.stage = "write";
    let last = replayAfter ?? 0;
    const out: WsStoredMessage[] = [];
    for (const entry of result.events) {
      if (entry.seq > last) {
        out.push({
          channel,
          event: entry.event,
          data: entry.data,
          seq: entry.seq,
          serialized: entry.serialized,
        });
        last = entry.seq;
      }
    }
    const drainQueue = (): WsStoredMessage[] => {
      if (queue.length === 0) {
        return [];
      }
      const pending = queue.splice(0, queue.length);
      const drained: WsStoredMessage[] = [];
      for (const message of pending) {
        // seq 0 = unsequenced (older publisher): always deliver.
        if (message.seq === 0 || message.seq > last) {
          drained.push(message);
          last = Math.max(last, message.seq);
        }
      }
      queuedFlushed += drained.length;
      return drained;
    };
    const initialQueued = drainQueue();
    if (initialQueued.length > 0) {
      out.push(...initialQueued);
    }
    // "type" first: the client recognizes the ack by its prefix.
    // Keep the per-channel replay queue active across chunked replay yields so
    // live events arriving mid-flush stay strictly ordered behind replay chunks.
    writes = await writeSubscriptionReplay(
      (frame) => ws.send(frame),
      out,
      () => ({
        type: "subscribed",
        channel,
        cursor: Math.max(result.cursor, last),
        complete: result.complete,
        readCheckId: subscribeFrame.readCheckId,
        readGapAgeMs:
          readSeq === undefined || result.complete
            ? undefined
            : pageReadGapAgeMs(Math.max(result.cursor, last), Date.now()),
        // Lets a tab on an older revision notice the deploy and reload.
        ...(serverBuild ? { serverBuild } : {}),
      }),
      {
        shouldContinue: isCurrent,
        drainQueued: drainQueue,
      },
    );
    totalSentEvents = result.events.length + queuedFlushed;
    if (!isCurrent()) {
      return;
    }
  } finally {
    if (isCurrent()) {
      queues.delete(channel);
    }
  }
  if (
    presenceOnly &&
    since !== undefined &&
    !replayReadFailed &&
    writes.acknowledgementWrite === "sent" &&
    writes.acknowledgementComplete
  ) {
    logger.info(OperationalOutcome.WS_LEGACY_PRESENCE_ACK_SENT);
  }
  const replayWriteReports = ws.data.replayWriteReports ?? 0;
  if (
    ws.data.browserHandshake &&
    ws.data.upgradeEvidence?.clientRetried &&
    ws.data.requestId &&
    replayWriteReports < MAX_RECONNECT_REPLAY_WRITE_REPORTS
  ) {
    ws.data.replayWriteReports = replayWriteReports + 1;
    // The recovery row names this upgrade. Record the bounded write outcome
    // without channel names or event contents.
    logger.info("[WS] Reconnect subscription replay write", {
      requestId: ws.data.requestId,
      firstDropRequestId: ws.data.upgradeEvidence.previousSocketRequestId,
      resumeCursorProvided: since !== undefined,
      replayBufferComplete: result.complete,
      replayReadFailed,
      replacedByRead,
      eventCount: totalSentEvents,
      ...writes,
      // Where a slow ack spent its time (prod lAGDOf 2026-12-08: acks 18 s
      // after the upgrade on a node 66 s after boot, others instant).
      connectedForMsAtFrame:
        subscribeFrame.frameReceivedAt - ws.data.connectedAt,
      authorizeMs: subscribeFrame.authorizeMs,
      relaySubscribeMs,
      replayReadMs,
      frameToAckMs: Date.now() - subscribeFrame.frameReceivedAt,
    });
  }
  if (since !== undefined) {
    logger.debug("[WS] Resubscribe replay", {
      channel,
      since,
      replayed: result.events.length,
      queued: queuedFlushed,
      replacedByRead,
      complete: writes.acknowledgementComplete,
    });
  }
}

// ============================================================================
// CONNECTION MANAGEMENT
// ============================================================================

/** Events were lost between Redis and this hub: its clients read again. */
function announceGap(channel: string, cursor: number): void {
  const frame: WsSubscribedFrame = {
    type: "subscribed",
    channel,
    cursor,
    complete: false,
  };
  const text = JSON.stringify(frame);
  for (const ws of channels.get(channel) ?? []) {
    // A subscribe still being answered reads the store itself.
    if (!ws.data.replayQueues?.has(channel)) {
      try {
        ws.send(text);
      } catch {
        // The socket is closing. Its next subscribe asks again.
      }
    }
  }
}

let incognitoDepartures: IncognitoDepartures | null = null;

function subscribeToChannel(ws: RealtimePeer, channel: string): void {
  const isPageContact = isIncognitoPageContactChannel(channel);
  if (isPageContact && !ws.data.browserHandshake) {
    return;
  }
  if (
    (isPageContact || isCompactionNoticeChannel(channel)) &&
    (ws.data.selfHub || ws.data.connectorInstanceId)
  ) {
    return;
  }
  let set = channels.get(channel);
  const isNewChannel = !set;
  if (!set) {
    set = new Set();
    channels.set(channel, set);
  }
  if (isPageContact) {
    incognitoDepartures?.returned(channel);
  }
  set.add(ws);
  ws.data.channels.add(channel);

  // The relay subscription re-broadcasts events that arrive FROM the pub/sub
  // layer (another process/instance). The local adapter's publish() already
  // broadcasts to this process's sockets itself — registering the relay there
  // would deliver every published event twice to every socket.
  const adapter = getPubSubAdapter();
  if (isNewChannel && !adapter.deliversToLocalSockets) {
    const unsubscribe = adapter.subscribe(
      channel,
      (event, data, seq, serialized) => {
        broadcastLocalToAll(channel, event, data, seq, serialized);
      },
      (cursor) => announceGap(channel, cursor),
    );
    socketRelays.set(channel, unsubscribe);
  }
}

function unsubscribeFromChannel(ws: RealtimePeer, channel: string): void {
  const set = channels.get(channel);
  if (set?.delete(ws)) {
    if (set.size === 0) {
      channels.delete(channel);
      // Keep the replay state alive from the moment the last socket left: a
      // client mid-reconnect resubscribes within the state TTL.
      getPubSubAdapter().touchReplay([channel]);
      const onUnsubscribed = isCompactionNoticeChannel(channel)
        ? (): void => chatCompaction?.left(channel)
        : undefined;
      const unsubscribe = socketRelays.get(channel);
      socketRelays.delete(channel);
      if (unsubscribe) {
        unsubscribe(onUnsubscribed);
      } else {
        onUnsubscribed?.();
      }
    }
  }
  ws.data.channels.delete(channel);
  publicFolderChannels.get(ws.data)?.delete(channel);
  ws.data.replayQueues?.delete(channel);
}

function unsubscribeFromAll(ws: RealtimePeer): void {
  for (const channel of ws.data.channels) {
    unsubscribeFromChannel(ws, channel);
  }
}

/**
 * One client frame (subscribe / unsubscribe), whichever transport carried it:
 * a /ws socket message or a frame POSTed for a /ws/events stream. Same frame
 * validation, channel authorization and replay for both.
 *
 * The frame is read before anything is awaited, so an unsubscribe takes effect
 * in arrival order and cancels earlier subscribes still being checked (see
 * pending-subscribes.ts).
 *
 * The account is not looked up per frame. It is checked when the connection
 * opens (session and account) and again for every open connection on each
 * WS_RECHECK_INTERVAL_MS tick, which closes the connections of a banned,
 * deactivated or deleted account and of a session that has ended (a sign-out
 * on any device).
 */
async function handleClientFrame(
  ws: RealtimePeer,
  rawStr: string,
  logger: EndpointLogger,
  health: ConnectionHealth,
): Promise<void> {
  let frameType: WsClientMessage["type"] | undefined;
  try {
    let invalidKeys: readonly string[] = [];
    let frameValidation: "json" | "schema" | "unsafe-key" | undefined;
    const msg = parseWsClientMessage(rawStr, (keys, stage) => {
      invalidKeys = keys;
      frameValidation = stage;
    });
    frameType = msg?.type;
    ws.data.lastInboundFrame = frameType ?? "malformed";
    if (!msg) {
      if (ws.data.browserHandshake) {
        logger.warn("[WS] Ignored malformed client message", {
          invalidKeys,
          frameValidation,
          requestId: ws.data.requestId,
        });
      } else {
        logSecurityRejection(logger, {
          endpoint: "/ws",
          reason: "invalid-frame",
          frameValidation,
          keys: invalidKeys,
          ip: ws.data.securityIp ?? null,
          requestId: ws.data.requestId,
        });
      }
      return;
    }

    if (msg.type === "unsubscribe") {
      cancelPendingSubscribes(ws.data, msg.channel);
      unsubscribeFromChannel(ws, msg.channel);
      logger.debug(`[WS] Unsubscribed from ${msg.channel}`);
      return;
    }

    if (msg.type === "leave") {
      incognitoDepartures?.left(msg.channel, ws.data.user, msg.messageId);
      return;
    }

    health.used(ws.data);
    // A page that got no acknowledgement subscribes again. What still waits
    // here at that moment tells our delay from a line that lost the answer.
    const waiting = waitingSubscribes(ws.data, msg.channel);
    if (waiting !== null || ws.data.channels.has(msg.channel)) {
      ws.data.waitingSubscribes = waiting ?? [];
      retainBrowserSocketProgress(ws.data, "inbound");
    }
    const pending = startSubscribe(ws.data, msg.channel);
    try {
      recordWsSubscribe();
      const frameReceivedAt = Date.now();
      const revocation = publicFolderRevocations.get(ws.data);
      const access = await authorizeWsChannel(
        ws.data.user,
        msg.channel,
        msg.descriptor,
        logger,
        msg.locale,
        ws.data.requestId,
      );
      if (!access.allowed) {
        if (access.reason === "lead-lookup-unavailable") {
          returnUnansweredSubscribe(ws, pending);
          return;
        }
        if (ws.data.subscribeRefusalFrame && !pending.cancelled) {
          const refused: WsSubscribeRefusedFrame = {
            type: "subscribe-refused",
            channel: msg.channel,
          };
          ws.send(JSON.stringify(refused));
        }
        const readyStateAfterAuthorization = ws.readyState;
        const authorizationMs = Date.now() - frameReceivedAt;
        ws.data.deniedSubscriptions = (ws.data.deniedSubscriptions ?? 0) + 1;
        const malformed =
          access.reason === "channel-format" ||
          access.reason === "descriptor-missing" ||
          access.reason === "endpoint-missing" ||
          access.reason === "descriptor-mismatch";
        if (
          access.reason === "channel-format" ||
          (!ws.data.browserHandshake && malformed)
        ) {
          logSecurityRejection(logger, {
            endpoint: "/ws",
            reason: access.reason,
            keys: msg.descriptor ? ["channel", "descriptor"] : ["channel"],
            ip: ws.data.securityIp ?? null,
            requestId: ws.data.requestId,
            ...(access.reason === "descriptor-mismatch" && {
              channelKeyMismatch: access.channelKeyMismatch,
            }),
          });
          return;
        }
        const identity = describeSubscribeIdentity(
          ws.data.user,
          msg.channel,
          await isRequestedUidLinkedLead(ws.data.user, msg.channel),
        );
        const staleRenderedGuestLead = msg.refreshGuestIdentity === true;
        // A tab rendered while signed in does not set the guest hint.
        // An ordinary subscription from that tab still needs to reload
        // its identity when its new socket has only a guest cookie.
        const renderedBrowserListener =
          msg.browserSubscribeSource === "listener" &&
          msg.replay === true &&
          ws.data.upgradeEvidence?.originRelation === "public-app" &&
          ws.data.upgradeEvidence.documentBuildId !== null;
        // A page rendered while signed in whose session has since ended
        // reconnects as a guest and replays its account-only listeners
        // (e.g. the private folder list): the resolver answers
        // sign-in-required, and the page needs the same identity reload
        // (prod e9xH9o: folder-contents/private, then user/{uid} 50 ms on).
        const signInRequiredReplay =
          access.reason === "sign-in-required" && renderedBrowserListener;
        // A tab that had the public folder open before current public rules
        // were required (or after withdrawing consent) replays its old public
        // folder listeners on reconnect (prod 4xwAr9BViytnQVpb /
        // _TEQoz_dyFycXm0A 12-20: stale pre-build-stamp tab replaying
        // folder-contents/public). Deny the channel and tell the tab to reload
        // into the public-rules consent gate.
        const publicRulesConsentReplay =
          access.reason === "public-rules-consent-required" &&
          msg.replay === true &&
          ws.data.upgradeEvidence?.originRelation === "public-app";
        const shouldRefreshGuestIdentity =
          (ws.data.socketAuthSource === "guest" ||
            ws.data.socketAuthSource === "rejected-cookie") &&
          ((identity.identityMismatch === "socket-guest-other-uid" &&
            (staleRenderedGuestLead || renderedBrowserListener)) ||
            signInRequiredReplay);
        const shouldRefreshSignedInPage = shouldRefreshSignedInSocketPage(
          ws.data.socketAuthSource,
          identity.identityMismatch,
          staleRenderedGuestLead,
          renderedBrowserListener,
        );
        const shouldRefreshPage =
          shouldRefreshGuestIdentity ||
          shouldRefreshSignedInPage ||
          publicRulesConsentReplay;
        let refreshSendReadyState: number | undefined;
        let refreshSendFinalReadyState: number | undefined;
        let refreshSendElapsedMs: number | undefined;
        let refreshBufferedBytesBefore: number | undefined;
        let refreshBufferedBytesAfter: number | undefined;
        let guestIdentityRefreshNotice = shouldRefreshPage
          ? "already-sent"
          : "not-applicable";
        // Refresh through the loader without exposing the cookie or
        // admitting the channel.
        if (shouldRefreshPage && !ws.data.guestIdentityRefreshSent) {
          refreshSendReadyState = ws.readyState;
          refreshSendElapsedMs = Date.now() - frameReceivedAt;
          refreshBufferedBytesBefore = ws.getBufferedAmount();
          guestIdentityRefreshNotice = sendWsIdentityRefresh(ws);
          refreshSendFinalReadyState = ws.readyState;
          refreshBufferedBytesAfter = ws.getBufferedAmount();
          ws.data.guestIdentityRefreshSent =
            guestIdentityRefreshNotice !== "dropped";
        }
        const leadFacts =
          identity.identityMismatch === "socket-guest-other-uid" &&
          ws.data.user.leadId
            ? await describeGuestLeadMismatch(ws.data.user.leadId, msg.channel)
            : {};
        // A guest page whose lead rotated, a guest tab whose browser signed in,
        // or a tab rendered for another account after an account switch gets
        // denied its stale channel and sent a refresh notice so it reloads its
        // identity. Only a dropped notice or an ineligible denial stays a warn.
        const handledRefreshOutcome = classifyHandledSubscribeRefreshOutcome({
          shouldRefreshGuestIdentity,
          shouldRefreshSignedInPage,
          publicRulesConsentReplay,
          identityMismatch: identity.identityMismatch,
          guestIdentityRefreshNotice,
        });
        logger[handledRefreshOutcome ? "info" : "warn"](
          handledRefreshOutcome ??
            "[WS] Subscribe denied - socket identity may not join channel",
          {
            channel: msg.channel,
            endpoint: msg.descriptor
              ? msg.descriptor.endpointPath.join("/")
              : "/ws",
            requestId: ws.data.requestId,
            connectedForMs: Date.now() - ws.data.connectedAt,
            hasEndpointDescriptor: msg.descriptor !== undefined,
            denialReason: access.reason,
            denial: access,
            isPublic: ws.data.user.isPublic,
            socketAuthSource: ws.data.socketAuthSource,
            ip: ws.data.securityIp,
            connectorInstanceId: ws.data.connectorInstanceId,
            ...identity,
            guestIdentityRefreshRequested: msg.refreshGuestIdentity === true,
            staleRenderedGuestLead:
              shouldRefreshGuestIdentity && staleRenderedGuestLead,
            signedInPageRefreshEligible: shouldRefreshSignedInPage,
            guestIdentityRefreshNotice,
            socketSubscribeEvidence: {
              ...ws.data.upgradeEvidence,
              activeSubscriptions: ws.data.channels.size,
              deniedSubscriptions: ws.data.deniedSubscriptions,
              authorizationMs,
              readyStateAfterAuthorization,
              refreshSendReadyState,
              refreshSendFinalReadyState,
              refreshSendElapsedMs,
              refreshBufferedBytesBefore,
              refreshBufferedBytesAfter,
              pongCount: ws.data.pongCount,
              replayRequested: msg.replay === true,
              resumeCursorProvided: msg.since !== undefined,
              resumeProbe: msg.resumeProbe === true,
              browserSubscribeSource: msg.browserSubscribeSource,
              alreadySubscribed: ws.data.channels.has(msg.channel),
              method: msg.descriptor?.method,
            },
            ...leadFacts,
          },
        );
        return;
      }
      if (ws.readyState !== 1 || pending.cancelled) {
        return;
      }
      if (access.publicFolderRestricted) {
        if (revocation !== publicFolderRevocations.get(ws.data)) {
          ws.close(1012, "Public-folder access changed");
          return;
        }
        const restricted =
          publicFolderChannels.get(ws.data) ?? new Set<string>();
        restricted.add(msg.channel);
        publicFolderChannels.set(ws.data, restricted);
      }
      subscribeToChannel(ws, msg.channel);
      if (msg.replay) {
        await syncSubscription(ws, msg.channel, msg.since, logger, {
          frameReceivedAt,
          authorizeMs: Date.now() - frameReceivedAt,
          replayLimit: msg.replayLimit,
          pageRead: msg,
          readCheckId: msg.readCheckId,
          pending,
        });
      }
      if (
        isCompactionNoticeChannel(msg.channel) &&
        ws.data.channels.has(msg.channel)
      ) {
        chatCompaction?.joined(msg.channel);
      }
    } catch (err) {
      const { isPassingDatabaseFailure } = await import("../../database/pool");
      if (err instanceof Error && isPassingDatabaseFailure(err)) {
        returnUnansweredSubscribe(ws, pending);
      }
      logFrameFailure(ws, frameType, parseError(err), logger);
    } finally {
      endSubscribe(ws.data, msg.channel, pending);
    }
  } catch (err) {
    logFrameFailure(ws, frameType, parseError(err), logger);
  }
}

function logFrameFailure(
  ws: RealtimePeer,
  frameType: WsClientMessage["type"] | undefined,
  // parseError keeps the driver cause (DB timeout, constraint).
  error: Error,
  logger: EndpointLogger,
): void {
  logger.error("[WS] Failed to process client message", {
    error: error.message,
    frameType,
    requestId: ws.data.requestId,
    occurrenceEvidence: { requestId: ws.data.requestId, frameType },
  });
}

// ============================================================================
// HTTP EVENT STREAM (/ws/events): fallback for a blocked WebSocket upgrade
// ============================================================================

/** Open /ws/events streams by id: a frame POST finds its stream here. */
const eventStreams = new Map<string, EventStreamPeer | LongPollPeer>();

function longPollResponse(streamId: string, result: LongPollResult): Response {
  const body: LongPollResponse = { streamId, ...result };
  return Response.json(body, {
    status: 200,
    headers: { "Cache-Control": "no-store, no-transform" },
  });
}

/** How long ago this node last heard from a page's connection, if it has it. */
function connectionHeardMsAgo(requestId: string | null): number | undefined {
  if (requestId === null || !WS_REQUEST_ID.test(requestId)) {
    return undefined;
  }
  for (const { data } of wsClients) {
    if (data.requestId === requestId && data.lastInboundAt !== undefined) {
      return Math.max(0, Date.now() - data.lastInboundAt);
    }
  }
  return undefined;
}

async function answerLineCheck(
  req: Request,
  url: URL,
): Promise<LineCheckAnswer> {
  const requestId = url.searchParams.get(LINE_CHECK_REQUEST_PARAM);
  return {
    error: EVENT_STREAM_UNKNOWN,
    heardMsAgo: connectionHeardMsAgo(
      url.searchParams.get(LINE_CHECK_CONNECTION_PARAM),
    ),
    ...(requestId !== null &&
      WS_REQUEST_ID.test(requestId) && {
        requestArrived: await sendArrival(req, requestId),
      }),
  };
}

/** One poll of an open long-poll stream (`lp=1&streamId=…&ack=N`). */
async function pollLongPollStream(
  req: Request,
  url: URL,
  suspendIdleTimeout: () => void,
): Promise<Response> {
  if (isCrossSiteStreamRequest(req, url)) {
    return new Response("Forbidden", { status: 403 });
  }
  const streamId = url.searchParams.get(EVENT_STREAM_ID_PARAM) ?? "";
  if (streamId === LINE_CHECK_STREAM_ID) {
    const answer = await answerLineCheck(req, url);
    // The reserved reachability check answered successfully. Keep the
    // legacy JSON shape for clients that recognize it during rollout.
    return Response.json(answer, {
      headers: { "Cache-Control": "no-store" },
    });
  }
  const peer = eventStreams.get(streamId);
  if (!(peer instanceof LongPollPeer)) {
    // Another node holds the stream, or it already ended: the page
    // reconnects and resubscribes from its cursors.
    return Response.json(
      { error: EVENT_STREAM_UNKNOWN },
      { status: 404, headers: { "Cache-Control": "no-store" } },
    );
  }
  const ack = Number(url.searchParams.get(EVENT_STREAM_ACK_PARAM) ?? "0");
  peer.data.lastInboundAt = Date.now();
  // The hold can outlast Bun's request idle timer.
  suspendIdleTimeout();
  const result = await peer.poll(
    Number.isSafeInteger(ack) && ack >= 0 ? ack : 0,
    req.signal,
  );
  return longPollResponse(streamId, result);
}

const EVENT_STREAM_HEADERS = {
  "Content-Type": "text/event-stream; charset=utf-8",
  // no-transform keeps compressing proxies (and Caddy encode) off the body.
  "Cache-Control": "no-cache, no-store, no-transform",
  "X-Accel-Buffering": "no",
  "X-Content-Type-Options": "nosniff",
} as const;

/** 32 random bytes: the stream id is the credential its frame POSTs carry. */
function newEventStreamId(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Buffer.from(bytes).toString("base64url");
}

/** Host the browser addressed (the edge forwards it). */
function requestHost(req: Request, url: URL): string {
  return (
    req.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    req.headers.get("host") ||
    url.host
  );
}

/**
 * A page of another site must never open or feed a stream with this
 * visitor's cookies. Same-origin fetches send no Origin on GET, so the
 * browser's Sec-Fetch-Site decides; an Origin, when present, must match.
 */
function isCrossSiteStreamRequest(req: Request, url: URL): boolean {
  const fetchSite = req.headers.get("sec-fetch-site");
  if (fetchSite === "cross-site" || fetchSite === "same-site") {
    return true;
  }
  const origin = req.headers.get("origin");
  return origin !== null && URL.parse(origin)?.host !== requestHost(req, url);
}

/**
 * Same relation the upgrade records, for a request that may carry no Origin:
 * a same-origin fetch is our own page.
 */
function eventStreamOriginRelation(req: Request, url: URL): string {
  if (
    !req.headers.has("origin") &&
    req.headers.get("sec-fetch-site") === "same-origin"
  ) {
    return "public-app";
  }
  return describeWsUpgradeOrigin(req.headers, url, coreEnv.NEXT_PUBLIC_APP_URL)
    .originRelation;
}

function retainBrowserSocketProgress(
  data: WsConnectionDataWithProxy,
  stage: Parameters<typeof recordWebsocketProgress>[1]["stage"],
  closeCode: number | null = null,
): void {
  const unexpectedBrowserClose =
    stage === "closed" &&
    data.browserHandshake &&
    data.browserHeartbeat &&
    closeCode !== 1000 &&
    closeCode !== 1001 &&
    closeCode !== 1005 &&
    closeCode !== WS_SERVER_RESTART_CODE;
  if (
    !data.requestId ||
    (!data.upgradeEvidence?.clientRetried &&
      !unexpectedBrowserClose &&
      // A page that repeats a subscribe reports the socket: keep what waits.
      data.waitingSubscribes === undefined)
  ) {
    return;
  }
  const now = Date.now();
  void recordWebsocketProgress(data.requestId, {
    stage,
    elapsedMs: now - data.connectedAt,
    lastInboundAgeMs: Math.max(0, now - data.lastInboundAt),
    pingWrite: data.lastPingWrite ?? null,
    heartbeatWrite: data.lastBrowserHeartbeatWrite ?? null,
    lastInboundFrame: data.lastInboundFrame ?? null,
    pongCount: data.pongCount,
    closeCode,
    waitingSubscribes: data.waitingSubscribes,
  });
}

async function openEventStream(
  req: Request,
  url: URL,
  logger: EndpointLogger,
  transportPeer: { address: string; port: number } | null,
  suspendIdleTimeout: () => void,
  health: ConnectionHealth,
): Promise<Response> {
  if (isCrossSiteStreamRequest(req, url)) {
    return new Response("Forbidden", { status: 403 });
  }
  const receivedAt = Date.now();
  const suppliedRequestId = url.searchParams.get("requestId");
  const requestId =
    suppliedRequestId && WS_REQUEST_ID.test(suppliedRequestId)
      ? suppliedRequestId
      : undefined;
  const documentBuildId = readPageBuildId(
    url.searchParams.get(WS_DOCUMENT_BUILD_PARAM),
  );
  const ingressRequestId = readWsIngressRequestId(req.headers);
  const clientRetry = url.searchParams.get("retry") === "1";
  const suppliedDropId = url.searchParams.get("firstDropRequestId");
  const firstDropRequestId =
    clientRetry && suppliedDropId && WS_REQUEST_ID.test(suppliedDropId)
      ? suppliedDropId
      : null;
  // An attempt that got this far reached us, whatever we answered: an outage
  // report must not read it as a request the visitor's network lost.
  const recordNotOpened = (status: number | null): void => {
    if (!requestId) {
      return;
    }
    void recordRequestReceipt(
      requestId,
      {
        outcome:
          status === null
            ? "websocket-upgrade-aborted"
            : "websocket-upgrade-refused",
        receivedBytes: null,
        contentLength: null,
        elapsedMs: Date.now() - receivedAt,
        at: Date.now(),
        responseStatus: status,
        ...(ingressRequestId ? { ingressRequestId } : {}),
      },
      undefined,
      "websocket",
    );
  };
  const auth = await authenticateWsRequest(req, logger);
  if (auth === "unavailable") {
    recordNotOpened(503);
    return databaseUnavailableResponse();
  }
  if (!auth) {
    recordNotOpened(401);
    const cookieHeader = req.headers.get("cookie") ?? "";
    logger.info("[WS] Event stream refused - no lead id (cookie or ticket)", {
      requestId,
      firstDropRequestId,
      documentBuildId,
      ingressRequestId,
      clientRetry,
      fetchSite: req.headers.get("sec-fetch-site"),
      hasCookieHeader: cookieHeader.length > 0,
      cookieNames: describeCookieNames(cookieHeader),
      ...describeWsUpgradeCredentials(cookieHeader, url.searchParams),
      userAgentFamily: userAgentFamily(req.headers.get("user-agent")),
    });
    return new Response("Missing lead id", {
      status: 401,
      headers: { "Cache-Control": "no-store" },
    });
  }
  if (req.signal.aborted) {
    recordNotOpened(null);
    return new Response(null, { status: 204 });
  }
  // The trusted edge marks its last lane after the peer stops admitting.
  if (
    isWebSocketDrainActive() &&
    req.headers.get(EDGE_LAST_LANE_HEADER) !== "1"
  ) {
    recordNotOpened(503);
    return new Response("Server draining", {
      status: 503,
      headers: { "Retry-After": "1", "Cache-Control": "no-store" },
    });
  }
  const connectedAt = Date.now();
  const streamId = newEventStreamId();
  const longPoll = url.searchParams.get(EVENT_STREAM_LONG_POLL_PARAM) === "1";
  if (clientRetry && requestId) {
    // Without this an outage report cannot tell a stream request that never
    // arrived from one we answered and the path held back.
    void recordRequestReceipt(
      requestId,
      {
        outcome: longPoll ? "long-poll-opened" : "event-stream-opened",
        receivedBytes: null,
        contentLength: null,
        elapsedMs: connectedAt - receivedAt,
        at: connectedAt,
        ...(ingressRequestId ? { ingressRequestId } : {}),
      },
      undefined,
      "websocket",
    );
  }
  const peerData: EventStreamPeer["data"] = {
    user: auth.user,
    socketAuthSource: auth.source,
    sessionId: auth.sessionId,
    channels: new Set<string>(),
    connectedAt,
    lastInboundAt: connectedAt,
    pongCount: 0,
    requestId,
    restartFrame: url.searchParams.get("rf") === "1" || undefined,
    subscribeRefusalFrame:
      url.searchParams.get(WS_SUBSCRIBE_REFUSAL_PARAM) === "1" || undefined,
    browserHeartbeat: true,
    browserHandshake: true,
    eventStream: true,
    upgradeEvidence: {
      documentBuildId,
      ingressRequestId,
      previousSocketRequestId: firstDropRequestId,
      initialChannelRequested: false,
      clientRetried: clientRetry,
      originRelation: eventStreamOriginRelation(req, url),
    },
    transportPeerPort: transportPeer?.port,
    lineMoment:
      readLineMoment(url.searchParams.get(LINE_MOMENT_PARAM)) ?? undefined,
    securityIp: securityClientIp(req.headers, transportPeer?.address),
    userAgent: req.headers.get("user-agent") ?? undefined,
  };
  const onClosed = (
    closed: EventStreamPeer | LongPollPeer,
    code: number,
    reason: string,
  ): void => {
    // Keep an original transport's close evidence without replacing a
    // reconnect's response-preparation receipt when its request is canceled.
    if (!clientRetry) {
      retainBrowserSocketProgress(closed.data, "closed", code);
    }
    if (closed instanceof EventStreamPeer) {
      eventStreams.delete(closed.streamId);
    }
    wsClients.delete(closed);
    health.closed(closed.data, code, Date.now());
    const channelCount = closed.data.channels.size;
    unsubscribeFromAll(closed);
    logger.debug("[WS] Event stream closed", {
      requestId: closed.data.requestId,
      longPoll: closed instanceof LongPollPeer,
      code,
      reason,
      connectedForMs: Date.now() - closed.data.connectedAt,
      channelCount,
    });
  };
  if (longPoll) {
    const pollPeer = new LongPollPeer({
      streamId,
      data: peerData,
      holdMs: LONG_POLL_HOLD_MS,
      idleMs: LONG_POLL_IDLE_MS,
      onClosed,
      onReleased: ({ streamId: released }): void => {
        eventStreams.delete(released);
      },
    });
    eventStreams.set(streamId, pollPeer);
    wsClients.add(pollPeer);
    recordWsOpen();
    health.opened(peerData, "long-poll");
    recordWsBrowserHeartbeatWrite(
      pollPeer.data,
      pollPeer.send(WS_BROWSER_HEARTBEAT_FRAME),
      connectedAt,
    );
    logger.debug("[WS] Long-poll event stream opened", {
      requestId,
      firstDropRequestId,
      documentBuildId,
      ingressRequestId,
      socketAuthSource: auth.source,
    });
    // The first answer opens the stream and carries the heartbeat.
    const answer = await pollPeer.poll(0, req.signal);
    retainBrowserSocketProgress(
      peerData,
      req.signal.aborted ? "response-aborted" : "response-prepared",
    );
    return longPollResponse(streamId, answer);
  }
  const peer = new EventStreamPeer({
    streamId,
    data: peerData,
    onClosed,
  });
  eventStreams.set(streamId, peer);
  wsClients.add(peer);
  recordWsOpen();
  health.opened(peerData, "event-stream");
  // The body cancel callback also ends the peer; the abort signal is the
  // earlier of the two on some runtimes.
  req.signal.addEventListener("abort", () => peer.terminate(), {
    once: true,
  });
  recordWsBrowserHeartbeatWrite(
    peer.data,
    peer.send(WS_BROWSER_HEARTBEAT_FRAME),
    connectedAt,
  );
  // The heartbeat on the ping interval keeps the stream alive; Bun's
  // request idle timer must not cut it in between.
  suspendIdleTimeout();
  logger.debug("[WS] Event stream opened", {
    requestId,
    firstDropRequestId,
    documentBuildId,
    ingressRequestId,
    socketAuthSource: auth.source,
  });
  retainBrowserSocketProgress(peerData, "response-prepared");
  return new Response(peer.body, {
    status: 200,
    headers: EVENT_STREAM_HEADERS,
  });
}

/** Frames a /ws/events page sends: what a socket's send() would carry. */
async function postEventStreamFrames(
  req: Request,
  url: URL,
  logger: EndpointLogger,
  health: ConnectionHealth,
  onBodyRead?: (durationMs: number) => void,
): Promise<Response> {
  if (isCrossSiteStreamRequest(req, url)) {
    return new Response("Forbidden", { status: 403 });
  }
  const peer = eventStreams.get(
    url.searchParams.get(EVENT_STREAM_ID_PARAM) ?? "",
  );
  if (!peer || peer.readyState !== 1) {
    // Another node holds the stream, or it already ended: the page
    // reconnects and resubscribes from its cursors.
    return Response.json(
      { error: EVENT_STREAM_UNKNOWN },
      { status: 404, headers: { "Cache-Control": "no-store" } },
    );
  }
  const declaredLengthHeader = req.headers.get("content-length");
  const declaredLength =
    declaredLengthHeader !== null ? Number(declaredLengthHeader) : null;
  const contentLength =
    declaredLength !== null && Number.isFinite(declaredLength)
      ? declaredLength
      : null;
  if (contentLength !== null && contentLength > MAX_WS_CLIENT_FRAME_BYTES) {
    return new Response("Frames too large", { status: 413 });
  }
  let text: string;
  const bodyStartedAt = Date.now();
  try {
    text = await req.text();
    onBodyRead?.(Date.now() - bodyStartedAt);
  } catch (err) {
    const errorMessage = parseError(err).message;
    if (isEventStreamBodyReadAbort(req.signal.aborted, errorMessage)) {
      logger.info(OperationalOutcome.WS_EVENT_STREAM_POST_ABORTED, {
        requestId: peer.data.requestId,
        contentLength,
        contentType: req.headers.get("content-type"),
        signalAborted: req.signal.aborted,
        error: errorMessage,
      });
      return new Response("Client aborted", { status: 499 });
    }
    logger.warn("[WS] Ignored malformed event stream frame post", {
      requestId: peer.data.requestId,
      contentLength,
      receivedBytes: null,
      reason: "body-read",
      schemaIssue: null,
      contentType: req.headers.get("content-type"),
      signalAborted: req.signal.aborted,
      error: errorMessage,
    });
    return new Response("Malformed frames", { status: 400 });
  }
  if (text.length > MAX_WS_CLIENT_FRAME_BYTES) {
    return new Response("Frames too large", { status: 413 });
  }
  const parsed = parseEventStreamPostBody(text, contentLength);
  if (!parsed.ok) {
    logger.warn("[WS] Ignored malformed event stream frame post", {
      requestId: peer.data.requestId,
      contentLength,
      receivedBytes: parsed.receivedBytes,
      reason: parsed.reason,
      schemaIssue: parsed.schemaIssue,
      contentType: req.headers.get("content-type"),
    });
    return new Response("Malformed frames", { status: 400 });
  }
  const { frames } = parsed;
  peer.data.lastInboundAt = Date.now();
  for (const frame of frames) {
    if (peer.readyState !== 1) {
      break;
    }
    await handleClientFrame(peer, frame, logger, health);
  }
  return new Response(null, {
    status: 204,
    headers: { "Cache-Control": "no-store" },
  });
}

// ============================================================================
// SERVER FACTORY
// ============================================================================

/**
 * Next.js runs on this offset above the main port (internal only).
 * Main port 3000 → Next.js on 3100 (internal, vibe dev)
 * Main port 3001 → Next.js on 3101 (internal, vibe start)
 * Large offset avoids collision between dev and start running simultaneously.
 */
export const NEXT_PORT_OFFSET = 100;

function upgradeWebSocket(
  server: Server<WsConnectionDataWithProxy>,
  request: Request,
  options: Parameters<Server<WsConnectionDataWithProxy>["upgrade"]>[1],
): boolean {
  const startedAt = Date.now();
  try {
    return server.upgrade(request, options);
  } finally {
    recordWsNativeUpgrade(startedAt, Date.now());
  }
}

interface WebSocketServerOptions {
  /** Main public-facing port */
  port: number;
  /** Actual app port when Vite falls back from the preferred internal port. */
  appPort?: number;
  isRendererReady?: () => boolean;
  isDevSsrPriming?: () => boolean;
  /** Permit overlapping listeners during a production handoff. */
  reusePort?: boolean;
  logger: EndpointLogger;
  /** Optional hostname (default: "0.0.0.0") */
  hostname?: string;
}

export interface WebSocketServerHandle {
  /** Stop the Bun server */
  stop: () => void;
  /** Open /ws sockets and how many of them are remote-instance connectors. */
  clientCount: () => { clients: number; connectors: number };
  /**
   * Close every /ws socket with 1012 "Service Restart" while the server keeps
   * running (deploy drain): browsers and connectors reconnect, which lands
   * them on the peer node once this one is out of rotation. Returns the count.
   */
  closeClients: () => number;
  /** Internal Next.js port (main port + NEXT_PORT_OFFSET) */
  nextPort: number;
}

/**
 * Start the Bun proxy + WebSocket server on the main port.
 * WebSocket upgrades to /ws are handled in-process.
 * All other requests are proxied to Next.js on port + NEXT_PORT_OFFSET.
 *
 * IMPORTANT: This function must only be called in Bun runtime context.
 */
export function startWebSocketServer(
  options: WebSocketServerOptions,
): WebSocketServerHandle {
  // Default to "::" which binds both IPv4 and IPv6 on Linux
  // so Chrome's localhost→[::1] resolution works alongside IPv4 curl/fetch.
  const { port, logger, hostname = "::" } = options;
  const nextPort = options.appPort ?? port + NEXT_PORT_OFFSET;
  let shuttingDown = false;
  const heartbeatSockets = new Set<
    ServerWebSocket<WsConnectionDataWithProxy>
  >();

  const connectionHealth = createConnectionHealth(logger);
  const adapter = getPubSubAdapter();
  const hasPage = async (channel: string): Promise<boolean> =>
    adapter.countSubscribers
      ? (await adapter.countSubscribers(channel)) > 0
      : [...(channels.get(channel) ?? [])].some(
          (peer) => peer.readyState === 1,
        );
  const compaction = new ChatCompaction(
    hasPage,
    (channel, event, data) => adapter.publish(channel, event, data),
    logger,
    isDrainRequested,
  );
  chatCompaction = compaction;
  const departures = new IncognitoDepartures(
    hasPage,
    (left) => stopLeftAnswer(left, logger),
    logger,
  );
  incognitoDepartures = departures;
  const unsubscribeCompaction = adapter.subscribe(
    COMPACTION_CONTROL_CHANNEL,
    (event, data) => compaction.receive(event, data),
  );

  const server = Bun.serve<WsConnectionDataWithProxy>({
    port,
    hostname,
    reusePort: options.reusePort ?? true,
    // Bun applies this default to each HTTP request, including reused sockets.
    idleTimeout: HTTP_IDLE_TIMEOUT_SECONDS,
    // Bun's default is 128 MB and counts chunked bodies too (answers 413).
    // The app's own limit (MAX_REQUEST_BODY_BYTES) only sees what gets past.
    maxRequestBodySize: MAX_SERVER_REQUEST_BODY_BYTES,

    async fetch(req, bunServer): Promise<Response> {
      const url = new URL(req.url);

      // ── Internal broadcast endpoint - called by Next.js to emit WS events ──
      // Next.js runs in a separate process and can't call broadcastLocal() directly,
      // so it POSTs here and the proxy calls broadcastLocal() in-process.
      // Restricted to loopback — only this machine's app process may POST here.
      // The server listens on "::", so a v4 loopback peer arrives as the
      // IPv4-mapped form "::ffff:127.0.0.1"; accept all loopback spellings.
      if (url.pathname === "/ws/broadcast" && req.method === "POST") {
        const remoteIp = bunServer.requestIP(req)?.address ?? "";
        if (!isLoopbackAddress(remoteIp)) {
          return new Response("Forbidden", { status: 403 });
        }
        recordWsBroadcastPost();
        try {
          const parsedBody = broadcastBodySchema.safeParse(await req.json());
          if (!parsedBody.success) {
            return new Response("Invalid broadcast body", { status: 400 });
          }
          if ("type" in parsedBody.data) {
            broadcastLocalBatch(parsedBody.data.events);
          } else {
            // Publish through the pub/sub adapter (NOT broadcastLocalToAll
            // directly): the adapter fans out to WS sockets AND fires any
            // in-process server-side subscribers (KeyedRemoteSignal). This makes
            // the hub the authoritative cross-process bus — a loopback POST from
            // another process reaches BOTH WS-client subscribers and in-hub
            // inline subscribers, so publish/subscribe co-locate freely.
            getPubSubAdapter().publish(
              parsedBody.data.channel,
              parsedBody.data.event,
              parsedBody.data.data,
            );
          }
          return new Response("ok", { status: 200 });
        } catch (err) {
          logger.error("[WS] /ws/broadcast POST failed to parse body", {
            error: err instanceof Error ? err.message : String(err),
          });
          return new Response("Bad Request", { status: 400 });
        }
      }

      if (url.pathname === COMPACTION_HUB_PATH && req.method === "POST") {
        if (!isLoopbackAddress(bunServer.requestIP(req)?.address ?? "")) {
          return new Response("Forbidden", { status: 403 });
        }
        const proof = req.headers.get(COMPACTION_PROOF_HEADER);
        if (!proof) {
          return new Response("Forbidden", { status: 403 });
        }
        const rawBody = await req.text();
        if (!acceptsCompactionRequest(rawBody, proof)) {
          return new Response("Forbidden", { status: 403 });
        }
        const body = compactionHubRequestSchema.safeParse(JSON.parse(rawBody));
        if (!body.success) {
          return new Response("Invalid chat compaction request", {
            status: 400,
          });
        }
        const { userId, threadId } = body.data;
        const channel = compactionNoticeChannel(userId, threadId);
        if (body.data.type === "choose") {
          compaction.choose(channel, body.data.id, body.data.choice);
          return new Response(null, { status: 204 });
        }
        bunServer.timeout(req, 0);
        const { notice } = body.data;
        const connection = new AbortController();
        const signal = combineAbortSignals([req.signal, connection.signal]);
        const encoder = new TextEncoder();
        const stream = new ReadableStream<Uint8Array>({
          start(controller): void {
            controller.enqueue(encoder.encode("\n"));
            void compaction
              .wait(channel, notice, signal, () => {
                if (!signal.aborted) {
                  controller.enqueue(encoder.encode("\n"));
                }
              })
              .then((choice) => {
                if (!signal.aborted) {
                  controller.enqueue(encoder.encode(JSON.stringify(choice)));
                  controller.close();
                }
                return undefined;
              });
          },
          cancel(): void {
            connection.abort();
          },
        });
        return new Response(stream, {
          headers: { "content-type": "application/json" },
        });
      }

      if (process.env["VIBE_POD"] === "true") {
        const { requirePodLogin } = await import("./pod-login");
        const denial = await requirePodLogin(
          req,
          url,
          logger,
          isLoopbackAddress(bunServer.requestIP(req)?.address ?? ""),
        );
        if (denial) {
          return denial;
        }
      }

      // ── Line check over a socket: answered on open, the page closes ──────
      if (
        url.pathname === EVENT_STREAM_PATH &&
        req.headers.get("upgrade")?.toLowerCase() === "websocket" &&
        url.searchParams.get(EVENT_STREAM_ID_PARAM) === LINE_CHECK_STREAM_ID
      ) {
        if (isCrossSiteStreamRequest(req, url)) {
          return new Response("Forbidden", { status: 403 });
        }
        const upgraded = upgradeWebSocket(bunServer, req, {
          data: {
            user: {
              isPublic: true,
              leadId: LINE_CHECK_STREAM_ID,
              roles: [UserPermissionRole.PUBLIC],
            } satisfies JwtPayloadType,
            channels: new Set<string>(),
            connectedAt: Date.now(),
            lastInboundAt: Date.now(),
            pongCount: 0,
            lineCheckAnswer: await answerLineCheck(req, url),
          } satisfies WsConnectionDataWithProxy,
        });
        return upgraded
          ? new Response(null, { status: 101 })
          : new Response("WebSocket upgrade failed", { status: 426 });
      }

      // ── HTTP event stream: the fallback when the upgrade cannot pass ─────
      if (
        url.pathname === EVENT_STREAM_PATH &&
        req.method === "GET" &&
        url.searchParams.get(EVENT_STREAM_LONG_POLL_PARAM) === "1" &&
        url.searchParams.has(EVENT_STREAM_ID_PARAM)
      ) {
        return await pollLongPollStream(req, url, () => {
          bunServer.timeout(req, 0);
        });
      }
      if (url.pathname === EVENT_STREAM_PATH && req.method === "GET") {
        return await openEventStream(
          req,
          url,
          logger,
          bunServer.requestIP(req),
          () => {
            bunServer.timeout(req, 0);
          },
          connectionHealth,
        );
      }
      if (url.pathname === EVENT_STREAM_PATH && req.method === "POST") {
        const requestId = url.searchParams.get("requestId");
        if (requestId === null || isCrossSiteStreamRequest(req, url)) {
          return await postEventStreamFrames(
            req,
            url,
            logger,
            connectionHealth,
          );
        }
        const startedAt = Date.now();
        const ingressRequestId = readWsIngressRequestId(req.headers);
        let bodyReadMs: number | null = null;
        // Written again once the body is in: without `bodyReadMs` it never came.
        const recordAdmitted = (): void => {
          void recordRequestReceipt(requestId, {
            outcome: "event-stream-post-admitted",
            receivedBytes: null,
            contentLength: null,
            elapsedMs: 0,
            bodyReadMs,
            at: startedAt,
            ...(ingressRequestId ? { ingressRequestId } : {}),
          });
        };
        recordAdmitted();
        const response = await postEventStreamFrames(
          req,
          url,
          logger,
          connectionHealth,
          (durationMs) => {
            bodyReadMs = durationMs;
            recordAdmitted();
          },
        );
        const at = Date.now();
        void recordRequestReceipt(requestId, {
          outcome: "event-stream-post-returned",
          responseStatus: response.status,
          receivedBytes: null,
          contentLength: null,
          elapsedMs: at - startedAt,
          bodyReadMs,
          at,
          ...(ingressRequestId ? { ingressRequestId } : {}),
        });
        return response;
      }

      // ── Proxy non-/ws WebSocket upgrades to internal Next.js (e.g. HMR) ──
      if (
        url.pathname !== "/ws" &&
        req.headers.get("upgrade")?.toLowerCase() === "websocket"
      ) {
        const targetUrl = `ws://127.0.0.1:${String(nextPort)}${url.pathname}${url.search}`;
        // Open upstream WS connection, then upgrade the browser connection.
        // Messages are bridged in the websocket handlers below.
        // Forward the subprotocol (e.g. "vite-hmr") so Vite accepts the connection.
        const subprotocol =
          req.headers.get("sec-websocket-protocol") ?? undefined;
        const upstream = new WebSocket(
          targetUrl,
          subprotocol ? [subprotocol] : undefined,
        );
        const upgraded = upgradeWebSocket(bunServer, req, {
          data: {
            user: {
              isPublic: true,
              leadId: "__proxy__",
              roles: [UserPermissionRole.PUBLIC],
            } satisfies JwtPayloadType,
            channels: new Set<string>(),
            connectedAt: Date.now(),
            lastInboundAt: Date.now(),
            pongCount: 0,
            proxyWs: upstream,
          } satisfies WsConnectionDataWithProxy,
        });
        if (!upgraded) {
          upstream.close();
          return new Response("WebSocket upgrade failed", { status: 426 });
        }
        return new Response(null, { status: 101 });
      }

      // ── WebSocket upgrade at /ws ──────────────────────────────────────────
      if (
        url.pathname === "/ws" &&
        req.headers.get("upgrade")?.toLowerCase() === "websocket"
      ) {
        const channel = url.searchParams.get("channel");
        const localeParam = url.searchParams.get("locale");
        const localeParse = wsLocaleSchema.safeParse(localeParam);
        const upgradeLocale: CountryLanguage | null = localeParse.success
          ? localeParse.data
          : null;
        const suppliedRequestId = url.searchParams.get("requestId");
        const requestId =
          suppliedRequestId && WS_REQUEST_ID.test(suppliedRequestId)
            ? suppliedRequestId
            : undefined;

        const browserHandshake = req.headers.has("origin");
        const documentBuildId = browserHandshake
          ? readPageBuildId(url.searchParams.get(WS_DOCUMENT_BUILD_PARAM))
          : null;
        const ingressRequestId = readWsIngressRequestId(req.headers);
        const transportPeer = bunServer.requestIP(req);
        const securityIp = securityClientIp(
          req.headers,
          transportPeer?.address,
        );
        const handshakeStartedAt = performance.now();
        const recordUpgradeRefusal = (status: number): void => {
          if (!browserHandshake || !requestId || req.signal.aborted) {
            return;
          }
          void recordRequestReceipt(
            requestId,
            {
              outcome: "websocket-upgrade-refused",
              receivedBytes: null,
              contentLength: null,
              elapsedMs: Math.round(performance.now() - handshakeStartedAt),
              at: Date.now(),
              responseStatus: status,
              ...(ingressRequestId ? { ingressRequestId } : {}),
            },
            undefined,
            "websocket",
          );
        };
        const abortedBeforeAuth = req.signal.aborted;
        const clientRetry = url.searchParams.get("retry") === "1";
        const suppliedDropId = url.searchParams.get("firstDropRequestId");
        const firstDropRequestId =
          clientRetry &&
          requestId &&
          suppliedDropId &&
          WS_REQUEST_ID.test(suppliedDropId)
            ? suppliedDropId
            : undefined;
        const retryStartedAt =
          requestId && clientRetry ? Date.now() : undefined;
        const clientReportedDropCause =
          url.searchParams.get("restart") === "1"
            ? "server-restart"
            : undefined;
        const webSocketKeyLength = readWebSocketKeyLength(req.headers);
        if (webSocketKeyLength !== 24) {
          // No server can upgrade this handshake: the client or a proxy on
          // its path sent no RFC 6455 key or a key of the wrong length, and
          // Bun refuses it after auth (prod lP2VJzevz2LFq1KB 2026-12-07
          // 22:39: one guest tab, seven retries, each refused in 0 ms with
          // every other upgrade header valid). Answer the malformed request
          // before auth, counted with the evidence that names the sender.
          logger.info(OperationalOutcome.WS_MALFORMED_HANDSHAKE_KEY, {
            requestId,
            firstDropRequestId,
            documentBuildId,
            ingressRequestId,
            browserHandshake,
            clientRetry,
            userAgentFamily: userAgentFamily(req.headers.get("user-agent")),
            upgradeEvidence: describeUpgradeHeaders(req.headers),
          });
          // Tell the page why: a browser sees only 1006 for this answer.
          const refusalCookie = wsHandshakeRefusalCookie(
            WsHandshakeRefusalReason.MALFORMED_KEY,
            requestId,
            isHttpsRequest(req, url),
          );
          recordUpgradeRefusal(400);
          return new Response("Malformed WebSocket handshake", {
            status: 400,
            headers: refusalCookie ? { "Set-Cookie": refusalCookie } : {},
          });
        }
        if (retryStartedAt !== undefined) {
          logger.info("[WS] Reconnect handshake reached server", {
            requestId,
            firstDropRequestId,
            documentBuildId,
            ingressRequestId,
            clientReportedDropCause,
          });
        }
        // A self-hub socket comes from this host's own process.
        const selfHub =
          url.searchParams.get(WS_SELF_HUB_PARAM) === "1" &&
          !req.headers.has("origin") &&
          isLoopbackAddress(bunServer.requestIP(req)?.address ?? "");
        const logAuthAbort = (): void => {
          if (requestId === undefined) {
            return;
          }
          const elapsedMs = Math.round(performance.now() - handshakeStartedAt);
          void recordRequestReceipt(
            requestId,
            {
              outcome: "websocket-auth-aborted",
              receivedBytes: null,
              contentLength: null,
              elapsedMs,
              at: Date.now(),
              ...(ingressRequestId ? { ingressRequestId } : {}),
            },
            undefined,
            "websocket",
          );
          logger.info("[WS] Browser left while handshake auth was pending", {
            requestId,
            firstDropRequestId,
            ingressRequestId,
            documentBuildId,
            clientRetry,
            handshakeElapsedMs: elapsedMs,
          });
        };
        // Retain listener evidence when the browser leaves and auth never
        // settles in time to produce the final upgrade receipt.
        if (browserHandshake && requestId && !abortedBeforeAuth) {
          req.signal.addEventListener("abort", logAuthAbort, { once: true });
        }
        const auth = await authenticateWsRequest(req, logger, {
          selfHub,
        }).finally(() => req.signal.removeEventListener("abort", logAuthAbort));
        const abortedAfterAuth = req.signal.aborted;
        const authElapsedMs = Math.round(
          performance.now() - handshakeStartedAt,
        );

        if (auth === "unavailable") {
          recordUpgradeRefusal(503);
          return databaseUnavailableResponse();
        }

        // A self-hub caller is waiting on the principal's private channel.
        // A guest upgrade would report the signal as ready before its first
        // subscribe is denied. Fail the handshake so the caller sees the loss.
        if (selfHub && auth?.source === "rejected-query") {
          return new Response("Self-hub identity rejected", { status: 403 });
        }

        if (!auth) {
          const cookieHeader = req.headers.get("cookie") ?? "";
          const credentials = describeWsUpgradeCredentials(
            cookieHeader,
            url.searchParams,
          );
          const userAgent = req.headers.get("user-agent") ?? undefined;
          const ip =
            req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
            bunServer.requestIP(req)?.address ??
            undefined;
          // Verified search crawlers never get a lead cookie (lead-id
          // middleware), so their rendered page cannot open a socket. Name
          // them apart from a browser that lost or blocks its cookies.
          const verifiedCrawler = await verifyCrawler(userAgent, ip, {
            timeoutMs: 150,
          });
          // Auth accepts EITHER httpOnly cookies (browser) OR ?token/?leadId
          // query params (server-to-server self-connections, e.g.
          // KeyedRemoteSignal's openHubWs). Log which was even attempted so a
          // rejection is unambiguous: a self-connection that reaches here lost
          // its leadId query param, a browser one lost its cookies.
          const upgradeOrigin = describeWsUpgradeOrigin(
            req.headers,
            url,
            coreEnv.NEXT_PUBLIC_APP_URL,
          );
          const fetchSite = req.headers.get("sec-fetch-site");
          // Our own page (it stamps its build id on the upgrade URL, same
          // origin, our public app) sending NO Cookie header at all: the
          // browser cleared or blocks this site's storage. The document that
          // booted the page always set the lead cookie, so there is no
          // identity to recover server-side. Same proof as the HTTP path
          // (API_SESSION_COOKIES_CLEARED, middleware). Prod Kbwum2
          // (2026-12-08 06:07): a Firefox tab whose socket was authenticated
          // for 72 s, closed 1001 as the browser dropped its cookies, then
          // retried cookieless while its credits reads got the same refusal.
          const cookiesClearedByBrowser = isAppUpgradeWithoutCookies({
            documentBuildId,
            verifiedCrawler: verifiedCrawler !== null,
            cookieHeader,
            searchParams: url.searchParams,
            fetchSite,
            ...upgradeOrigin,
          });
          const declaredCrawler = matchDeclaredCrawler(userAgent);
          const crawlerPageWithoutLead = isCrawlerPageUpgradeWithoutLead({
            crawler: verifiedCrawler !== null || declaredCrawler !== null,
            leadCookieState: credentials.leadCookieState,
            searchParams: url.searchParams,
          });
          const leadlessAppPage =
            !cookiesClearedByBrowser &&
            !crawlerPageWithoutLead &&
            isLeadlessAppPageUpgrade({
              documentBuildId,
              verifiedCrawler: verifiedCrawler !== null,
              cookieHeader,
              leadCookieState: credentials.leadCookieState,
              sessionCookieState: credentials.sessionCookieState,
              searchParams: url.searchParams,
              fetchSite,
              ...upgradeOrigin,
            });
          const foreignUpgrade =
            !cookiesClearedByBrowser &&
            !crawlerPageWithoutLead &&
            !leadlessAppPage &&
            isForeignCookielessUpgrade({
              documentBuildId,
              verifiedCrawler: verifiedCrawler !== null,
              cookieHeader,
              searchParams: url.searchParams,
              userAgent,
              ...upgradeOrigin,
            });
          const refusalMessage = cookiesClearedByBrowser
            ? OperationalOutcome.WS_UPGRADE_SESSION_COOKIES_CLEARED
            : crawlerPageWithoutLead
              ? OperationalOutcome.WS_CRAWLER_PAGE_UPGRADE_REFUSED
              : leadlessAppPage
                ? OperationalOutcome.WS_LEADLESS_PAGE_UPGRADE_REFUSED
                : foreignUpgrade
                  ? OperationalOutcome.WS_FOREIGN_UPGRADE_REFUSED
                  : "[WS] Rejected upgrade - no lead id (cookie or query)";
          const refusalMeta = {
            endpoint: "/ws",
            status: 401,
            requestId,
            firstDropRequestId,
            documentBuildId,
            ingressRequestId,
            requestedChannel: channel !== null,
            browserHandshake: req.headers.has("origin"),
            authElapsedMs,
            clientAborted: req.signal.aborted,
            identityMode: verifiedCrawler
              ? "verified-crawler"
              : req.headers.has("origin")
                ? "browser"
                : "non-browser",
            fetchSite,
            hasLeadCookie: credentials.leadCookieState !== "absent",
            ...credentials,
            userAgent,
            ...upgradeOrigin,
            ip,
            verifiedCrawler: verifiedCrawler?.id ?? null,
            declaredCrawler: declaredCrawler?.crawler ?? null,
            // A retry of an earlier upgrade from the same tab (the browser
            // client's reconnect loop) versus its first attempt.
            clientRetry,
            hasCookieHeader: cookieHeader.length > 0,
            cookieNames: describeCookieNames(cookieHeader),
            hasQueryToken: url.searchParams.has("token"),
            hasQueryLeadId: url.searchParams.has("leadId"),
          };
          if (
            cookiesClearedByBrowser ||
            crawlerPageWithoutLead ||
            leadlessAppPage ||
            foreignUpgrade
          ) {
            logger.info(refusalMessage, refusalMeta);
          } else {
            logger.warn(refusalMessage, {
              ...refusalMeta,
              // Keep each refusal joinable to its ticket, retry and transport receipt.
              occurrenceEvidence: {
                requestId,
                firstDropRequestId,
                ingressRequestId,
                documentBuildId,
                status: 401,
                ...credentials,
                identityMode: refusalMeta.identityMode,
                originRelation: refusalMeta.originRelation,
                hasQueryToken: refusalMeta.hasQueryToken,
                hasQueryTicket: url.searchParams.has("ticket"),
                clientRetry,
              },
            });
          }
          recordUpgradeRefusal(401);
          return new Response("Missing lead id", { status: 401 });
        }
        const { user, source: socketAuthSource } = auth;
        const connectorInstanceId =
          url.searchParams.get("connectorInstanceId") ?? undefined;
        if (connectorInstanceId && !canRegisterConnectorSocket(auth, selfHub)) {
          logger.warn("[WS] Connector upgrade requires a peer session", {
            requestId,
            ingressRequestId,
            socketAuthSource,
            browserHandshake,
          });
          recordUpgradeRefusal(403);
          return new Response("Forbidden", { status: 403 });
        }

        if (channel) {
          if (!upgradeLocale) {
            recordUpgradeRefusal(400);
            return new Response("Missing locale", { status: 400 });
          }
          // Upgrade-time channels are only user/ (connector + server-to-server).
          // Endpoint (ws-*) channels are always subscribed via the post-upgrade
          // message protocol, where the structured descriptor travels — so no
          // descriptor is available (or needed) here.
          const access = await authorizeWsChannel(
            user,
            channel,
            undefined,
            logger,
            upgradeLocale,
            requestId,
          );
          if (!access.allowed) {
            if (access.reason === "lead-lookup-unavailable") {
              recordUpgradeRefusal(503);
              return new Response("Guest lead lookup unavailable", {
                status: 503,
              });
            }
            if (
              access.reason === "channel-format" ||
              (!browserHandshake && access.reason === "descriptor-missing")
            ) {
              logSecurityRejection(logger, {
                endpoint: "/ws",
                reason: access.reason,
                keys: ["channel"],
                ip: securityIp,
                requestId,
              });
            } else {
              const identity = describeSubscribeIdentity(user, channel);
              logger.warn("[WS] Upgrade channel denied", {
                requestId,
                channel,
                socketAuthSource,
                denial: access,
                denialReason: access.reason,
                identityMismatch: identity.identityMismatch,
                browserHandshake,
                clientRetry,
                ip: securityIp,
              });
            }
            recordUpgradeRefusal(403);
            return new Response("Forbidden", { status: 403 });
          }
        }

        // Auth and channel checks can finish after the drain swept the hub.
        // Keep the connection when either its edge or its self-hub caller
        // has no second origin.
        const edgeLastLane = req.headers.get(EDGE_LAST_LANE_HEADER) === "1";
        if (isWebSocketDrainActive() && !selfHub && !edgeLastLane) {
          logger.info("[WS] Upgrade returned to ingress during deploy drain", {
            requestId,
            firstDropRequestId,
            documentBuildId,
            ingressRequestId,
          });
          recordUpgradeRefusal(503);
          return new Response("Server draining", {
            status: 503,
            headers: { "Retry-After": "1" },
          });
        }
        const connectorPeerUserId = connectorInstanceId
          ? (url.searchParams.get(WS_CONNECTOR_PEER_USER_PARAM) ?? undefined)
          : undefined;

        const connectedAt = Date.now();
        const abortedBeforeUpgrade = req.signal.aborted;
        const upgraded = upgradeWebSocket(bunServer, req, {
          data: {
            user,
            socketAuthSource,
            sessionId: auth.sessionId,
            channels: new Set(channel ? [channel] : []),
            connectedAt,
            lastInboundAt: connectedAt,
            pongCount: 0,
            connectorInstanceId,
            connectorPeerUserId,
            requestId,
            selfHub: selfHub || undefined,
            edgeLastLane,
            restartFrame: url.searchParams.get("rf") === "1" || undefined,
            subscribeRefusalFrame:
              url.searchParams.get(WS_SUBSCRIBE_REFUSAL_PARAM) === "1" ||
              undefined,
            browserHeartbeat:
              browserHandshake &&
              url.searchParams.get(WS_BROWSER_HEARTBEAT_PARAM) === "1",
            browserHandshake,
            upgradeEvidence: {
              documentBuildId,
              ingressRequestId,
              previousSocketRequestId: firstDropRequestId ?? null,
              initialChannelRequested: channel !== null,
              clientRetried: clientRetry,
              originRelation: describeWsUpgradeOrigin(
                req.headers,
                url,
                coreEnv.NEXT_PUBLIC_APP_URL,
              ).originRelation,
            },
            transportPeerPort: browserHandshake
              ? transportPeer?.port
              : undefined,
            lineMoment:
              readLineMoment(url.searchParams.get(LINE_MOMENT_PARAM)) ??
              undefined,
            securityIp,
            userAgent: req.headers.get("user-agent") ?? undefined,
          } satisfies WsConnectionDataWithProxy,
        });

        if (!upgraded && req.signal.aborted) {
          // The browser closed the handshake while auth ran (navigation, tab
          // close, a newer socket from the same tab): there is no socket left
          // to upgrade and nobody waits for the 426. Prod 2026-12-06 17:15:
          // clientAborted during-auth after 323 ms, browser-session auth OK.
          if (browserHandshake && requestId && !abortedAfterAuth) {
            void recordRequestReceipt(
              requestId,
              {
                outcome: "websocket-upgrade-aborted",
                receivedBytes: null,
                contentLength: null,
                elapsedMs: Math.round(performance.now() - handshakeStartedAt),
                at: Date.now(),
                ...(ingressRequestId ? { ingressRequestId } : {}),
              },
              undefined,
              "websocket",
            );
          }
          logger.info(OperationalOutcome.WS_UPGRADE_CLIENT_ABORTED, {
            requestId,
            firstDropRequestId,
            documentBuildId,
            ingressRequestId,
            abortStage: abortedBeforeAuth
              ? "before-auth"
              : abortedAfterAuth
                ? "during-auth"
                : abortedBeforeUpgrade
                  ? "after-auth"
                  : "during-upgrade",
            authElapsedMs,
            clientRetry,
            socketAuthSource,
          });
          return new Response("WebSocket upgrade failed", { status: 426 });
        }
        if (!upgraded) {
          recordUpgradeRefusal(426);
          logger.warn("[WS] Authenticated upgrade failed", {
            requestId,
            firstDropRequestId,
            documentBuildId,
            ingressRequestId,
            status: 426,
            clientAborted: req.signal.aborted,
            abortStage: abortedBeforeAuth
              ? "before-auth"
              : abortedAfterAuth
                ? "during-auth"
                : abortedBeforeUpgrade
                  ? "after-auth"
                  : req.signal.aborted
                    ? "during-upgrade"
                    : null,
            authElapsedMs,
            handshakeElapsedMs: Math.round(
              performance.now() - handshakeStartedAt,
            ),
            browserHandshake: req.headers.has("origin"),
            clientRetry,
            requestedChannel: channel !== null,
            socketAuthSource,
            upgradeEvidence: describeUpgradeHeaders(req.headers),
          });
          return new Response("WebSocket upgrade failed", { status: 426 });
        }
        if (retryStartedAt !== undefined) {
          if (browserHandshake && requestId && !req.signal.aborted) {
            void recordRequestReceipt(
              requestId,
              {
                outcome: "websocket-retry-upgraded",
                receivedBytes: null,
                contentLength: null,
                elapsedMs: authElapsedMs,
                at: Date.now(),
                ...(ingressRequestId ? { ingressRequestId } : {}),
              },
              undefined,
              "websocket",
            );
          }
          logger.info("[WS] Reconnect handshake upgraded", {
            requestId,
            firstDropRequestId,
            documentBuildId,
            ingressRequestId,
            elapsedMs: Date.now() - retryStartedAt,
            clientReportedDropCause,
          });
        }

        // Unreachable after successful upgrade
        return new Response(null, { status: 101 });
      }

      // ── /ws without a WebSocket upgrade ──────────────────────────────────
      // Our page only opens /ws with `new WebSocket()`. A plain GET here means
      // a proxy on the visitor's path dropped the Upgrade/Connection headers
      // (prod 2026-12-11 08:31-09:44: two guest tabs, every handshake reached
      // both edges as HTTP/1.1 without Upgrade while other visitors upgraded;
      // Next answered the locale redirect 307 /en-GB/ws and the browser saw
      // 1006). Answer 426 instead of rendering a page, count it, and name the
      // handshake for the page so its drop report carries the cause.
      if (
        url.pathname === "/ws" &&
        (req.method === "GET" || req.method === "HEAD")
      ) {
        const suppliedRequestId = url.searchParams.get("requestId");
        const requestId =
          suppliedRequestId && WS_REQUEST_ID.test(suppliedRequestId)
            ? suppliedRequestId
            : undefined;
        const ingressRequestId = readWsIngressRequestId(req.headers);
        const browserHandshake = req.headers.has("origin");
        if (requestId && browserHandshake && !req.signal.aborted) {
          void recordRequestReceipt(
            requestId,
            {
              outcome: "websocket-upgrade-refused",
              receivedBytes: null,
              contentLength: null,
              elapsedMs: 0,
              at: Date.now(),
              responseStatus: 426,
              ...(ingressRequestId ? { ingressRequestId } : {}),
            },
            undefined,
            "websocket",
          );
        }
        logger.info(OperationalOutcome.WS_UPGRADE_HEADERS_STRIPPED, {
          requestId,
          clientRetry: url.searchParams.get("retry") === "1",
          documentBuildId: readPageBuildId(
            url.searchParams.get(WS_DOCUMENT_BUILD_PARAM),
          ),
          ingressRequestId,
          browserHandshake,
          userAgentFamily: userAgentFamily(req.headers.get("user-agent")),
          upgradeEvidence: describeUpgradeHeaders(req.headers),
        });
        const refusalCookie = wsHandshakeRefusalCookie(
          WsHandshakeRefusalReason.UPGRADE_STRIPPED,
          requestId,
          isHttpsRequest(req, url),
        );
        return new Response("WebSocket upgrade required", {
          status: 426,
          headers: {
            Upgrade: "websocket",
            Connection: "Upgrade",
            "Cache-Control": "no-store",
            ...(refusalCookie ? { "Set-Cookie": refusalCookie } : {}),
          },
        });
      }

      // ── Everything else → the HTTP proxy to Next.js ──────────────────────
      // Pure web-proxy concern (retry/backoff, streaming) lives in http-proxy.ts.
      return handleHttpProxy(req, {
        nextPort,
        peerAddress: bunServer.requestIP(req)?.address,
        logger,
        // Bun 1.3.14 and 1.4.4 honour timeout(req, 0) (verified 12-09: a
        // 12 s trickled body and a 13 s silent response both pass a 4 s
        // idle timer). The edge closes our socket when the browser leaves.
        suspendIdleTimeout: (): (() => void) => {
          bunServer.timeout(req, 0);
          return (): void => {
            bunServer.timeout(req, HTTP_IDLE_TIMEOUT_SECONDS);
          };
        },
        isRendererReady: options.isRendererReady,
        hostingAsnOf: (ip) => hostingAsnFromCache(ip, logger),
        isDevSsrPriming: options.isDevSsrPriming,
        isShuttingDown: () => shuttingDown,
        countRequest: connectionHealth.request,
      });
    },

    websocket: {
      // The timer below enforces the inbound deadline. Bun's native ping
      // writes refresh its idle timer.
      idleTimeout: 255,
      sendPings: false,
      // Clients only send subscribe/unsubscribe frames (a few KB at most) and
      // Vite HMR messages; Bun's 16 MB default lets one socket buffer far more.
      maxPayloadLength: MAX_WS_CLIENT_FRAME_BYTES,

      pong(ws, data): void {
        ws.data.lastInboundAt = Date.now();
        ws.data.lastPongAt = ws.data.lastInboundAt;
        ws.data.lastInboundFrame = "pong";
        ws.data.pongCount++;
        if (ws.data.pongCount === 1) {
          retainBrowserSocketProgress(ws.data, "inbound");
        }
        if (ws.data.browserHeartbeat && !isOpenProbePong(data)) {
          recordWsBrowserHeartbeatWrite(
            ws.data,
            ws.send(WS_BROWSER_HEARTBEAT_FRAME),
            ws.data.lastInboundAt,
          );
        }
      },
      ping(ws): void {
        ws.data.lastInboundAt = Date.now();
        ws.data.lastInboundFrame = "ping";
      },

      open(ws): void {
        if (ws.data.lineCheckAnswer) {
          // The page closes once it has read this. Closed from here, the close
          // could arrive with the handshake, and Firefox then drops the answer.
          ws.send(JSON.stringify(ws.data.lineCheckAnswer));
          return;
        }
        heartbeatSockets.add(ws);
        // Proxy connection - wire up upstream → browser bridging
        if (ws.data.proxyWs) {
          const upstream = ws.data.proxyWs;
          upstream.addEventListener("message", (event): void => {
            try {
              if (
                typeof event.data === "string" ||
                event.data instanceof ArrayBuffer
              ) {
                ws.send(event.data);
              } else if (ArrayBuffer.isView(event.data)) {
                const bytes =
                  event.data.buffer instanceof ArrayBuffer
                    ? new Uint8Array(
                        event.data.buffer,
                        event.data.byteOffset,
                        event.data.byteLength,
                      )
                    : Uint8Array.from(
                        new Uint8Array(
                          event.data.buffer,
                          event.data.byteOffset,
                          event.data.byteLength,
                        ),
                      );
                ws.send(bytes);
              }
            } catch {
              // Socket may be closing - silently skip
            }
          });
          upstream.addEventListener("close", (): void => {
            ws.close();
          });
          upstream.addEventListener("error", (): void => {
            ws.close();
          });
          return;
        }
        // Normal /ws connection - register initial channels from query param
        recordWsOpen();
        connectionHealth.opened(ws.data, "websocket");
        wsClients.add(ws);
        if (
          isWebSocketDrainActive() &&
          !ws.data.selfHub &&
          !ws.data.edgeLastLane
        ) {
          ws.close(WS_SERVER_RESTART_CODE, WS_SERVER_DRAIN_REASON);
          return;
        }
        // Acknowledge support before the first protocol ping so the browser
        // can detect a tunnel that never carries any pong back to this hub.
        const openedAt = Date.now();
        if (ws.data.browserHeartbeat) {
          recordWsBrowserHeartbeatWrite(
            ws.data,
            ws.send(WS_BROWSER_HEARTBEAT_FRAME),
            openedAt,
          );
        }
        // Probe protocol ping/pong immediately on the empty initial pipe so a
        // high-latency or streaming browser establishes pongCount >= 1 before
        // traffic congestion or a mid-session stall can mask the first 20 s tick.
        if (ws.data.browserHandshake && ws.data.selfHub !== true) {
          recordWsPingWrite(ws.data, ws.ping(WS_OPEN_PING_PAYLOAD), openedAt);
        }
        retainBrowserSocketProgress(ws.data, "opened");
        const initialChannels = [...ws.data.channels];
        // Clear first since subscribeToChannel() re-adds them
        ws.data.channels.clear();
        for (const channel of initialChannels) {
          subscribeToChannel(ws, channel);
        }
        if (ws.data.connectorInstanceId) {
          connectorSockets.set(ws.data.connectorInstanceId, ws);
          recordPeerSocketOpen(ws.data, logger);
        }
        logger.debug(
          `[WS] Connection opened (channels: ${initialChannels.join(", ") || "none"})`,
        );
      },

      async message(ws, raw): Promise<void> {
        if (ws.data.lineCheckAnswer) {
          return;
        }
        ws.data.lastInboundAt = Date.now();
        // Proxy connection - forward browser → upstream
        if (ws.data.proxyWs) {
          try {
            ws.data.proxyWs.send(
              typeof raw === "string" ? raw : new Uint8Array(raw),
            );
          } catch {
            // Upstream socket may be closing - silently skip
          }
          return;
        }
        // Normal /ws connection
        await handleClientFrame(
          ws,
          typeof raw === "string" ? raw : new TextDecoder().decode(raw),
          logger,
          connectionHealth,
        );
      },

      close(ws, code, reason): void {
        if (ws.data.lineCheckAnswer) {
          return;
        }
        heartbeatSockets.delete(ws);
        // Proxy connection - close upstream
        if (ws.data.proxyWs) {
          ws.data.proxyWs.close();
          return;
        }
        wsClients.delete(ws);
        retainBrowserSocketProgress(ws.data, "closed", code);
        connectionHealth.closed(ws.data, code, Date.now());
        const { connectorInstanceId } = ws.data;
        // A peer that reconnected already holds a newer socket; this one is the
        // half-open leftover. Prod 12-05..12-07 (L-XnK2): connector idle cuts
        // named neither the peer nor whether it came back.
        const connectorEvidence = connectorInstanceId
          ? {
              connectorInstanceId,
              connectorReconnectedBeforeClose:
                connectorSockets.has(connectorInstanceId) &&
                connectorSockets.get(connectorInstanceId) !== ws,
            }
          : undefined;
        if (
          connectorInstanceId &&
          connectorSockets.get(connectorInstanceId) === ws
        ) {
          connectorSockets.delete(connectorInstanceId);
        }
        recordPeerSocketClose(ws.data, logger);
        // Diagnose before unsubscribing (channelCount is part of the report).
        const diagnosis = shuttingDown
          ? null
          : diagnoseWsClose(ws.data, code, reason, Date.now(), heartbeatLagMs);
        unsubscribeFromAll(ws);
        if (diagnosis?.kind === "dropped" && diagnosis.meta.channelCount > 0) {
          connectionHealth.cut(ws.data, Date.now());
        }
        if (diagnosis?.kind === "idle-timeout") {
          const cleanClientSleep = isCleanIdleBrowserSleep(
            diagnosis,
            ws.data.browserHandshake === true,
          );
          const abandonedHandshake =
            !cleanClientSleep &&
            isAbandonedBrowserHandshake(diagnosis, {
              browserHandshake: ws.data.browserHandshake === true,
              originRelation: ws.data.upgradeEvidence?.originRelation,
              selfHub: ws.data.selfHub === true,
              deniedSubscriptions: ws.data.deniedSubscriptions ?? 0,
            });
          const cleanConnectorSleep =
            !cleanClientSleep &&
            !abandonedHandshake &&
            isCleanIdleConnectorSleep(diagnosis);
          const idleMessage = cleanClientSleep
            ? OperationalOutcome.WS_IDLE_REAPED
            : abandonedHandshake
              ? OperationalOutcome.WS_ABANDONED_HANDSHAKE_REAPED
              : cleanConnectorSleep
                ? OperationalOutcome.WS_CONNECTOR_IDLE_REAPED
                : diagnosis.meta.idleEvidence === "silent-window"
                  ? "[WS] Socket closed after inactivity without a close reason"
                  : "[WS] Closed idle socket - client stopped answering pings";
          const idleMeta = {
            ...diagnosis.meta,
            transportPeerPort: ws.data.transportPeerPort ?? null,
            ...connectorEvidence,
            socketCloseEvidence: {
              authSource: ws.data.socketAuthSource ?? null,
              browserHandshake: ws.data.browserHandshake ?? null,
              restartFrameSupported: ws.data.restartFrame === true,
              selfHub: ws.data.selfHub === true,
              hadSubscriptions: diagnosis.meta.channelCount > 0,
              deniedSubscriptions: ws.data.deniedSubscriptions ?? 0,
              ...ws.data.upgradeEvidence,
            },
          };
          if (cleanClientSleep || abandonedHandshake || cleanConnectorSleep) {
            logger.info(idleMessage, idleMeta);
          } else {
            logger.warn(idleMessage, idleMeta);
          }
        } else if (
          diagnosis?.kind === "dropped" ||
          diagnosis?.kind === "status-code"
        ) {
          logger.info(
            diagnosis.kind === "dropped"
              ? "[WS] Socket dropped without close frame"
              : "[WS] Socket closed with unexpected status code",
            {
              ...diagnosis.meta,
              transportPeerPort: ws.data.transportPeerPort ?? null,
            },
          );
        } else if (code === 1001 && diagnosis) {
          logger.info("[WS] Going-away close received", {
            requestId: ws.data.requestId,
            code,
            connectedForMs: diagnosis.meta.connectedForMs,
            lastPongAgeMs: diagnosis.meta.lastPongAgeMs,
            channelCount: diagnosis.meta.channelCount,
          });
        } else {
          logger.debug("[WS] Connection closed", { code });
        }
      },
    },
  });

  logger.debug(`[WS] Proxy server started on :${port}`);

  // Expose direct in-process delivery so emits originating in THIS process skip
  // the loopback /ws/broadcast POST. Separate-process callers still POST.
  registerLocalBroadcast({
    broadcastToAll: publish,
    broadcastBatch: broadcastLocalBatch,
    isChannelLive,
    closeConnectorSocket,
  });

  const unsubscribePublicBan = adapter.subscribe(
    PUBLIC_BAN_REVOCATION_CHANNEL,
    (event, data) => {
      if (event === READER_CHANNEL_CLOSED_EVENT) {
        const closed = readerChannelClosedSchema.safeParse(data.payload);
        if (!closed.success) {
          logger.error(
            "Invalid reader channel event",
            parseError(closed.error),
          );
          return;
        }
        const { readerChannel } = closed.data;
        for (const ws of wsClients) {
          // A subscribe still being authorized may have read the old state.
          publicFolderRevocations.set(
            ws.data,
            (publicFolderRevocations.get(ws.data) ?? 0) + 1,
          );
          if (publicFolderChannels.get(ws.data)?.has(readerChannel)) {
            unsubscribeFromChannel(ws, readerChannel);
            ws.close(1012, "Chat access changed");
          }
        }
        return;
      }
      if (event !== PUBLIC_BAN_REVOCATION_EVENT) {
        return;
      }
      const revocation = publicBanRevocationSchema.safeParse(data.payload);
      if (!revocation.success) {
        logger.error(
          "Invalid public-folder revocation event",
          parseError(revocation.error),
        );
        return;
      }
      const ids = new Set(revocation.data.accountIds);
      for (const ws of wsClients) {
        if (ws.data.user.isPublic || !ids.has(ws.data.user.id)) {
          continue;
        }
        publicFolderRevocations.set(
          ws.data,
          (publicFolderRevocations.get(ws.data) ?? 0) + 1,
        );
        const restricted = publicFolderChannels.get(ws.data);
        if (restricted?.size) {
          for (const channel of restricted) {
            unsubscribeFromChannel(ws, channel);
          }
          ws.close(1012, "Public-folder access changed");
        }
      }
    },
  );

  const unsubscribeDrainHandoff = adapter.subscribe(
    DRAIN_HANDOFF_CHANNEL,
    (event, data) => {
      if (event !== DRAIN_HANDOFF_EVENT) {
        return;
      }
      const signal = drainHandoffSignalSchema.safeParse(data.payload);
      if (!signal.success) {
        logger.error("Invalid drain handoff event", parseError(signal.error));
        return;
      }
      const { taskId } = signal.data;
      void import("../../execute-tool/revival/repository")
        .then(({ RevivalRepository }) =>
          RevivalRepository.resumeAnnouncedDrainHandoff(taskId, logger),
        )
        .catch((error: Error) => {
          logger.error("Announced drain handoff could not be resumed", {
            taskId,
            error: parseError(error).message,
          });
        });
    },
  );

  // Replay state of channels that still have subscribers must not expire
  // (Redis TTL / in-memory sweep); the last unsubscribe touches it once more.
  const replayTouchTimer = setInterval(() => {
    getPubSubAdapter().touchReplay([...channels.keys()]);
  }, REPLAY_TOUCH_INTERVAL_MS);
  let checkingSocketAccounts = false;
  const recheckTimer = setInterval(() => {
    compaction.heartbeat();
    connectionHealth.flush();
    touchPeerSockets(
      [...heartbeatSockets]
        .filter((ws) => ws.data.connectorPresenceId !== undefined)
        .map((ws) => ws.data),
      logger,
    );
    if (!checkingSocketAccounts) {
      checkingSocketAccounts = true;
      const signedSockets = [...wsClients].filter(
        (ws) => !ws.data.user.isPublic,
      );
      const ids = [
        ...new Set(
          signedSockets.flatMap((ws) =>
            ws.data.user.isPublic ? [] : [ws.data.user.id],
          ),
        ),
      ];
      if (ids.length > 0) {
        void (async (): Promise<void> => {
          try {
            const { activeWsAccounts, liveWsSessions } =
              await import("../../identity/auth/ws-auth");
            const sessionIds = [
              ...new Set(
                signedSockets.flatMap(({ data }) => data.sessionId ?? []),
              ),
            ];
            const [active, liveSessions] = await Promise.all([
              activeWsAccounts(ids),
              liveWsSessions(sessionIds),
            ]);
            for (const ws of signedSockets) {
              const { user, sessionId } = ws.data;
              if (!user.isPublic && !active.has(user.id)) {
                ws.close(WS_LOGIN_ENDED_CODE, "Account access revoked");
              } else if (sessionId && !liveSessions.has(sessionId)) {
                ws.close(WS_LOGIN_ENDED_CODE, "Session ended");
              }
            }
          } catch (error) {
            logger.error(
              "WebSocket account access recheck failed",
              parseError(error),
            );
          } finally {
            checkingSocketAccounts = false;
          }
        })();
      } else {
        checkingSocketAccounts = false;
      }
    }
  }, WS_RECHECK_INTERVAL_MS);
  let lastKeepaliveAt = performance.now();
  let heartbeatLagMs = 0;
  const keepaliveTimer = setInterval(() => {
    const tickAt = performance.now();
    heartbeatLagMs = Math.max(
      0,
      Math.round(tickAt - lastKeepaliveAt - WS_KEEPALIVE_TICK_MS),
    );
    lastKeepaliveAt = tickAt;
    const now = Date.now();
    for (const ws of heartbeatSockets) {
      if (shouldCloseIdleWs(ws.data, now, heartbeatLagMs)) {
        ws.data.heartbeatCloseRequestedAt = now;
        ws.close(WS_HEARTBEAT_TIMEOUT_CODE, WS_HEARTBEAT_TIMEOUT_REASON);
        continue;
      }
      if (isKeepaliveDue(ws.data.lastPingAt, now)) {
        recordWsPingWrite(ws.data, ws.ping(WS_PERIODIC_PING_PAYLOAD), now);
      }
    }
    // Event streams get the browser heartbeat on the ping interval: it is
    // the page's liveness proof and the write that finds a dead stream.
    for (const peer of eventStreams.values()) {
      if (isKeepaliveDue(peer.data.lastBrowserHeartbeatWriteAt, now)) {
        recordWsBrowserHeartbeatWrite(
          peer.data,
          peer.send(WS_BROWSER_HEARTBEAT_FRAME),
          now,
        );
      }
    }
  }, WS_KEEPALIVE_TICK_MS);

  return {
    stop: (): void => {
      shuttingDown = true;
      clearInterval(replayTouchTimer);
      clearInterval(recheckTimer);
      connectionHealth.flush(true);
      clearInterval(keepaliveTimer);
      compaction.close();
      chatCompaction = undefined;
      unsubscribeCompaction();
      departures.close();
      unsubscribePublicBan();
      unsubscribeDrainHandoff();
      clearLocalBroadcast();
      adapter.endReplayHistory?.();
      // The last counts of this process would otherwise read as a minute in
      // which our edge served nobody (prod 1j2rh7wnn4QPPRgL).
      void flushEdgeServed();
      // Close every client socket with 1012 "Service Restart" + a reason
      // first, so the browser's "[WS Client] Connection lost" row says the
      // server restarted (deploy/restart) instead of an anonymous 1006.
      closeAllWsClients(WS_SERVER_RESTART_REASON);
      void server.stop(true);
    },
    clientCount: () => ({
      clients: [...wsClients].filter((ws) => ws.data.selfHub !== true).length,
      connectors: connectorSockets.size,
    }),
    closeClients: () =>
      sweepWsClientsForDrain(logger, (peer) => {
        for (const ws of heartbeatSockets) {
          if (ws.data === peer.data) {
            heartbeatSockets.delete(ws);
          }
        }
      }),
    nextPort,
  };
}
