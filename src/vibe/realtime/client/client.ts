"use client";

/**
 * WebSocket Client — single shared browser connection + imperative subscribe API.
 *
 * One WebSocket per browser tab. All channel subscriptions are virtual: the
 * client sends `{type:"subscribe", channel, locale, descriptor?}` /
 * `{type:"unsubscribe", channel}`; the server filters broadcasts accordingly. For
 * endpoint (ws-*) channels the structured `descriptor` lets the server rebuild
 * and authorize the canonical channel (it never trusts the raw channel string).
 *
 * Auth is handled via httpOnly cookies (sent automatically on same-origin).
 *
 * Consumers use `useEndpointSubscription`, which derives the channel + descriptor
 * from the endpoint definition and applies events to the React Query cache. This
 * module is the transport beneath it: `subscribeToChannel` registers a handler,
 * `preWarmChannel` opens the socket early (e.g. just before a stream POST).
 *
 * Catch-up after reconnect: every event carries a per-channel replay `seq`.
 * The client remembers the last one per channel and, when the socket comes
 * back (network blip, deploy drain 1012, the other HA node), resubscribes with
 * `since`; the server replays what was published in the gap. When the gap is
 * older than the server's buffer it answers `complete: false` and the
 * channel's resync handlers refetch instead (`onChannelResync`).
 */

import { getRawCookieString } from "next-vibe/ui/lib/cookies";
import {
  addDocumentListener,
  addWindowListener,
  getVisibilityState,
} from "next-vibe/ui/lib/dom";
import {
  getCurrentHost,
  getCurrentPathname,
  getCurrentProtocol,
} from "next-vibe/ui/lib/location";
import {
  getNetworkConnection,
  getUserAgent,
  isOnline,
} from "next-vibe/ui/lib/media";

import { CSRF_TOKEN_COOKIE_NAME } from "@/env/constants";

import type { CountryLanguage } from "../../core/i18n/core/config";
import {
  browserHttpAcross,
  browserHttpPathSince,
  browserTransportComparison,
  onBrowserEdgeResponse,
  recordBrowserSocketRead,
  recordBrowserTransportFailure,
} from "../../logger/browser-transport-evidence";
import { currentBuildId } from "../../logger/chunk-reload";
import { LINE_MOMENT_PARAM } from "../../logger/line-names";
import { countLineLoss, lineMoment } from "../../logger/line-tally";
import { OperationalOutcome } from "../../logger/operational-outcomes";
import { readPageBuildId } from "../../logger/page-build-header";
import {
  DEVICE_SLEEP_MIN_MS,
  type DeviceSleep,
  type LifecycleReason,
  type LifecycleWindow,
  pageLifecycle,
  REFUSED_IN_BROWSER_MS,
  WAKE_SETTLE_MS,
} from "../../logger/page-lifecycle";
import { navigationTimingEvidence } from "../../logger/resource-diagnostics";
import { noteServerBuild } from "../../logger/stale-build";
import type { EndpointLogger, LoggerMetadata } from "../../logger/types";
import { mintRequestId } from "../../logger/with-log-context";
import {
  FRAME_SOCKET_PARAM,
  isFramePath,
} from "../../platforms/vibe-frame/frame-identity";
import {
  EVENT_STREAM_LONG_POLL_PARAM,
  EVENT_STREAM_PATH,
} from "../core/event-stream";
import type { WsHandshakeRefusal } from "../core/handshake-refusal";
import { parseWsHandshakeRefusal } from "../core/handshake-refusal";
import type {
  EventHandler,
  WsChannelDescriptor,
  WsClientMessage,
  WsSubscribedFrame,
  WsWireMessage,
} from "../core/types";
import {
  describeRejectedWsClientFrame,
  parseWsClientFrame,
  REPLAY_READ_INSTEAD_ABOVE_EVENTS,
  WS_BROWSER_HEARTBEAT_FRAME,
  WS_BROWSER_HEARTBEAT_PARAM,
  WS_DOCUMENT_BUILD_PARAM,
  WS_LOGIN_ENDED_CODE,
  WS_SUBSCRIBE_REFUSAL_PARAM,
} from "../core/types";
import {
  classifyWsDrop,
  WS_BROWSER_HEARTBEAT_STALE_CODE,
  WS_NOT_ARRIVED_REASON,
  WS_SERVICE_RESTART_CODE,
  WS_UNRESTORED_REASON,
} from "./drop-cause";
import {
  BUFFERED_STREAM_MIN_WAIT_MS,
  describeEventStreamMode,
  type EventStreamSocketFactory,
  HELD_STREAM_CLOSE_REASON,
  noteBufferedEventStream,
  type RealtimeMessageEvent,
  type RealtimeSocket,
  TRANSPORT_RACE_CLOSE_REASON,
} from "./event-stream-socket";
import { askHub } from "./line-check";

type WireEvent = Partial<WsWireMessage["data"]>;

/**
 * Subscriptions can type the fields they read from the wire envelope. The
 * channel and event select the matching payload when the listener is called.
 */
type WireHandler = { handle(data: WireEvent): void }["handle"];

/** Server clock of a server read, or this browser's clock of its own read. */
export type ChannelDataReadTime =
  | { readonly readAt: number }
  | { readonly readStartedAt: number };

/**
 * Per-channel subscription state. The physical WS connection is shared; this
 * tracks the virtual subscriptions multiplexed over it.
 */
interface ChannelState {
  /** Handlers per event name (always "__event__" for endpoint channels). */
  listeners: Map<string, Set<WireHandler>>;
  /** Locale used when subscribing — sent to the server for authorization. */
  locale: CountryLanguage;
  /** Which browser entry point first registered this channel. */
  subscribeSource: "listener" | "prewarm";
  /**
   * Structured descriptor for endpoint (ws-*) channels. The server rebuilds and
   * authorizes the channel from this; absent for user-scoped (user/{uid}/…)
   * channels, which are authorized by identity prefix alone.
   * Stored so reconnect re-sends it with the subscription.
   */
  descriptor?: WsChannelDescriptor;
  /**
   * Last replay seq delivered on this channel (from any socket). Sent as
   * `since` on resubscribe so the server replays the gap. null = nothing seen
   * yet (first subscribe).
   */
  lastSeq: number | null;
  /**
   * The server acked this channel's subscribe on the CURRENT socket. Only then
   * is `seq <= lastSeq` a duplicate: an older server build without replay
   * numbers its frames differently, so dedupe stays off until it acks.
   */
  acked: boolean;
  /**
   * Subscribed before an identity change. The new socket defers it: the
   * owning widgets re-subscribe for the new identity themselves (their user
   * changed), and resending the old identity's channels would only be denied.
   * Whatever is still mounted after the grace period is resubscribed.
   */
  identityStale: boolean;
  /**
   * When the subscriber's data was read, until the server answered whether
   * anything happened since. Every subscribe sent before that answer repeats it.
   */
  dataRead?: { time: ChannelDataReadTime; id: number };
  /** When the channel was first asked for. Its data was read about then. */
  requestedAt: number;
  /** A connection attempt failed before the first subscribe was acked. */
  firstAckDelayed: boolean;
  refreshGuestIdentity: boolean;
  /**
   * The subscriber that opened this channel can read its data over HTTP.
   * Used until resync handlers are registered (they decide afterwards).
   */
  canReadServerSnapshot?: () => boolean;
  /** Only joined, nothing is read from it: a gap means nothing (joinChannel). */
  isPresenceOnly: boolean;
}

/** Our own close code: the tab's identity changed, reconnect with new cookies. */
const WS_IDENTITY_CHANGED_CODE = 4001;
/** Our own close code: an attempt past its deadline made room for a fresh one. */
const HANDSHAKE_OVERDUE_CODE = 4003;
const HANDSHAKE_OVERDUE_REASON = "reconnect-handshake-timeout";
/** Browser close code when the connection ends without a close frame. */
const WS_ABNORMAL_CLOSE_CODE = 1006;
/** How long the new socket waits before resubscribing pre-switch channels. */
const IDENTITY_RESUBSCRIBE_GRACE_MS = 3_000;
/** Report the drop after this much time available to recover. */
const DROP_REPORT_AFTER_MS = 20_000;
/**
 * Longest the outage deadline waits for an HTTP request that was in flight
 * across the close (`holdDeadlineForHttpAcrossClose`).
 */
const HTTP_ACROSS_CLOSE_HOLD_MAX_MS = 30_000;
/** How often to check whether an open outage is due to be reported. */
const DROP_CHECK_INTERVAL_MS = 5_000;
/** Bound a foreground browser upgrade, including the first connection. */
const HANDSHAKE_TIMEOUT_MS = 15_000;
/**
 * How long an attempt past its deadline may go on before a fresh one of its
 * kind takes its place. Our server had already accepted attempts that the page
 * cut 0.6 and 0.9 s later (prod 2026-12-22 to 2027-01-02).
 */
const ATTEMPT_LIFE_MS = 2 * HANDSHAKE_TIMEOUT_MS;
/** A drained node has a serving peer. Retry one slow foreground upgrade early. */
const FIRST_RESTART_HANDSHAKE_MS = 5_000;
/**
 * First foreground retry after an established-socket drop (`1006` / `4002` /
 * `4004`). Reusing a wedged TCP/H2 flow used to burn 15 s of the 20 s outage
 * window, starving the second retry to ~2.8 s (prod `8YJqDpD3i5wDO2Mv`,
 * `PhBgxALrYEsYw4zo`). At 5 s a second attempt starts beside it
 * and gets the full 15 s budget inside the 20 s outage deadline.
 */
const FIRST_DROP_RETRY_HANDSHAKE_MS = 5_000;
/** Retry early when a connection loss interrupted the background socket. */
const FIRST_WAKE_HANDSHAKE_MS = 4_000;
/**
 * Re-send unacknowledged post-reconnect subscriptions once partway through the
 * recovery window before reporting `[WS Client] Reconnected socket did not
 * restore subscriptions` (prod `SNMSvAKXqgQUnhQT`).
 */
const SUBSCRIPTION_RECOVERY_RETRY_MS = 5_000;
/** Brief settle beat on visibility restore after background park so mobile/OS
 * network stacks finish resuming before opening /ws (mirrors BFCache 150ms). */
const VISIBILITY_RESUME_SETTLE_MS = 200;
/** Retry an exhausted connection slowly; the line check returns sooner. */
const RECONNECT_COOLDOWN_MS = 60_000;
const MAX_FAST_RECONNECT_ATTEMPTS = 6;
/**
 * A visible page without a connection asks the hub every 3 to 6 s whether the
 * line works, each time after a new random wait: pages that lost it in the
 * same second do not all return in the same second.
 */
const LINE_CHECK_GAP_MS = 3_000;
const LINE_CHECK_SPREAD_MS = 3_000;
const LINE_CHECK_TIMEOUT_MS = 4_000;
/** The hub answers, yet connecting fails: that is no line problem, slow down. */
const PROVEN_RETRY_BACKOFF_MS = 5_000;
/** An upgrade this old, with the hub answering meanwhile, will not open. */
const PROVEN_LINE_HANDSHAKE_MS = 8_000;
/** A click or key press reconnects at once, at most this often. */
const USER_RETRY_GAP_MS = 2_000;
/** Frames held back by a stall arrive right behind the answer: wait for them. */
const SILENCE_PROOF_SETTLE_MS = 1_000;
/**
 * A timer this late means the page was busy or asleep: messages that arrived
 * meanwhile can still be queued behind it, so that wait proves nothing.
 */
const SILENCE_PROOF_LATE_MS = 250;
/**
 * RFC 6455 readyState values, read from the spec instead of the WebSocket
 * global. A page script or extension that swaps window.WebSocket for a
 * wrapper class can drop the static constants: with `WebSocket.OPEN`
 * undefined, `null?.readyState === WebSocket.OPEN` was true, connect() never
 * opened a socket and the first subscribe threw "Cannot read properties of
 * null (reading 'send')" into the layout ErrorBoundary (2026-11-20/27).
 */
const WS_CONNECTING = 0;
const WS_OPEN = 1;
const WS_CLOSING = 2;
const WS_CLOSED = 3;
/**
 * Background park: a hidden tab's socket is closed by us (1000) once it has
 * been quiet this long, and reopened with replay when the tab is visible
 * again. Browsers and mobile OSes otherwise kill or freeze a hidden tab's
 * socket on their own schedule (Android Chrome kills hidden sockets at ~4.9s;
 * iOS suspends right after hiding). Parking at 3s closes cleanly before the
 * OS tears the socket down mid-idle.
 */
const BACKGROUND_PARK_QUIET_MS = 3_000;
/**
 * Right after a stream request (preWarmChannel) the channel can go quiet
 * between steps (tool calls, media generation) while the answer is still
 * running. Wait longer before parking so a hidden tab keeps receiving it.
 */
const STREAM_PARK_QUIET_MS = 30_000;
const STREAM_ACTIVITY_WINDOW_MS = 10 * 60_000;
/**
 * Liveness tick: checks the socket heartbeat of a visible page and lets the
 * page lifecycle notice a device sleep as early as possible after a wake.
 */
const LIVENESS_TICK_MS = 5_000;
/**
 * Hidden at least this long, a resume reconciles over HTTP instead of trusting
 * the socket: one liveness tick, the shortest silence the client can tell
 * apart from a live socket. Shorter trips rely on the resume probe alone.
 */
const RESUME_RECONCILE_HIDDEN_MS = LIVENESS_TICK_MS;
/** Silence after which the page gives a connection up: many missed heartbeats. */
const BROWSER_HEARTBEAT_DEADLINE_MS = 65_000;
const BROWSER_HEARTBEAT_STALE_REASON = "browser-heartbeat-silent";
/**
 * How long a working but slow line may take to bring a heartbeat. The hub sends
 * one every 7 to 9 s (ws-keepalive.ts), so by then at least two are missing.
 */
const HEARTBEAT_PATIENCE_MS = 20_000;
/**
 * An answer runs and nothing arrived for this long: the page asks early. Only
 * the hub's word that the question never reached it replaces the connection
 * then; everything else waits for the overdue heartbeat. Longer than the hub's
 * longest gap between two heartbeats, so a live line is never asked.
 */
const EARLY_QUESTION_SILENCE_MS = 10_500;
/** A live socket answers a resubscribe within a few of its own ack round trips. */
const RESUME_PROBE_ACK_FACTOR = 4;
/**
 * Least time a woken page gives its open socket to answer the resubscribe
 * before the hub is asked over HTTP and a silent socket is replaced. It used
 * to be a whole liveness tick (5 s): a tab woken from a freeze or a network
 * change with a socket that died silently showed stale text for 5.4 to 6.5 s
 * (slow-line.e2e measurements 2026-12-27). The deadline still grows with the
 * slowest ack this page saw. This early, only the hub's word that the question
 * never reached it proves the socket dead; without it a merely slow socket
 * keeps the whole liveness tick (replaceSilentSocket).
 */
const RESUME_PROBE_FLOOR_MS = 2_000;
const RESUME_PROBE_STALE_REASON = "resume-probe-silent";
type GivenUpReason =
  | typeof RESUME_PROBE_STALE_REASON
  | typeof WS_NOT_ARRIVED_REASON
  | typeof WS_UNRESTORED_REASON;
const BACKGROUND_PARK_CLOSE_CODE = 1000;
const BACKGROUND_PARK_CLOSE_REASON = "background-park";
/**
 * Mobile OS background network policies (e.g. Android Doze / App Standby) abort
 * hidden WebSocket handshakes locally within milliseconds before any packet
 * reaches our edge. Two consecutive rapid hidden 1006 handshake aborts prove
 * the OS is blocking background sockets: stop burning retries and wait for
 * foreground visibility instead of tripping the outage deadline while hidden.
 */
const HIDDEN_NETWORK_BLOCK_HANDSHAKE_MS = 250;
const HIDDEN_NETWORK_BLOCK_CONSECUTIVE_FAILURES = 2;
/**
 * Background tab timer throttling (e.g. Android Chrome clamping hidden timers
 * to >=1 Hz while suspending background sockets) causes hidden 4003 handshake
 * timeouts to overrun their scheduled reconnect/handshake deadlines by >=500ms.
 */
const HIDDEN_TIMER_THROTTLE_OVERRUN_MS = 500;
/**
 * Visible time below which a user leaving the page cannot have reacted to the
 * outage: the first foreground wake upgrade had not even reached its deadline.
 */
const UNSEEN_OUTAGE_MAX_VISIBLE_MS = 1_000;
/** A close this soon after the return happened while the tab was hidden. */
const FOUND_DEAD_ON_RETURN_MS = 500;

declare global {
  /** Page Lifecycle API (Chromium): fired when a page is frozen / runs again. */
  interface DocumentEventMap {
    freeze: Event;
    resume: Event;
  }
}

// Shared connection state
let sharedWs: RealtimeSocket | null = null;
let checkSocketHeartbeat:
  | ((now: number, givenUp?: GivenUpReason) => void)
  | null = null;
/**
 * Slowest subscribe -> subscribed round trip seen on the current socket, and
 * when each channel's last subscribe left. The resume probe deadline grows
 * from these real measurements.
 */
let slowestSubscribeAckMs: number | null = null;
const subscribeSentAt = new Map<string, number>();
let nextReadCheckId = 0;
/** Gap between the last two hub heartbeats on the current socket. */
let browserHeartbeatGapMs: number | null = null;
/** Last hub heartbeat on the current socket. */
let lastHeartbeatAt: number | null = null;
let resumeProbe: {
  timer: ReturnType<typeof setTimeout>;
  pendingChannels: Set<string>;
  observedInbound: boolean;
  /** Asked before the heartbeat was overdue; a later, firmer question of the
   *  page takes the probe over and clears this. */
  early: boolean;
} | null = null;
let pendingHandshake: {
  requestId: string;
  startedAt: number;
  visibleAtStart: boolean;
  timedOut: boolean;
  racedEventStream: boolean;
  /** An event stream whose open event arrives in a streaming body. */
  streamingBody: boolean;
  /** Our edge answered another request of the page during this attempt. */
  edgeAnswered: boolean;
  errorObserved: boolean;
  expire: () => void;
  resumedFromBackgroundPark: boolean;
  wakeVisibleMs: number;
  wakeVisibleSince: number | null;
  /** Past its deadline once and the page's attempt again: runs its full time. */
  continued: boolean;
  /** The tab hid while this upgrade was connecting, before any deadline
   *  could fire: `refreshHandshakeDeadline` suspends it until the tab is back. */
  hiddenBeforeDeadlineAt: number | null;
} | null = null;
let handshakeTimer: ReturnType<typeof setTimeout> | null = null;
/** How long the last connection took to open with the tab in front throughout. */
let lineOpenMs: number | null = null;

/**
 * A short retry limit starts a second attempt early. On a line that just
 * needed longer than that to connect, the first one is still on its way (prod 76VcMk1v9iafeBT3: opened after 10.9 s, retries cut at 5 and 10.3 s).
 */
function limitForLine(limitMs: number): number {
  return Math.max(
    limitMs,
    Math.min(HANDSHAKE_TIMEOUT_MS, (lineOpenMs ?? 0) * 2),
  );
}
let reconnectAttempts = 0;
// Once fast retries run out, an active tab retries at a slower rate.
let reconnectPaused = false;
let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
let lineWatchTimer: ReturnType<typeof setTimeout> | null = null;
let lineCheckRunning = false;
/** Reconnects started because the hub answered, since the last open. */
let provenRetries = 0;
let nextProvenRetryAt = 0;
let lastUserRetryAt = 0;
/** When a silent socket was last replaced because the hub answered. */
let silenceProvenAt: number | null = null;
/** Request id of the shared connection, by which the hub knows it. */
let sharedWsRequestId: string | null = null;
let earlyQuestionTimer: ReturnType<typeof setTimeout> | null = null;
/** The last arrival whose silence was already asked about early. */
let earlyQuestionAfter: number | null = null;
/** When the pending reconnect timer fires (null = none scheduled). */
let reconnectTimerDueAt: number | null = null;

// Virtual channel subscriptions: channel → ChannelState
const channels = new Map<string, ChannelState>();

/**
 * What a resync handler is asked to do. A fresh read must begin after the gap
 * boundary, or after the acknowledgement if the hub could not bound the gap.
 * On resume, an in-flight read can already cover the absence.
 * `beforeFirstAck` means the channel was never live before the acknowledgement.
 */
export interface ChannelResyncRequest {
  readonly freshReadRequired: boolean;
  readonly beforeFirstAck?: true;
  /** Browser clock upper bound on the last event outside the checked read. */
  readonly gapEndedAt?: number;
}
type ChannelResyncHandler = (request: ChannelResyncRequest) => void;

// Gap-too-old handlers per channel (refetch the channel's data). Kept apart
// from ChannelState so a handler can register before/after the subscription.
const resyncHandlers = new Map<
  string,
  Map<ChannelResyncHandler, () => boolean>
>();
const guestIdentityChangeHandlers = new Set<() => void>();

// A browser whose WebSocket upgrade reaches the server without our cookies
// (iOS Chrome WKWebView, data-saver proxies) is refused with a 401 within a
// few ms on every retry, and the lead cookie is httpOnly, so the page cannot
// name itself. After two such fast refusals the socket opens with a
// single-use ticket the HTTP API hands out (the HTTP request carries cookies).
const COOKIELESS_REFUSAL_MAX_MS = 3_000;
const COOKIELESS_REFUSALS_BEFORE_TICKET = 2;
export type WsTicketProvider = () => Promise<string | null>;
let wsTicketProvider: WsTicketProvider | null = null;
let consecutiveFastRefusals = 0;
let upgradeTicketMode = false;
let ticketFetchInFlight = false;
let ticketFetchStartedAt: number | null = null;
/** Bumped when a ticket call is given up: its late answer opens nothing. */
let ticketFetchAttempt = 0;

/** Registered by the page (it owns the user and locale the HTTP call needs). */
export function registerWsTicketProvider(
  provider: WsTicketProvider,
): () => void {
  return registerLatest(wsTicketProviders, provider, (current) => {
    wsTicketProvider = current;
  });
}

const wsTicketProviders: WsTicketProvider[] = [];

async function requestWsTicket(
  provider: WsTicketProvider,
): Promise<string | null> {
  try {
    return await provider();
  } catch {
    return null;
  }
}

/**
 * Several mounted subscriptions each register a provider or factory; the
 * newest one still mounted is used. Unmounting the newest falls back to an
 * older mount instead of clearing it while other subscriptions still need it
 * (prod uFAUD0NKlji0i3rS / 4fJOumWJXwLvemeo 12-19: a /threads tab whose
 * upgrades never reached either edge timed out six handshakes over 2 min and
 * never tried the event stream; nothing on either edge requested /ws/events).
 */
function registerLatest<T>(
  registry: T[],
  entry: T,
  apply: (current: T | null) => void,
): () => void {
  registry.push(entry);
  apply(entry);
  return (): void => {
    const index = registry.lastIndexOf(entry);
    if (index === -1) {
      return;
    }
    registry.splice(index, 1);
    apply(registry.at(-1) ?? null);
  };
}

/** Test seam: the ticket state that outlives a socket. */
export function describeWsTicketState(): {
  ticketMode: boolean;
  fastRefusals: number;
} {
  return {
    ticketMode: upgradeTicketMode,
    fastRefusals: consecutiveFastRefusals,
  };
}

// ============================================================================
// HTTP EVENT STREAM FALLBACK
// ============================================================================
// Some visitors' paths (extensions, corporate proxies, carrier middleboxes)
// block the WebSocket upgrade while ordinary HTTPS reaches the edge: the
// handshakes never arrive at either edge (prod NhUR/uFAU/3thV 2026-12-18).
// After WS_FALLBACK_AFTER_FAILED_HANDSHAKES handshakes of a visible, online
// tab that never opened, the same channels move to `GET /ws/events` (same
// auth, channel keys, permission checks and payloads). A background probe
// moves the tab back once a WebSocket opens again.

const WS_FALLBACK_AFTER_FAILED_HANDSHAKES = 2;
/** A fast HTTP answer alone does not mean a fresh WebSocket upgrade has stalled. */
const FRESH_UPGRADE_BEFORE_RACE_MS = 1_000;
/** Delays of the background WebSocket probe while on the event stream. */
const WS_PROBE_DELAYS_MS = [30_000, 60_000, 120_000, 300_000, 600_000];
const WS_PROBE_MAX_DELAY_MS = 600_000;
const WS_PROBE_TIMEOUT_MS = HANDSHAKE_TIMEOUT_MS;

type RealtimeTransport = "websocket" | "event-stream";

let eventStreamFactory: EventStreamSocketFactory | null = null;
let transportMode: RealtimeTransport = "websocket";
/** Consecutive WebSocket handshakes of a visible, online tab that never opened. */
let failedWsHandshakes = 0;
const failedWsHandshakeIds: string[] = [];
let eventStreamSince: number | null = null;
let wsProbeTimer: ReturnType<typeof setTimeout> | null = null;
let wsProbeAttempts = 0;
let cancelWsProbe: (() => void) | null = null;

type EdgeResponse = Parameters<Parameters<typeof onBrowserEdgeResponse>[0]>[0];

interface EventStreamRace {
  socket: RealtimeSocket;
  primary: RealtimeSocket;
  requestId: string;
  upgradeRequestId: string;
  firstDropRequestId: string;
  startedAt: number;
  proof: EdgeResponse;
  logger: EndpointLogger;
  primaryErrorObserved: boolean;
  longPoll: boolean;
  /** Our edge answered another request since the race started. */
  edgeAnswered: boolean;
  upgradeFailure?: {
    code: number;
    source: DropInfo["closeObservation"]["source"];
  };
}

let eventStreamRace: EventStreamRace | null = null;
let deferredRaceTimer: ReturnType<typeof setTimeout> | null = null;

type RaceFailure = {
  requestId: string;
  upgradeRequestId: string;
  proofRequestId: string;
  startedAtMs: number;
  durationMs: number;
  closeCode: number;
  closeReason: string;
  longPoll: boolean;
  onlineAtClose: boolean;
  visibleAtClose: boolean;
};
/**
 * Second connections that failed next to a pending upgrade since the last open
 * one. Each is one step on the way back, like a failed retry: the outage has
 * one report, and it names them.
 */
const raceFailures: RaceFailure[] = [];
/** The last HTTP answer of our edge: this path worked at that moment. */
let lastEdgeProof: EdgeResponse | null = null;

/**
 * After a failed retry an HTTP answer often is what starts the next upgrade.
 * That upgrade needs a connection of its own, while the one that just answered
 * is open: ask over it too. Prod 76VcMk1v9iafeBT3 12-27: the hub answered 6.4 s
 * after the drop, the upgrade that followed took 13.6 s to reach it.
 */
function raceEventStreamAfterProof(): void {
  const handshake = pendingHandshake;
  const proof = lastEdgeProof;
  const lastRetry = retryHandshakes.at(-1);
  if (
    handshake === null ||
    proof === null ||
    pendingDrop === null ||
    lastRetry === undefined ||
    // An older answer says nothing about the path that failed since.
    proof.at < pendingDrop.closedAtMs ||
    proof.at < lastRetry.startedAtMs
  ) {
    return;
  }
  raceEventStream({ ...proof, at: handshake.startedAt });
}

function canContinueTransportRace(): boolean {
  return !pageUnloading && isTabVisible() && isOnline() && channels.size > 0;
}

function closeUnusedRaceSocket(
  race: EventStreamRace,
  winner: RealtimeTransport | null,
): void {
  const closePrimary = winner === "event-stream";
  const socket = closePrimary ? race.primary : race.socket;
  const evidence = {
    requestId: closePrimary ? race.upgradeRequestId : race.requestId,
    firstDropRequestId: race.firstDropRequestId,
    transport: closePrimary ? "websocket" : "event-stream",
    winner,
  };
  race.logger.debug(
    "[WS Client] Deliberately closed transport race candidate",
    evidence,
  );
  try {
    socket.close(1000, TRANSPORT_RACE_CLOSE_REASON);
  } catch {
    // The browser may already have closed this candidate.
  }
}

function clearDeferredRace(): void {
  if (deferredRaceTimer !== null) {
    clearTimeout(deferredRaceTimer);
    deferredRaceTimer = null;
  }
}

function clearEventStreamRace(winner: "websocket" | null = null): void {
  clearDeferredRace();
  const race = eventStreamRace;
  if (race !== null) {
    eventStreamRace = null;
    closeUnusedRaceSocket(race, winner);
  }
}

function raceEventStream(proof: EdgeResponse, forcePoll = false): void {
  const primary = sharedWs;
  const handshake = pendingHandshake;
  const factory = eventStreamFactory;
  const logger = lastLogger;
  if (
    !primary ||
    primary.readyState !== WS_CONNECTING ||
    !handshake ||
    handshake.timedOut ||
    handshake.racedEventStream ||
    !factory ||
    !logger ||
    transportMode !== "websocket" ||
    proof.at < handshake.startedAt ||
    proof.requestId === handshake.requestId ||
    proof.status < 200 ||
    proof.status >= 300 ||
    !canContinueTransportRace()
  ) {
    return;
  }
  // Ordinary page reads can answer on an existing HTTP connection before a
  // fresh WebSocket finishes. Give that upgrade a chance to admit channels
  // before electing a fallback. During a known outage, still race immediately.
  const wait = handshake.startedAt + FRESH_UPGRADE_BEFORE_RACE_MS - Date.now();
  if (pendingDrop === null && !handshake.errorObserved && wait > 0) {
    deferredRaceTimer ??= setTimeout(() => {
      deferredRaceTimer = null;
      if (pendingHandshake === handshake) {
        raceEventStream(proof, forcePoll);
      }
    }, wait);
    return;
  }
  clearDeferredRace();
  handshake.racedEventStream = true;
  const startedAt = Date.now();
  const requestId = mintRequestId();
  const firstDropRequestId = pendingDrop?.requestId ?? handshake.requestId;
  const streamUrl = socketUrl(
    "event-stream",
    requestId,
    null,
    firstDropRequestId,
  );
  const longPoll = forcePoll || describeEventStreamMode() === "long-poll";
  const raceUrl = longPoll
    ? `${streamUrl}&${EVENT_STREAM_LONG_POLL_PARAM}=1`
    : streamUrl;
  let socket: RealtimeSocket;
  try {
    socket = factory(raceUrl);
  } catch (error) {
    logger.error("[WS Client] Could not start event stream race candidate", {
      requestId,
      upgradeRequestId: handshake.requestId,
      firstDropRequestId,
      proofRequestId: proof.requestId,
      edgeRequestId: proof.edgeRequestId,
      errorName: error instanceof Error ? error.name : null,
    });
    return;
  }
  const race: EventStreamRace = {
    socket,
    primary,
    requestId,
    upgradeRequestId: handshake.requestId,
    firstDropRequestId,
    startedAt,
    proof,
    logger,
    primaryErrorObserved: handshake.errorObserved,
    longPoll,
    edgeAnswered: false,
  };
  eventStreamRace = race;
  socket.addEventListener("open", () => {
    if (eventStreamRace !== race) {
      return;
    }
    if (
      sharedWs !== primary ||
      pendingHandshake !== handshake ||
      !canContinueTransportRace()
    ) {
      clearEventStreamRace();
      return;
    }
    eventStreamRace = null;
    // Install the ready owner before the old close callback can run.
    openSocket(logger, null, race);
    closeUnusedRaceSocket(race, "event-stream");
  });
  socket.addEventListener("close", (event) => {
    if (eventStreamRace !== race) {
      return;
    }
    eventStreamRace = null;
    raceFailures.push({
      requestId,
      upgradeRequestId: race.upgradeRequestId,
      proofRequestId: proof.requestId,
      startedAtMs: startedAt,
      durationMs: Date.now() - startedAt,
      closeCode: event.code,
      closeReason: event.reason.slice(0, 200),
      longPoll,
      onlineAtClose: isOnline(),
      visibleAtClose: isTabVisible(),
    });
    if (raceFailures.length > MAX_FAST_RECONNECT_ATTEMPTS) {
      raceFailures.shift();
    }
    const lostOpeningResponse =
      event.reason === "event-stream-no-open" ||
      /^event-stream-(?:network|no-open-read-failed):(?:TypeError|NetworkError)$/.test(
        event.reason,
      );
    if (!race.longPoll && lostOpeningResponse) {
      // A stream that ends before OPEN has not subscribed any channels. The
      // edge already answered a complete request, so race a complete poll
      // while the upgrade is still pending.
      handshake.racedEventStream = false;
      raceEventStream(proof, true);
    }
  });
}

type AttemptKind = RealtimeTransport | "long-poll";

/**
 * Attempts past their deadline, one per kind. A deadline starts the next
 * attempt and ends nothing: on a slow line the first one is often still on its
 * way, and the first to open wins. Before, each attempt was cut and begun
 * anew: a line that needs 16 s per connection never came back.
 */
interface OverdueAttempt {
  socket: RealtimeSocket;
  startedAt: number;
  /** Makes it the attempt the page waits for again. */
  resume: () => void;
}
const overdueAttempts = new Map<AttemptKind, OverdueAttempt>();

function endOverdueAttempt(
  kind: AttemptKind,
  code: number,
  reason: string,
): void {
  const attempt = overdueAttempts.get(kind);
  if (!attempt) {
    return;
  }
  overdueAttempts.delete(kind);
  try {
    attempt.socket.close(code, reason);
  } catch {
    // The browser may already have closed it.
  }
}

/** A connection is open, or the page wants none: nobody waits for these. */
function endOverdueAttempts(reason = TRANSPORT_RACE_CLOSE_REASON): void {
  for (const kind of [...overdueAttempts.keys()]) {
    endOverdueAttempt(kind, 1000, reason);
  }
}

function nextAttemptKind(): AttemptKind {
  if (!usesEventStream()) {
    return "websocket";
  }
  return describeEventStreamMode() === "stream" ? "event-stream" : "long-poll";
}

/**
 * An overdue attempt of this kind that still has time. Browsers run one
 * WebSocket handshake per address (RFC 6455, 4.1), so a second one would only
 * wait behind it. Without the HTTP stream a fresh upgrade is the only other
 * try there is, and replaces it.
 */
function overdueAttemptWithTime(kind: AttemptKind): OverdueAttempt | null {
  const attempt = overdueAttempts.get(kind);
  return attempt !== undefined &&
    eventStreamFactory !== null &&
    attempt.socket.readyState === WS_CONNECTING &&
    Date.now() - attempt.startedAt < ATTEMPT_LIFE_MS
    ? attempt
    : null;
}

/** Channels still waiting for their first ack read their data again after it. */
function markFirstAckDelayed(): void {
  for (const state of channels.values()) {
    state.firstAckDelayed ||= state.lastSeq === null;
  }
}

/** The same proof for a stream racing a hung upgrade: race a poll instead. */
function noteHeldRaceStream(proof: EdgeResponse): void {
  const race = eventStreamRace;
  if (
    race === null ||
    race.edgeAnswered ||
    race.longPoll ||
    proof.requestId === race.requestId ||
    proof.at < race.startedAt ||
    describeEventStreamMode() !== "stream"
  ) {
    return;
  }
  race.edgeAnswered = true;
  setTimeout(
    () => {
      const handshake = pendingHandshake;
      if (eventStreamRace !== race || !handshake) {
        return; // opened, given up, or already the pending attempt
      }
      eventStreamRace = null;
      race.socket.close(1000, HELD_STREAM_CLOSE_REASON);
      markFirstAckDelayed();
      handshake.racedEventStream = false;
      raceEventStream(race.proof);
    },
    Math.max(0, race.startedAt + BUFFERED_STREAM_MIN_WAIT_MS - Date.now()),
  );
}

/**
 * Our edge answered an HTTP request of this page while the event stream is
 * still waiting for its open event, which the hub writes as soon as the
 * request arrives. The path answers complete responses and holds the streaming
 * one: end the stream after the buffering wait instead of the full handshake
 * budget, and poll. Prod 3thVegwKB6zS4A8T 12-26: upgrades blocked, the stream
 * held for 15 s with HTTPS working, and polling only came after one more
 * upgrade had timed out.
 */
function noteHeldEventStream(proof: EdgeResponse): void {
  noteHeldRaceStream(proof);
  const handshake = pendingHandshake;
  if (
    !handshake?.streamingBody ||
    handshake.edgeAnswered ||
    handshake.timedOut ||
    proof.requestId === handshake.requestId ||
    proof.at < handshake.startedAt
  ) {
    return;
  }
  handshake.edgeAnswered = true;
  refreshHandshakeDeadline(false, true);
}

/** Registered by the page, like the ticket provider. Without it: WebSocket only. */
export function registerEventStreamTransport(
  factory: EventStreamSocketFactory,
): () => void {
  return registerLatest(eventStreamFactories, factory, (current) => {
    eventStreamFactory = current;
  });
}

const eventStreamFactories: EventStreamSocketFactory[] = [];

/** Test seam: which transport carries the channels and the fallback counters. */
export function describeRealtimeTransport(): {
  transport: RealtimeTransport;
  failedWsHandshakes: number;
  wsProbeAttempts: number;
  eventStreamAvailable: boolean;
  ticketProviderAvailable: boolean;
} {
  return {
    transport: transportMode,
    failedWsHandshakes,
    wsProbeAttempts,
    eventStreamAvailable: eventStreamFactory !== null,
    ticketProviderAvailable: wsTicketProvider !== null,
  };
}

/** Run the background WebSocket probe now instead of on its timer. */
export function probeWebSocketNow(logger: EndpointLogger): void {
  if (wsProbeTimer !== null) {
    clearTimeout(wsProbeTimer);
    wsProbeTimer = null;
  }
  probeWebSocket(logger);
}

function clearWsProbe(): void {
  if (wsProbeTimer !== null) {
    clearTimeout(wsProbeTimer);
    wsProbeTimer = null;
  }
  cancelWsProbe?.();
}

/**
 * Count a WebSocket handshake that never opened. Returns the fallback reason
 * when this failure moves the tab to the event stream.
 */
function noteFailedWsHandshake(
  requestId: string,
  timedOut: boolean,
  countable: boolean,
  edgeAnsweredDuringHandshake: boolean,
): string | null {
  if (!countable || eventStreamFactory === null) {
    return null;
  }
  failedWsHandshakes++;
  failedWsHandshakeIds.push(requestId);
  if (failedWsHandshakeIds.length > WS_FALLBACK_AFTER_FAILED_HANDSHAKES + 2) {
    failedWsHandshakeIds.shift();
  }
  // The hub saw this handshake arrive altered (Upgrade stripped, key
  // mangled): no retry of the same upgrade can pass that proxy.
  const refusal = parseWsHandshakeRefusal(getRawCookieString());
  if (refusal !== null && refusal.requestId === requestId.toLowerCase()) {
    return `handshake-altered:${refusal.reason}`;
  }
  // Our edge answered this page's HTTPS while the upgrade sat unanswered for
  // the whole handshake deadline: the path to us works, only the upgrade does
  // not. Waiting for a second failure costs a visible tab its outage deadline
  // when backoff and hiding leave room for one try (prod NhUReZgdh_PnN18B
  // 12-19 15:36: Android after a freeze, one 4 s timeout bracketed by s2 HTTP
  // answers, 21.8 s visible, never moved). The probe moves it back.
  if (timedOut && edgeAnsweredDuringHandshake) {
    return "handshake-timeout-edge-answered";
  }
  // The upgrade goes on beside the next attempt, which has to take the other
  // transport: a second upgrade would wait behind this one. Without any HTTP
  // traffic nothing else could prove the path (prod 8YJqDpD3i5wDO2Mv 12-26).
  if (timedOut) {
    return pendingDrop === null
      ? "handshake-timeout"
      : "handshake-timeout-during-outage";
  }
  if (failedWsHandshakes < WS_FALLBACK_AFTER_FAILED_HANDSHAKES) {
    return null;
  }
  return "handshake-failed";
}

function switchToEventStream(
  logger: EndpointLogger,
  reason: string,
  evidence: {
    requestId: string | null;
    firstDropRequestId: string | null;
    lastCloseCode: number | null;
    timedOut: boolean;
    socketErrorPhase: DropInfo["socketErrorPhase"];
    handshakeMs: number | null;
    ticketMode: boolean;
  },
): void {
  // The probe backoff (wsProbeAttempts) is kept for the page's lifetime: a
  // path that lets upgrades through only now and then is probed less often.
  transportMode = "event-stream";
  logger.info(OperationalOutcome.WS_EVENT_STREAM_FALLBACK, {
    reason,
    failedHandshakes: failedWsHandshakes,
    failedHandshakeIds: [...failedWsHandshakeIds],
    ...evidence,
  });
  failedWsHandshakes = 0;
  failedWsHandshakeIds.length = 0;
}

function scheduleWsProbe(logger: EndpointLogger): void {
  if (wsProbeTimer !== null || cancelWsProbe !== null) {
    return;
  }
  const delay =
    WS_PROBE_DELAYS_MS[
      Math.min(wsProbeAttempts, WS_PROBE_DELAYS_MS.length - 1)
    ] ?? WS_PROBE_MAX_DELAY_MS;
  wsProbeTimer = setTimeout(() => {
    wsProbeTimer = null;
    probeWebSocket(logger);
  }, delay);
}

/**
 * The event stream carries channels until a replacement WebSocket opens.
 * Adopt that connection and replay from the current channel cursors.
 */
function probeWebSocket(logger: EndpointLogger): void {
  if (
    cancelWsProbe !== null ||
    transportMode !== "event-stream" ||
    pageUnloading ||
    channels.size === 0 ||
    typeof WebSocket === "undefined"
  ) {
    return;
  }
  if (
    !isTabVisible() ||
    !isOnline() ||
    overdueAttemptWithTime("websocket") !== null
  ) {
    scheduleWsProbe(logger);
    return;
  }
  endOverdueAttempt(
    "websocket",
    HANDSHAKE_OVERDUE_CODE,
    HANDSHAKE_OVERDUE_REASON,
  );
  wsProbeAttempts++;
  let candidate: WebSocket | null = null;
  const cancel = (): void => {
    clearTimeout(timeout);
    cancelWsProbe = null;
    try {
      candidate?.close(1000, "transport-probe");
    } catch {
      /* already closing */
    }
  };
  const failed = (): void => {
    if (cancelWsProbe === cancel) {
      cancel();
      if (transportMode === "event-stream" && channels.size > 0) {
        scheduleWsProbe(logger);
      }
    }
  };
  const timeout = setTimeout(failed, WS_PROBE_TIMEOUT_MS);
  cancelWsProbe = cancel;
  const openCandidate = (ticket: string | null): void => {
    if (cancelWsProbe !== cancel) {
      return;
    }
    if (transportMode !== "event-stream" || !canContinueTransportRace()) {
      failed();
      return;
    }
    const requestId = mintRequestId();
    const startedAt = Date.now();
    const socket = new WebSocket(
      `${socketUrl("websocket", requestId, ticket)}&probe=1`,
    );
    candidate = socket;
    socket.addEventListener("close", failed, { once: true });
    // Its first message, not its "open": some browsers and proxies report a
    // connection open that never carries anything. The hub greets each one.
    socket.addEventListener(
      "message",
      () => {
        if (cancelWsProbe !== cancel) {
          return;
        }
        if (transportMode !== "event-stream" || !canContinueTransportRace()) {
          failed();
          return;
        }
        clearTimeout(timeout);
        cancelWsProbe = null;
        logger.info(OperationalOutcome.WS_EVENT_STREAM_UPGRADED, {
          probeRequestId: requestId,
          probeHandshakeMs: Date.now() - startedAt,
          probeAttempts: wsProbeAttempts,
          eventStreamForMs:
            eventStreamSince === null ? null : Date.now() - eventStreamSince,
          channelCount: channels.size,
        });
        transportMode = "websocket";
        eventStreamSince = null;
        clearReconnectTimer();
        clearVisibilityResumeTimer();
        clearSubscriptionRecovery();
        const old = sharedWs;
        reopenedBy = "transport-switch";
        // Install the new owner before the old close callback can run.
        openSocket(logger, null, undefined, { socket, requestId, startedAt });
        try {
          old?.close(1000, "transport-switch");
        } catch {
          /* already closing */
        }
      },
      { once: true },
    );
  };
  if (upgradeTicketMode && wsTicketProvider !== null) {
    void requestWsTicket(wsTicketProvider).then(openCandidate);
  } else {
    openCandidate(null);
  }
}

// Last real logger handed to connect(): the visibility-restore reconnect has
// no caller of its own, and a no-op logger there hid every failure after it.
let lastLogger: EndpointLogger | null = null;
// When the socket last went down - reported with the recovery so a flaky
// connection shows how long live updates were missing.
let disconnectedAt: number | null = null;
// Navigation/close tears the socket down on purpose - not a reportable drop.
let pageUnloading = false;
// When the current socket opened / last delivered a frame. A drop report with
// these tells a handshake failure (never opened), an idle cut by a proxy or
// carrier (long silence before the close) and a server kill mid-traffic apart;
// the close code alone is 1006 for all of them.
let openedAt: number | null = null;
let lastFrameAt: number | null = null;
let lastApplicationEventAt: number | null = null;
let lastVisibilityChangeAt: number | null = null;
let lastNetworkChangeAt: number | null = null;
let lastPageCacheRestoreAt: number | null = null;
// Background park state: when the last stream request pre-warmed a channel,
// the pending quiet check, and whether the current outage waits for the tab
// to become visible again instead of retrying in the background.
let lastPreWarmAt: number | null = null;
let parkTimer: ReturnType<typeof setTimeout> | null = null;
let backgroundParkedAt: number | null = null;
let visibilityResumeTimer: ReturnType<typeof setTimeout> | null = null;
let reconnectHeldForVisibility = false;
let reconnectHeldForCookieLoss = false;
let livenessTimer: ReturnType<typeof setInterval> | null = null;
// Evidence that the page was away long enough for its socket to be dead
// without a close (hidden for a while, frozen, offline, BFCache). The next
// resume then reconciles every owned channel with the server over HTTP.
let hiddenSinceAt: number | null = null;
let awayEvidence: "frozen" | "offline" | "page-cache" | null = null;
// Channels whose data a resume refetched while their replay cursor was
// dropped, with the socket that was open at that moment (null: none). An ack
// on a replacement socket refetches once more: the events between that first
// refetch and the fresh cursor went to the dead socket. An ack on the same
// socket needs nothing more: it kept delivering throughout, and the
// subscriber re-applies what arrived while its read was in flight.
const resyncAfterAck = new Map<string, RealtimeSocket | null>();

/** Close details of the socket that started the current outage. */
interface DropInfo {
  requestId: string;
  transport: RealtimeTransport;
  closedAtMs: number;
  closeObservation: {
    source:
      | "native-event"
      | "handshake-deadline"
      | "heartbeat-deadline"
      | "resume-probe-deadline"
      | "subscription-deadline";
    socketState: number;
    errorToCloseMs: number | null;
  };
  code: number;
  reason: string;
  wasClean: boolean;
  /** True when the server sent 1012 or an explicit server-restart frame before close. */
  plannedRestart: boolean;
  /** True when this handshake was the first wake reconnect after background-park. */
  resumedFromBackgroundPark: boolean;
  /** How long the tab sat background-parked before waking (null = not post-park). */
  parkedForMs: number | null;
  online: boolean;
  /** Tab was hidden when the socket closed (mobile background, frozen tab). */
  hiddenAtClose: boolean;
  backgroundParkScheduled: boolean;
  channelCount: number;
  /** null = the socket never opened (handshake/upgrade failed) */
  connectedForMs: number | null;
  handshakeMs: number;
  handshakeTimedOut: boolean;
  handshakeVisibleAtStart: boolean;
  handshakeContext: ReturnType<typeof readHandshakeContext> & {
    /** Visible, online time before a parked socket's first upgrade failed. */
    wakeVisibleMs: number | null;
    browserHeartbeatAgeMs: number | null;
    sinceLastApplicationEventMs: number | null;
    backgroundActivityRemainingMs: number;
  };
  backgroundStreamRetryUntil: number | null;
  firstBackgroundRetryAt: number | null;
  backgroundRetrySuspendedMs: number;
  backgroundNetworkBlocked: boolean;
  readRecoveryProbed: boolean;
  /** A hidden stream retry overran its own upgrade deadline (`noteHiddenStreamAttempt`). */
  hiddenTimersStarved: boolean;
  foregroundWakeRecoveryGranted: boolean;
  sawOfflineDuringDrop: boolean;
  socketErrorPhase: "handshake" | "connected" | null;
  lastValidFrame:
    | "event"
    | "batch"
    | "subscribed"
    | "guest-identity-changed"
    | "subscribe-refused"
    | "server-restart"
    | null;
  acknowledgedChannels: number;
  sinceLastFrameMs: number | null;
  msSinceVisibilityChange: number | null;
  msSinceNetworkChange: number | null;
  /** Device sleep that ended right at the close (null = none). */
  deviceSuspendedMs: number | null;
  /** Time since the last device wake or frozen-page resume. */
  msSinceDeviceResume: number | null;
  /** What the page lifecycle says caused the close (null = nothing). */
  lifecycleReason: LifecycleReason | null;
  /**
   * An HTTP answer from our edge cut this outage's reconnect backoff short
   * (once per outage): which request proved the path and how much wait it saved.
   */
  edgeProvenRetry: { requestId: string; savedMs: number } | null;
  /**
   * Time the device slept during this outage while the page stayed visible
   * (a gap in the liveness timer). Neither deadline clock counts it.
   */
  deviceSuspendedDuringDropMs: number;
  /**
   * The outage began right after a device wake and its deadline passed:
   * when the report started to wait for the device to stay awake.
   */
  postWakeConfirmStartedAt: number | null;
  /** The device slept again during that wait (a brief or dark wake). */
  postWakeOutageHeld: boolean;
}
// The current outage: its first close, whether it was reported, and how long
// it lasted while the user could notice it (tab visible + browser online).
let pendingDrop: DropInfo | null = null;
let backgroundRetryClock: { checkedAt: number; wasHidden: boolean } | null =
  null;
let dropReported = false;
let reconnectExhaustionReported = false;
let dropReconnectCount = 0;
let failedHandshakesDuringDrop = 0;
interface FailedRetry {
  [key: string]: string | number | boolean | null | undefined;
  requestId: string;
  startedAtMs: number;
  durationMs: number;
  closeCode: number;
  closeReason: string;
  transport: "websocket" | "event-stream" | "long-poll";
  timedOut: boolean;
  visibleAtStart: boolean;
  onlineAtClose: boolean;
  socketErrorPhase?: DropInfo["socketErrorPhase"];
  closeSource?: DropInfo["closeObservation"]["source"];
}
let firstFailedRetry: FailedRetry | null = null;
const retryHandshakes: FailedRetry[] = [];
let lastFailedHandshakeRequestId: string | null = null;
let lastFailedHandshakeMs: number | null = null;
let lastFailedHandshakeCode: number | null = null;
let lastFailedHandshakeContext:
  | (ReturnType<typeof readHandshakeContext> & {
      timedOut: boolean;
      socketErrorPhase: DropInfo["socketErrorPhase"];
      visibleAtStart: boolean;
      visibleAtClose: boolean;
      onlineAtClose: boolean;
      msSinceVisibilityChange: number | null;
    })
  | null = null;
let slowestFailedHandshake: {
  requestId: string;
  durationMs: number;
  closeCode: number;
  timedOut: boolean;
} | null = null;
let maxReconnectTimerOverrunMs = 0;
let noticeableDownMs = 0;
let noticeableSince: number | null = null;
let dropCheckTimer: ReturnType<typeof setInterval> | null = null;

/** Things that go on for the person while the tab is hidden, like a call. */
let backgroundUses = 0;

/** On screen, or in use by ear: both notice when events stop. */
function isTabVisible(): boolean {
  return (
    typeof window === "undefined" ||
    backgroundUses > 0 ||
    getVisibilityState() === "visible"
  );
}

/**
 * Keeps the connection open while the tab is hidden, until the returned
 * function is called: the answer of a voice call has to arrive there too.
 */
export function keepConnectionInBackground(): () => void {
  backgroundUses++;
  let released = false;
  return (): void => {
    if (released) {
      return;
    }
    released = true;
    backgroundUses--;
    scheduleBackgroundPark();
  };
}

function readHandshakeContext(): ReturnType<typeof navigationTimingEvidence> & {
  csrfCookieReadable: boolean | null;
  msSincePageCacheRestore: number | null;
  /** Network path hints, to tell a handshake that never reached the edge from a slow link. */
  connectionType: string | null;
  connectionEffectiveType: string | null;
  connectionRttMs: number | null;
  connectionDownlinkMbps: number | null;
  connectionSaveData: boolean | null;
} {
  const connection = getNetworkConnection();
  let csrfCookieReadable: boolean | null = null;
  try {
    csrfCookieReadable = getRawCookieString()
      .split(";")
      .some((cookie) =>
        cookie.trimStart().startsWith(`${CSRF_TOKEN_COOKIE_NAME}=`),
      );
  } catch {
    // A browser can prohibit document.cookie access for this frame.
  }
  return {
    ...navigationTimingEvidence(),
    csrfCookieReadable,
    connectionType: connection.type,
    connectionEffectiveType: connection.effectiveType,
    connectionRttMs: connection.rttMs,
    connectionDownlinkMbps: connection.downlinkMbps,
    connectionSaveData: connection.saveData,
    msSincePageCacheRestore:
      lastPageCacheRestoreAt === null
        ? null
        : Math.max(0, Date.now() - lastPageCacheRestoreAt),
  };
}

function currentNoticeableDownMs(): number {
  return (
    noticeableDownMs +
    (noticeableSince === null ? 0 : Date.now() - noticeableSince)
  );
}

function currentWakeVisibleMs(
  handshake: NonNullable<typeof pendingHandshake>,
  now: number,
): number {
  return (
    handshake.wakeVisibleMs +
    (handshake.wakeVisibleSince === null ? 0 : now - handshake.wakeVisibleSince)
  );
}

function updateDropVisibility(): void {
  if (pendingHandshake?.resumedFromBackgroundPark) {
    const now = Date.now();
    pendingHandshake.wakeVisibleMs = currentWakeVisibleMs(
      pendingHandshake,
      now,
    );
    pendingHandshake.wakeVisibleSince =
      isTabVisible() && isOnline() ? now : null;
  }
  if (disconnectedAt !== null) {
    const now = Date.now();
    updateBackgroundRetryClock(now);
    noticeableDownMs = currentNoticeableDownMs();
    noticeableSince = isTabVisible() && isOnline() ? now : null;
    if (
      pendingDrop !== null &&
      (pendingDrop.hiddenAtClose ||
        noticeableDownMs < UNSEEN_OUTAGE_MAX_VISIBLE_MS ||
        isSuspendedForegroundRetry(pendingDrop)) &&
      !pendingDrop.foregroundWakeRecoveryGranted &&
      !dropReported &&
      isTabVisible() &&
      isOnline() &&
      (hasOnlyHiddenFailedRetries() ||
        isHiddenRetryAwaitingWake(pendingDrop) ||
        isStarvedHiddenStreamRetry(pendingDrop, now) ||
        isUnattemptedShortHiddenDrop(pendingDrop))
    ) {
      // Every failed retry so far ran while hidden. Grant the foreground wake
      // the full visible-online recovery budget instead of letting background
      // failures trip the wall deadline seconds after the user returns.
      if (isStarvedHiddenStreamRetry(pendingDrop, now)) {
        pendingDrop.hiddenTimersStarved = true;
      }
      pendingDrop.foregroundWakeRecoveryGranted = true;
    }
  }
}

function stopDropCheck(): void {
  if (dropCheckTimer !== null) {
    clearInterval(dropCheckTimer);
    dropCheckTimer = null;
  }
}

function dropWallStartedAt(drop: DropInfo): number {
  return drop.hiddenAtClose
    ? (drop.firstBackgroundRetryAt ?? drop.closedAtMs)
    : drop.closedAtMs;
}

function isHiddenNetworkBlockedRetry(retry: FailedRetry): boolean {
  if (retry.visibleAtStart) {
    return false;
  }
  const rapidLocalAbort =
    !retry.timedOut &&
    retry.closeCode === WS_ABNORMAL_CLOSE_CODE &&
    retry.socketErrorPhase === "handshake" &&
    retry.durationMs < HIDDEN_NETWORK_BLOCK_HANDSHAKE_MS;
  const throttledBackgroundTimeout =
    retry.timedOut &&
    retry.closeCode === 4003 &&
    retry.closeSource === "handshake-deadline" &&
    (maxReconnectTimerOverrunMs >= HIDDEN_TIMER_THROTTLE_OVERRUN_MS ||
      retry.durationMs >=
        FIRST_WAKE_HANDSHAKE_MS + HIDDEN_TIMER_THROTTLE_OVERRUN_MS);
  return rapidLocalAbort || throttledBackgroundTimeout;
}

function isBackgroundNetworkBlocked(): boolean {
  if (retryHandshakes.length < HIDDEN_NETWORK_BLOCK_CONSECUTIVE_FAILURES) {
    return false;
  }
  return retryHandshakes
    .slice(-HIDDEN_NETWORK_BLOCK_CONSECUTIVE_FAILURES)
    .every(isHiddenNetworkBlockedRetry);
}

function hasOnlyHiddenFailedRetries(): boolean {
  return (
    failedHandshakesDuringDrop > 0 &&
    retryHandshakes.length > 0 &&
    retryHandshakes.every((retry) => !retry.visibleAtStart)
  );
}

/**
 * Inside a stream window a hidden upgrade is bounded by FIRST_WAKE_HANDSHAKE_MS
 * (`refreshHandshakeDeadline`). An attempt that ends, opens or is still
 * connecting HIDDEN_TIMER_THROTTLE_OVERRUN_MS past that bound proves the
 * browser was not running this tab's timers on schedule, so nothing the client
 * schedules can recover the socket before the wake (prod `Qp5Z6PyRCFhabXTj`
 * 20:32 UTC: the first retry's 4 s deadline fired after 7.3 s and its upgrade
 * reached neither app node; the second opened after 10.9 s although S2 logged
 * it 29 ms from arrival to upgrade; `noticeableDownMs: 0`, still hidden).
 */
function noteHiddenStreamAttempt(
  visibleAtStart: boolean,
  elapsedMs: number,
): void {
  const drop = pendingDrop;
  if (
    drop?.hiddenAtClose &&
    drop.backgroundStreamRetryUntil !== null &&
    !visibleAtStart &&
    elapsedMs >= FIRST_WAKE_HANDSHAKE_MS + HIDDEN_TIMER_THROTTLE_OVERRUN_MS
  ) {
    drop.hiddenTimersStarved = true;
  }
}

/**
 * A retry that started hidden outside a stream window has no handshake
 * deadline while the tab stays hidden (`refreshHandshakeDeadline`): the client
 * waits for the tab to return and then replaces the overdue upgrade. Android
 * Chrome can freeze that upgrade without ever closing it (prod
 * `Qp5Z6PyRCFhabXTj` 15:33 UTC: `pendingHandshakeMs: 25903`,
 * `noticeableDownMs: 0`, `visibleAtReport: false`). Nothing can recover the
 * socket before the wake, so the outage is measured in visible-online time
 * like a visibility-held retry, and the wake gets the full recovery budget.
 */
/**
 * The only retry so far started in front, and the tab hid before even the
 * shortest upgrade deadline: our own policy suspends that deadline while the
 * tab is hidden, so the attempt can neither fail nor succeed until the wake
 * (prod `PhBgxALrYEsYw4zo` 12-18 03:15: heartbeat close 4002 in front, the
 * reconnect started 0.4 s later, the tab hid 1.2 s into it, and the drop
 * check reported 60 s of wall time while hidden after 1.6 s visible).
 */
function isSuspendedForegroundRetry(drop: DropInfo): boolean {
  const handshake = pendingHandshake;
  return (
    handshake !== null &&
    handshake.visibleAtStart &&
    !handshake.timedOut &&
    handshake.hiddenBeforeDeadlineAt !== null &&
    drop.backgroundStreamRetryUntil === null &&
    failedHandshakesDuringDrop === 0
  );
}

/**
 * Inside a stream window a hidden upgrade ends by its hidden deadline
 * (`refreshHandshakeDeadline`: start + FIRST_WAKE_HANDSHAKE_MS, or the end of
 * the window). An upgrade that started in front, hid before that deadline
 * and is still connecting when the tab returns, more than
 * HIDDEN_TIMER_THROTTLE_OVERRUN_MS past it, proves the browser ran none of
 * this tab's timers while it was hidden: nothing the client schedules could
 * have recovered the socket before the user came back (prod
 * `biboKKYYaizjKUSa` 12-19 14:30: iOS Chrome, 1006 in front, the reconnect
 * started visible, the tab hid 468 ms in, its 4 s deadline never fired, and
 * the drop check reported 22 s of wall time 28 ms after the tab returned,
 * with 496 ms visible). `isSuspendedForegroundRetry` covers the same retry
 * outside a stream window, where our own policy holds the deadline.
 */
function isStarvedHiddenStreamRetry(drop: DropInfo, now: number): boolean {
  const handshake = pendingHandshake;
  const streamUntil = drop.backgroundStreamRetryUntil;
  if (
    handshake === null ||
    !handshake.visibleAtStart ||
    handshake.timedOut ||
    handshake.hiddenBeforeDeadlineAt === null ||
    streamUntil === null ||
    failedHandshakesDuringDrop > 0
  ) {
    return false;
  }
  const hiddenDeadline = Math.min(
    handshake.startedAt + FIRST_WAKE_HANDSHAKE_MS,
    streamUntil,
  );
  return now >= hiddenDeadline + HIDDEN_TIMER_THROTTLE_OVERRUN_MS;
}

function isHiddenRetryAwaitingWake(drop: DropInfo): boolean {
  if (isSuspendedForegroundRetry(drop)) {
    return true;
  }
  return (
    // A tab hidden right after the close counts too: under a second of
    // visible downtime (prod `uFAUD0NKlji0i3rS` 12-10 19:23: a park-resume
    // upgrade timed out 13 ms after a wake, the tab hid again 237 ms later,
    // and its hidden retry reached the edge 17.6 s after it started).
    (drop.hiddenAtClose ||
      currentNoticeableDownMs() < UNSEEN_OUTAGE_MAX_VISIBLE_MS) &&
    drop.backgroundStreamRetryUntil === null &&
    pendingHandshake !== null &&
    !pendingHandshake.visibleAtStart &&
    !pendingHandshake.timedOut &&
    retryHandshakes.every((retry) => !retry.visibleAtStart)
  );
}

/**
 * Our own policy stopped trying because the tab was hidden, and it never came
 * back: the connection was put aside, whether the socket closed before or
 * after the tab hid (prod uyAqpPPlq61nG10q: hidden for the last 9 h, seen
 * without a connection for 3.2 s).
 */
function isPutAsideHidden(): boolean {
  return (
    reconnectHeldForVisibility &&
    !isTabVisible() &&
    currentNoticeableDownMs() < FIRST_WAKE_HANDSHAKE_MS
  );
}

/**
 * The socket closed shortly before the tab hid (under a second of visible
 * downtime) and no reconnect attempt has started yet while the remaining
 * background stream window (if any) is shorter than the outage deadline
 * (prod `biboKKYYaizjKUSa` 12-20 05:40: iOS Chrome, 1006 in front, tab hid
 * 430 ms later with 6.3 s of stream window left, iOS suspended timers for
 * 109 s, and the drop check reported 110 s of wall time while still hidden
 * with 0 attempts and 430 ms visible). Keep the outage on the visible-online
 * clock and grant the wake its full recovery budget.
 */
function isUnattemptedShortHiddenDrop(drop: DropInfo): boolean {
  const retryUntil = drop.backgroundStreamRetryUntil;
  return (
    dropReconnectCount === 0 &&
    failedHandshakesDuringDrop === 0 &&
    currentNoticeableDownMs() < UNSEEN_OUTAGE_MAX_VISIBLE_MS &&
    (retryUntil === null ||
      retryUntil - dropWallStartedAt(drop) < DROP_REPORT_AFTER_MS)
  );
}

function usesVisibleDropClock(): boolean {
  const drop = pendingDrop;
  if (drop !== null && (!drop.online || drop.sawOfflineDuringDrop)) {
    // Offline time cannot recover the socket; count only visible+online time
    // so returning online grants the full recovery budget (prod 1-C1bOyhFP3vY6Wb).
    return true;
  }
  if (drop?.hiddenAtClose && drop.firstBackgroundRetryAt === null) {
    // Background timers may never run before the user returns. The first
    // foreground upgrade still needs its budget when that happens.
    return true;
  }
  if (
    drop !== null &&
    ((drop.hiddenAtClose &&
      (drop.backgroundNetworkBlocked || drop.hiddenTimersStarved)) ||
      drop.foregroundWakeRecoveryGranted)
  ) {
    // The browser held this background tab's network or timers: only the
    // time a user could see the outage counts.
    return true;
  }
  if (
    drop !== null &&
    !isTabVisible() &&
    (isHiddenRetryAwaitingWake(drop) || isUnattemptedShortHiddenDrop(drop))
  ) {
    return true;
  }
  const retryUntil = drop?.backgroundStreamRetryUntil ?? null;
  // A visibility-held retry can outlive a short remaining stream window.
  // Keep the wall deadline if it was reachable while background work was due.
  return (
    reconnectHeldForVisibility &&
    (retryUntil === null ||
      (drop !== null &&
        retryUntil - dropWallStartedAt(drop) < DROP_REPORT_AFTER_MS))
  );
}

function updateBackgroundRetryClock(now: number): void {
  const drop = pendingDrop;
  if (!drop?.hiddenAtClose || drop.firstBackgroundRetryAt === null) {
    return;
  }
  const retryUntil = drop.backgroundStreamRetryUntil;
  if (retryUntil === null) {
    return;
  }
  const previous = backgroundRetryClock ?? {
    checkedAt: drop.firstBackgroundRetryAt,
    wasHidden: true,
  };
  const expectedCheck = previous.checkedAt + DROP_CHECK_INTERVAL_MS;
  if (previous.wasHidden && now - expectedCheck >= DEVICE_SLEEP_MIN_MS) {
    // When the scheduler skips outage checks, retry and handshake timers can
    // be late too. Exclude that hidden gap from the time available for retry.
    drop.backgroundRetrySuspendedMs += Math.max(
      0,
      Math.min(now, retryUntil) - expectedCheck,
    );
  }
  backgroundRetryClock = { checkedAt: now, wasHidden: !isTabVisible() };
}

function dropDeadlineElapsedMs(droppedAt: number, now: number): number {
  updateBackgroundRetryClock(now);
  const visibleMs = currentNoticeableDownMs();
  if (usesVisibleDropClock()) {
    return visibleMs;
  }
  const drop = pendingDrop;
  if (drop?.hiddenAtClose && drop.backgroundStreamRetryUntil !== null) {
    const backgroundElapsedMs =
      Math.min(now, drop.backgroundStreamRetryUntil) -
      dropWallStartedAt(drop) -
      drop.backgroundRetrySuspendedMs;
    return Math.max(visibleMs, backgroundElapsedMs);
  }
  return Math.max(
    visibleMs,
    now -
      (drop ? dropWallStartedAt(drop) : droppedAt) -
      (drop?.deviceSuspendedDuringDropMs ?? 0),
  );
}

function lastFailedRetryTransport(): ReturnType<
  typeof browserTransportComparison
> {
  const retry = retryHandshakes.at(-1);
  return retry
    ? browserTransportComparison("http", retry.startedAtMs + retry.durationMs)
    : undefined;
}

function dropEvidence(
  reportedAt: number,
  droppedAt: number,
): Record<string, LoggerMetadata> {
  const {
    firstBackgroundRetryAt = null,
    transport = transportMode,
    ...observedDrop
  } = pendingDrop ?? {};
  return {
    ...observedDrop,
    firstBackgroundRetryDelayMs:
      firstBackgroundRetryAt === null
        ? null
        : firstBackgroundRetryAt - droppedAt,
    plannedRestart:
      pendingDrop?.plannedRestart ??
      pendingDrop?.code === WS_SERVICE_RESTART_CODE,
    dropCause: pendingDrop
      ? classifyWsDrop({ ...pendingDrop, maxReconnectTimerOverrunMs })
      : null,
    // Teardown, BFCache, offline, device sleep or a frozen page, named by the
    // one module that decides it for every transport.
    ...(pendingDrop
      ? pageLifecycle().lifecycleEvidence(dropLifecycleWindow(pendingDrop))
      : {}),
    browserTransportDetail: pendingDrop
      ? browserTransportComparison("http", pendingDrop.closedAtMs)
      : undefined,
    lastFailedRetryTransport: lastFailedRetryTransport(),
    httpAcrossClose: httpAcrossCloseEvidence(reportedAt),
    httpAfterClose: httpAfterCloseEvidence(),
    offlineMs: reportedAt - droppedAt,
    lastWakeAtMs: pageLifecycle().lastWakeAt(),
    // Compare the page clock with server receive time to align reconnect logs.
    reportedAtMs: reportedAt,
    noticeableDownMs: currentNoticeableDownMs(),
    attempts: dropReconnectCount,
    failedHandshakesDuringDrop,
    firstFailedRetry,
    retryHandshakes: [...retryHandshakes],
    ...(raceFailures.length > 0 && { raceFailures: [...raceFailures] }),
    lastFailedHandshakeRequestId,
    lastFailedHandshakeMs,
    lineOpenMs,
    lastFailedHandshakeCode,
    lastFailedHandshakeContext,
    slowestFailedHandshake,
    maxReconnectTimerOverrunMs,
    reconnectPaused,
    reconnectHeldForVisibility,
    activeChannelCount: channels.size,
    replayableChannelCount: [...channels.values()].filter(
      (channel) => channel.lastSeq !== null,
    ).length,
    pendingHandshakeRequestId: pendingHandshake?.requestId ?? null,
    pendingHandshakeMs: pendingHandshake
      ? reportedAt - pendingHandshake.startedAt
      : null,
    pendingHandshakeVisibleAtStart: pendingHandshake?.visibleAtStart ?? null,
    // Which transport the pending attempt uses and how far the WebSocket
    // fallback count got: prod uFAUD0NKlji0i3rS 12-19 (Windows Chrome,
    // HTTP reached both edges, three attempts reached neither) did not say
    // whether the third attempt was already the event stream.
    transportMode: transport,
    wsFallbackFailedHandshakes: failedWsHandshakes,
    eventStreamAvailable: eventStreamFactory !== null,
    msSinceVisibilityChangeAtReport:
      lastVisibilityChangeAt === null
        ? null
        : reportedAt - lastVisibilityChangeAt,
    retryScheduled: reconnectTimer !== null,
    lastReconnectSkip: lastReconnectSkip
      ? {
          reason: lastReconnectSkip.reason,
          msBeforeReport: reportedAt - lastReconnectSkip.at,
        }
      : null,
    ticketMode: upgradeTicketMode,
    ticketFetchInFlightMs:
      ticketFetchStartedAt === null ? null : reportedAt - ticketFetchStartedAt,
    reconnectDueInMs:
      reconnectTimer === null || reconnectTimerDueAt === null
        ? null
        : reconnectTimerDueAt - reportedAt,
    visibleAtReport: isTabVisible(),
    onlineAtReport: isOnline(),
  };
}

/**
 * Stay well below the 24-hour CSRF cookie TTL so normal idle-tab cookie
 * expiration can never be mistaken for an active mid-session cookie wipe.
 */
const MID_SESSION_COOKIE_LOSS_MAX_CONNECTED_MS = 12 * 60 * 60 * 1000;
/** When a socket of this page last opened while the session cookies were readable. */
let sessionCookieSocketOpenedAt: number | null = null;

/**
 * Browser cookie/site-data wipe mid-session: the dropped socket opened with a
 * readable CSRF cookie less than 12 hours earlier, and a fast online handshake
 * retry then failed with 1006 after cookies disappeared on the document (e.g.
 * a 401 `/ws` upgrade rejection with no cookie header; Firefox may close with
 * 1006 without firing a preceding `error` event, leaving `socketErrorPhase`
 * null).
 */
function isMidSessionCookieLossDrop(): boolean {
  if (
    pendingDrop === null ||
    readHandshakeContext().csrfCookieReadable !== false
  ) {
    return false;
  }
  // The socket that dropped was open with the cookies; a retry handshake then
  // failed without them.
  const lostAfterOpenSocket =
    pendingDrop.handshakeContext.csrfCookieReadable === true &&
    pendingDrop.connectedForMs !== null &&
    pendingDrop.connectedForMs < MID_SESSION_COOKIE_LOSS_MAX_CONNECTED_MS &&
    failedHandshakesDuringDrop > 0 &&
    lastFailedHandshakeContext !== null &&
    lastFailedHandshakeContext.csrfCookieReadable === false &&
    lastFailedHandshakeCode === WS_ABNORMAL_CLOSE_CODE &&
    !lastFailedHandshakeContext.timedOut &&
    (lastFailedHandshakeContext.socketErrorPhase === "handshake" ||
      lastFailedHandshakeContext.socketErrorPhase === null) &&
    lastFailedHandshakeContext.onlineAtClose;
  // The cookies went while no socket was open (a hidden tab's parked socket,
  // prod iT-2azRJU5o_pPou 12-19: cleared while parked, the resume upgrade
  // answered 401 "after the browser cleared its cookies"). This page held a
  // session socket before; the drop's own handshake failed without cookies.
  const lostWhileClosed =
    sessionCookieSocketOpenedAt !== null &&
    pendingDrop.closedAtMs - sessionCookieSocketOpenedAt <
      MID_SESSION_COOKIE_LOSS_MAX_CONNECTED_MS &&
    pendingDrop.handshakeContext.csrfCookieReadable === false &&
    pendingDrop.connectedForMs === null &&
    pendingDrop.code === WS_ABNORMAL_CLOSE_CODE &&
    !pendingDrop.handshakeTimedOut &&
    (pendingDrop.socketErrorPhase === "handshake" ||
      pendingDrop.socketErrorPhase === null) &&
    pendingDrop.online;
  return lostAfterOpenSocket || lostWhileClosed;
}

/**
 * Our server answered this drop's last attempt with 401, and the page holds no
 * session cookie: it has no identity to connect with (prod eF-H84X84MPhjLs4
 * 12-28: a page without any cookie, upgrades and streams refused in turn while
 * its credits read got 401 too). A WebSocket never shows the status; the event
 * stream does. The page's API calls ask for a new identity (lost-identity.ts)
 * and reconnectForIdentityChange resumes the connection with it.
 */
function isIdentityRefusedDrop(): boolean {
  return (
    pendingDrop !== null &&
    readHandshakeContext().csrfCookieReadable === false &&
    /^(?:event-stream|long-poll)-http-401$/.test(
      retryHandshakes.at(-1)?.closeReason ?? "",
    )
  );
}

/**
 * The hub answered one of this outage's handshakes as altered by a proxy on
 * the visitor's path (Upgrade headers dropped or the key mangled) and named it
 * in a readable cookie: the browser itself only reports 1006. Retrying cannot
 * help on that path; the reconnect loop keeps its slow cadence for when the
 * visitor's network changes.
 */
function handshakeRefusalForDrop(): WsHandshakeRefusal | null {
  let refusal: WsHandshakeRefusal | null = null;
  try {
    refusal = parseWsHandshakeRefusal(getRawCookieString());
  } catch {
    // A browser can prohibit document.cookie access for this frame.
    return null;
  }
  if (refusal === null) {
    return null;
  }
  const dropHandshakes = new Set(
    [
      pendingDrop?.requestId,
      pendingHandshake?.requestId,
      lastFailedHandshakeRequestId,
      ...retryHandshakes.map((retry) => retry.requestId),
    ].flatMap((id) => (id ? [id.toLowerCase()] : [])),
  );
  return dropHandshakes.has(refusal.requestId.toLowerCase()) ? refusal : null;
}

/**
 * Chromium can also end the stream body cleanly when a navigation begins (prod
 * gTHqL-oPjrcGru6r: ended 2 ms before pagehide, and a read in flight since
 * before the end lost 2 ms after it). The hub always writes a close event
 * first, so an end without one is not the hub's, and a request that was
 * already running and died with the stream shows that the page's whole
 * traffic was cancelled. The caller checks that the page then unloaded.
 */
function streamEndedWithPageRequests(drop: DropInfo): boolean {
  if (drop.reason !== "event-stream-ended") {
    return false;
  }
  const across = browserHttpAcross(drop.closedAtMs);
  return across !== null && across.settledAfterMs !== null && !across.responded;
}

/**
 * The browser rejected the event stream itself, opening or already open, or
 * a request of its long-poll form (prod eF-H84X84MPhjLs4 12-27: cut 9 ms
 * before pagehide, 98 ms after it was sent), or the POST that carries our
 * frames in either form (prod kXONhPNt51L5C9e4: 3 ms before pagehide).
 */
const BROWSER_CUT_STREAM =
  /^(?:event-stream-(?:network|read-failed):(?:TypeError|AbortError)|long-poll-network:(?:before-headers|response-body)|(?:event-stream|long-poll)-post-network)$/;

/**
 * The browser itself cancelled an upgrade that was still connecting, as Firefox
 * does when a navigation starts (prod iT-2azRJU5o_pPou): a clean close without
 * an error of a socket that never opened. Every failure on the way (reset,
 * refusal, bad answer, TLS) fires an error and is unclean there (measured in
 * Firefox 2027-01-02). The caller checks that the page then unloaded.
 */
function cancelledWhileConnecting(drop: DropInfo): boolean {
  return (
    drop.transport === "websocket" &&
    drop.connectedForMs === null &&
    drop.wasClean &&
    drop.socketErrorPhase === null &&
    drop.code === WS_ABNORMAL_CLOSE_CODE
  );
}

/**
 * An open socket ended and the page left before our first retry was due. Safari
 * closes the socket that way when a navigation starts (prod L8Y-HbrfLLMjhvfl
 * 01-01: 276 ms before pagehide, our hub saw the same close at that moment).
 * Nothing was tried, so nothing shows a connection that could not come back.
 * The caller checks that the page then unloaded. An event stream that ends has
 * its own signs of a navigation (streamEndedWithPageRequests).
 */
function endedBeforeFirstRetry(drop: DropInfo): boolean {
  return (
    drop.transport === "websocket" &&
    drop.connectedForMs !== null &&
    drop.code === WS_ABNORMAL_CLOSE_CODE &&
    !drop.hiddenAtClose &&
    dropReconnectCount === 0 &&
    pendingHandshake === null &&
    reconnectTimerDueAt !== null
  );
}

/**
 * Every retry since the drop was cut by the browser as well. WebKit refuses
 * all requests of a page from the moment a navigation starts until the next
 * document answers (prod L8Y-HbrfLLMjhvfl: one retry, 1 ms, never sent).
 */
function retriesCutByBrowser(): boolean {
  return (
    retryHandshakes.length === failedHandshakesDuringDrop &&
    retryHandshakes.every(
      (retry) =>
        !retry.timedOut &&
        retry.onlineAtClose &&
        BROWSER_CUT_STREAM.test(retry.closeReason),
    )
  );
}

/** The browser refused to send anything more: it cancelled the page's loads. */
function browserRefusesPage(drop: DropInfo): boolean {
  return (
    retryHandshakes.length > 0 &&
    BROWSER_CUT_STREAM.test(drop.reason ?? "") &&
    retriesCutByBrowser() &&
    retryHandshakes.every(
      (retry) => retry.durationMs < REFUSED_IN_BROWSER_MS,
    ) &&
    !browserHttpPathSince(drop.closedAtMs).edgeAnswered
  );
}

/** Lost while the tab was hidden, named on the return, and our edge answers. */
function foundDeadOnReturn(drop: DropInfo): boolean {
  return (
    !drop.hiddenAtClose &&
    drop.connectedForMs !== null &&
    drop.msSinceVisibilityChange !== null &&
    drop.msSinceVisibilityChange < FOUND_DEAD_ON_RETURN_MS &&
    browserHttpPathSince(drop.closedAtMs).edgeAnswered
  );
}

/**
 * The first handshake after the device or page woke up failed, and so did HTTP
 * (prod eF-H84X84MPhjLs4 12-30: back after 14 minutes frozen, handshake failed
 * 267 ms after the resume, HTTP 0.3 s later, tab hidden again after 222 ms).
 */
function neverConnectedAfterWake(drop: DropInfo): boolean {
  const httpPath = browserHttpPathSince(drop.closedAtMs);
  return (
    drop.connectedForMs === null &&
    !drop.handshakeTimedOut &&
    drop.msSinceDeviceResume !== null &&
    drop.msSinceDeviceResume < FIRST_WAKE_HANDSHAKE_MS &&
    failedHandshakesDuringDrop === 0 &&
    httpPath.lastFailure !== null &&
    !httpPath.edgeAnswered
  );
}

/** Firefox says goodbye on an open socket when the page starts to leave. */
function closedAsGoingAway(drop: DropInfo): boolean {
  return drop.connectedForMs !== null && drop.wasClean && drop.code === 1001;
}

/** A navigation ends a stream before the next document answers. */
function dropLifecycleWindow(drop: DropInfo): LifecycleWindow {
  return {
    startedAt: drop.closedAtMs,
    failedAt: drop.closedAtMs,
    cancelledByBrowser:
      browserRefusesPage(drop) || cancelledWhileConnecting(drop),
    ...(BROWSER_CUT_STREAM.test(drop.reason ?? "") && {
      navigationInterruptibleSince:
        drop.closedAtMs - (drop.connectedForMs ?? 0) - drop.handshakeMs,
    }),
  };
}

function reportDrop(
  logger: EndpointLogger,
  dropReportTrigger: "deadline" | "pagehide" | "cookie-loss",
  lateOpen?: { requestId: string; handshakeMs: number },
): void {
  if (disconnectedAt === null || dropReported) {
    return;
  }
  dropReported = true;
  stopDropCheck();

  const reportedAt = Date.now();
  const evidence = {
    ...dropEvidence(reportedAt, disconnectedAt),
    recovered: false,
    dropReportTrigger,
    deadlineClock:
      dropReportTrigger === "deadline"
        ? usesVisibleDropClock()
          ? "visible-online"
          : "wall"
        : null,
    deadlineObservedBy:
      dropReportTrigger !== "deadline"
        ? null
        : lateOpen
          ? "late-transport-open"
          : "deadline-check",
    ...(lateOpen && {
      reconnectRequestId: lateOpen.requestId,
      reconnectHandshakeMs: lateOpen.handshakeMs,
    }),
  };
  // Somebody ended it on purpose: a restarting server, or with 1001 our edge
  // or a Firefox page that starts to leave (prod MCWjWm6o03IdaTI5: seven of
  // seven, 0.2 to 2.5 s before pagehide, not always with a navigation event).
  const isAnnouncedCloseBeforeFailure =
    pendingDrop !== null &&
    (pendingDrop.plannedRestart ||
      pendingDrop.code === WS_SERVICE_RESTART_CODE ||
      closedAsGoingAway(pendingDrop)) &&
    failedHandshakesDuringDrop === 0;
  if (dropReportTrigger === "cookie-loss" || isMidSessionCookieLossDrop()) {
    logger.info(OperationalOutcome.WS_SESSION_COOKIES_CLEARED, evidence);
    return;
  }
  const refusal = handshakeRefusalForDrop();
  if (refusal !== null) {
    // Prod 2026-12-11 08:31-09:44: every handshake of two guest tabs reached
    // both edges as a plain GET without Upgrade (the hub counts each one as
    // WS_UPGRADE_HEADERS_STRIPPED) while other visitors upgraded normally.
    logger.info(OperationalOutcome.WS_HANDSHAKE_ALTERED_BY_NETWORK, {
      ...evidence,
      handshakeRefusal: refusal.reason,
      refusedRequestId: refusal.requestId,
    });
    return;
  }
  if (
    dropReportTrigger === "pagehide" &&
    pendingDrop !== null &&
    (isPutAsideHidden() ||
      (((pendingDrop.hiddenAtClose &&
        (pendingDrop.backgroundNetworkBlocked ||
          pendingDrop.hiddenTimersStarved ||
          reconnectHeldForVisibility)) ||
        isHiddenRetryAwaitingWake(pendingDrop) ||
        neverConnectedAfterWake(pendingDrop)) &&
        currentNoticeableDownMs() < UNSEEN_OUTAGE_MAX_VISIBLE_MS))
  ) {
    // The socket closed in the background, the browser (or our own policy:
    // reconnect held until the tab is visible) held every retry, and the page
    // left before anyone saw the outage (prod `VU0sKgSl7Ak0Lh7s`: two 26 ms
    // local handshake aborts while hidden, 39 ms visible, page left hidden
    // 42 s later; 12-08 03:57: one hidden stream retry timed out, reconnect
    // held for visibility, page left hidden 19 min later with 0 ms visible
    // downtime). The next page load opens a fresh socket.
    logger.info(OperationalOutcome.WS_BACKGROUND_OUTAGE_LEFT_UNSEEN, evidence);
    return;
  }
  const wakeHandshake = pendingHandshake;
  if (
    dropReportTrigger === "pagehide" &&
    pendingDrop !== null &&
    ((pendingDrop.hiddenAtClose && reconnectHeldForVisibility) ||
      foundDeadOnReturn(pendingDrop)) &&
    failedHandshakesDuringDrop === 0 &&
    wakeHandshake !== null &&
    wakeHandshake.visibleAtStart &&
    !wakeHandshake.timedOut &&
    reportedAt - wakeHandshake.startedAt < FIRST_WAKE_HANDSHAKE_MS &&
    currentNoticeableDownMs() < FIRST_WAKE_HANDSHAKE_MS
  ) {
    // Same held background outage, but the user came back and left again
    // while the first wake upgrade was still inside its budget: no attempt
    // failed, so nothing shows the connection could not recover (prod
    // `VU0sKgSl7Ak0Lh7s` 12-18 17:07: closed hidden, retry held, wake upgrade
    // pending 706 ms, page left after 1.1 s visible). Safari names a socket it
    // lost in the background only on the return (gTHqL-oPjrcGru6r 12-30: 52 ms
    // after it, new upgrade accepted by our server, page hidden 1 s later). A
    // wake upgrade that times out, or a user who stays, still reaches the error.
    logger.info(OperationalOutcome.WS_BACKGROUND_OUTAGE_LEFT_UNSEEN, {
      ...evidence,
      leftDuringWakeHandshakeMs: reportedAt - wakeHandshake.startedAt,
    });
    return;
  }
  if (
    dropReportTrigger === "pagehide" &&
    pendingDrop?.code === WS_LOGIN_ENDED_CODE &&
    pendingDrop.wasClean &&
    failedHandshakesDuringDrop === 0
  ) {
    // The person deleted the account or signed out: our server closed the
    // socket on purpose and the page went on to the next one (prod
    // wRemtjZ4yil4NG22: DELETE user/private/me answered 200, closed 1.4 s
    // later, page left after 627 ms). A reconnect that failed stays an error.
    logger.info(OperationalOutcome.WS_LOGIN_ENDED, evidence);
    return;
  }
  if (
    dropReportTrigger === "pagehide" &&
    pendingDrop !== null &&
    isAnnouncedCloseBeforeFailure &&
    reportedAt - pendingDrop.closedAtMs < FIRST_RESTART_HANDSHAKE_MS
  ) {
    logger.info(OperationalOutcome.WS_CLOSED_ON_UNLOAD, evidence);
    return;
  }
  if (
    dropReportTrigger === "pagehide" &&
    pendingDrop !== null &&
    pendingDrop.online &&
    !pendingDrop.sawOfflineDuringDrop &&
    retriesCutByBrowser() &&
    (BROWSER_CUT_STREAM.test(pendingDrop.reason ?? "") ||
      streamEndedWithPageRequests(pendingDrop) ||
      cancelledWhileConnecting(pendingDrop) ||
      endedBeforeFirstRetry(pendingDrop)) &&
    pageLifecycle().lifecycleCause(dropLifecycleWindow(pendingDrop))?.reason ===
      "teardown"
  ) {
    // The browser tore down an open realtime connection right before
    // dispatching pagehide: Chromium/WebKit reject the streaming GET body with
    // TypeError/AbortError 1-20 ms before pagehide (prod VU0sKgSl7Ak0Lh7s,
    // L8Y-HbrfLLMjhvfl on r1226b 0eaca68d41). Firefox aborts the stream when
    // the navigation starts, so our first reconnect can already be pending.
    // A stream still opening can also be aborted by the browser at unload.
    logger.info(OperationalOutcome.WS_CLOSED_ON_UNLOAD, evidence);
    return;
  }
  if (
    dropReportTrigger === "pagehide" &&
    pendingDrop !== null &&
    (pendingDrop.sawOfflineDuringDrop || !pendingDrop.online) &&
    dropDeadlineElapsedMs(disconnectedAt, reportedAt) < DROP_REPORT_AFTER_MS
  ) {
    const httpPath = browserHttpPathSince(pendingDrop.closedAtMs);
    const firstEdgeAnswerBeforeLeaveMs =
      httpPath.firstEdgeAnswerAfterMs === null
        ? null
        : reportedAt -
          (pendingDrop.closedAtMs + httpPath.firstEdgeAnswerAfterMs);
    // A retry refused while the browser said offline proves the same as a
    // failed HTTP request (prod L8Y-HbrfLLMjhvfl 12-30: a laptop fell asleep,
    // woke up without wifi, and the page left).
    const failedOffline = retryHandshakes.some((retry) => !retry.onlineAtClose);
    if (
      (httpPath.lastFailure !== null || failedOffline) &&
      (firstEdgeAnswerBeforeLeaveMs === null ||
        firstEdgeAnswerBeforeLeaveMs < FIRST_WAKE_HANDSHAKE_MS)
    ) {
      // The browser reported itself offline during this outage, an HTTP
      // request failed outright since the close, and the page left with the
      // outage clock (visible + online time only) still inside its budget,
      // before our edge had answered this page for even one wake upgrade's
      // budget (prod `iT-2azRJU5o_pPou` 12-19 03:24: Android offline for
      // 65.7 s of a 68.7 s outage, back on cellular instead of wifi, two
      // upgrades failed locally in 65 and 766 ms with no edge receipt, an
      // HTTP request failed, and the first edge answer came 452 ms before
      // the page left). An edge that answered earlier keeps it the error.
      logger.info(OperationalOutcome.WS_OUTAGE_VISITOR_NETWORK_DOWN, {
        ...evidence,
        httpFailureSinceClose: httpPath.lastFailure,
        firstEdgeAnswerBeforeLeaveMs,
      });
      return;
    }
  }
  if (dropReportTrigger === "deadline" && pendingDrop !== null) {
    const httpPath = browserHttpPathSince(pendingDrop.closedAtMs);
    if (
      (pendingDrop.sawOfflineDuringDrop || !isOnline()) &&
      !httpPath.edgeAnswered &&
      httpPath.lastFailure !== null
    ) {
      // The browser reported itself offline during this outage, and since the
      // close no HTTP request reached our edge while one failed outright: the
      // visitor's own network was down, for HTTP as much as for the socket
      // (prod `8YJqDpD3i5wDO2Mv` 12-18 05:01: Android went offline at the
      // close, two upgrades failed locally in 24-64 ms, the third hung 15 s,
      // and an HTTP request failed 1 s before the deadline with no edge
      // answer since the close). Any edge answer keeps it the error
      // (`1-C1bOyhFP3vY6Wb`: an HTTP request reached the edge 3.3 s in).
      logger.info(OperationalOutcome.WS_OUTAGE_VISITOR_NETWORK_DOWN, {
        ...evidence,
        httpFailureSinceClose: httpPath.lastFailure,
      });
      return;
    }
  }
  logger.error(
    dropReportTrigger === "deadline"
      ? "[WS Client] Connection did not recover by the outage deadline"
      : "[WS Client] Connection was still down when the page left",
    evidence,
  );
}

interface SubscriptionRecovery {
  logger: EndpointLogger;
  /** When the first tracked subscription was sent. */
  startedAt: number;
  evidence: Record<string, LoggerMetadata>;
  pending: Map<
    string,
    { retryAt: number; deadline: number; identityGrace: boolean }
  >;
  incomplete: boolean;
  /** When the tracked subscribes were last sent. */
  sentAt: number;
  /** Last heartbeat after the one the hub greets every connection with. */
  heartbeatAt: number | null;
  retrySent: boolean;
  /** Reported at its deadline; only the decision to replace is still open. */
  reported: boolean;
  retryTimer: ReturnType<typeof setTimeout> | null;
  timer: ReturnType<typeof setTimeout> | null;
  /** Visible time already spent waiting for the acks. */
  visibleWaitMs: number;
  /** Start of the current visible stretch (null while hidden). */
  visibleSince: number | null;
  /** Hidden time inside the window: a suspended page cannot get acks. */
  hiddenWaitMs: number;
  hiddenSince: number | null;
  lastWakeDetection: DeviceSleep["detectedBy"] | null;
}

let subscriptionRecovery: SubscriptionRecovery | null = null;
let subscriptionRecoveryContext: {
  socket: RealtimeSocket;
  logger: EndpointLogger;
  evidence: SubscriptionRecovery["evidence"];
} | null = null;
let hasOpenedSocket = false;
/** Why we gave up the last socket ourselves: no drop describes its successor. */
let reopenedBy:
  | "identity-changed"
  | "pagehide"
  | "background-park"
  | "transport-switch"
  | null = null;

function clearSubscriptionRecovery(): void {
  if (subscriptionRecovery) {
    if (subscriptionRecovery.retryTimer !== null) {
      clearTimeout(subscriptionRecovery.retryTimer);
    }
    if (subscriptionRecovery.timer !== null) {
      clearTimeout(subscriptionRecovery.timer);
    }
    subscriptionRecovery = null;
  }
}

/** Resend the subscribes of the window that are still unacknowledged. */
function resendPendingSubscriptions(
  recovery: SubscriptionRecovery,
  visibleWait: number,
): void {
  if (
    sharedWs?.readyState !== WS_OPEN ||
    pageUnloading ||
    !isTabVisible() ||
    !isOnline()
  ) {
    return;
  }
  let resent = false;
  for (const [channel, pending] of recovery.pending) {
    const state = channels.get(channel);
    if (pending.retryAt <= visibleWait && state && !state.acked) {
      if (!resent) {
        // A resend must not queue behind a hanging event-stream POST.
        sharedWs.renewPendingSend?.();
        resent = true;
      }
      pending.retryAt = Infinity;
      sendSubscribe(
        channel,
        state,
        pending.identityGrace ? "identity-grace" : undefined,
      );
    }
  }
  if (resent) {
    recovery.retrySent = true;
    recovery.sentAt = Date.now();
    if (usesEventStream() && cancelWsProbe === null) {
      // The frame POST and polls can share a dead HTTP/2 connection.
      probeWebSocketNow(recovery.logger);
    }
  }
}

function subscriptionVisibleWait(recovery: SubscriptionRecovery): number {
  return (
    recovery.visibleWaitMs +
    (recovery.visibleSince === null ? 0 : Date.now() - recovery.visibleSince)
  );
}

function armSubscriptionRetry(recovery: SubscriptionRecovery): void {
  if (recovery.retryTimer !== null) {
    clearTimeout(recovery.retryTimer);
    recovery.retryTimer = null;
  }
  if (recovery.visibleSince === null) {
    return;
  }
  const retryAt = Math.min(
    ...Array.from(recovery.pending.values(), (pending) => pending.retryAt),
  );
  if (retryAt === Infinity) {
    return;
  }
  recovery.retryTimer = setTimeout(
    () => {
      recovery.retryTimer = null;
      pageLifecycle().checkDeviceSleep();
      const visibleWait = subscriptionVisibleWait(recovery);
      resendPendingSubscriptions(recovery, visibleWait);
      if (
        sharedWs?.readyState === WS_OPEN &&
        isOnline() &&
        isTabVisible() &&
        !pageUnloading
      ) {
        armSubscriptionRetry(recovery);
      }
    },
    Math.max(0, retryAt - subscriptionVisibleWait(recovery)),
  );
}

function armSubscriptionDeadline(recovery: SubscriptionRecovery): void {
  if (recovery.reported) {
    return;
  }
  if (recovery.timer !== null) {
    clearTimeout(recovery.timer);
  }
  const deadline = Math.min(
    ...Array.from(recovery.pending.values(), (pending) => pending.deadline),
  );
  recovery.timer = setTimeout(
    () => {
      if (subscriptionRecovery !== recovery) {
        return;
      }
      recovery.timer = null;
      pageLifecycle().checkDeviceSleep();
      if (subscriptionVisibleWait(recovery) < deadline) {
        armSubscriptionDeadline(recovery);
        return;
      }
      reportUnrestoredSubscriptions(recovery);
    },
    Math.max(0, deadline - subscriptionVisibleWait(recovery)),
  );
}

function reportUnrestoredSubscriptions(recovery: SubscriptionRecovery): void {
  const now = Date.now();
  const wokeAt = pageLifecycle().lastWakeAt();
  const http = browserHttpPathSince(recovery.startedAt);
  const streamSend = sharedWs?.sendEvidence?.();
  const stalledFramePosts =
    streamSend !== undefined &&
    streamSend.pendingPostMs !== null &&
    streamSend.answeredPosts === 0 &&
    streamSend.repeatedPosts > 0 &&
    http.edgeAnswered &&
    http.lastFailure === null;
  recovery.logger.error(
    "[WS Client] Reconnected socket did not restore subscriptions",
    {
      ...recovery.evidence,
      unacknowledgedChannels: recovery.pending.size,
      subscriptionRetrySent: recovery.retrySent,
      visibleAtDeadline: isTabVisible(),
      onlineAtDeadline: isOnline(),
      subscriptionVisibleWaitMs: subscriptionVisibleWait(recovery),
      subscriptionHiddenWaitMs: recovery.hiddenWaitMs,
      subscriptionLastWakeDetection: recovery.lastWakeDetection,
      streamSend: streamSend ?? null,
      // The drop evidence above describes the old socket; these the new one.
      newSocketLastFrameAgeMs: lastFrameAt === null ? null : now - lastFrameAt,
      newSocketHeartbeatAgeMs:
        lastHeartbeatAt === null ? null : now - lastHeartbeatAt,
      deviceWokeAfterReopenMs:
        wokeAt !== null && wokeAt > recovery.startedAt
          ? wokeAt - recovery.startedAt
          : null,
      edgeAnsweredHttpAfterReopenMs: http.firstEdgeAnswerAfterMs,
      lastEdgeAnswerAfterReopenMs: http.lastEdgeAnswerAfterMs,
      httpFailedAfterReopenMs: http.lastFailure?.afterMs ?? null,
      httpFailedAfterReopenRequestId: http.lastFailure?.requestId ?? null,
    },
  );
  recovery.reported = true;
  // A stream sends its subscribes in requests of their own: none was answered.
  const streamNeverAsked =
    streamSend?.answeredPosts === 0 &&
    (lastFrameAt !== null || lastHeartbeatAt !== null);
  if (
    stalledFramePosts ||
    streamNeverAsked ||
    subscriptionsPassedOver(recovery)
  ) {
    replaceUnrestoredSocket(recovery);
    return;
  }
  void replaceIfSubscribesNeverArrived(recovery);
}

/**
 * A connection delivers in order. A heartbeat after our subscribes that comes
 * without their acknowledgement means that the hub passed them over.
 */
function subscriptionsPassedOver(recovery: SubscriptionRecovery): boolean {
  return (
    recovery.heartbeatAt !== null && recovery.heartbeatAt >= recovery.sentAt
  );
}

/** A channel that joined after the report gets its own time to be answered. */
function hasOverdueSubscription(recovery: SubscriptionRecovery): boolean {
  const waited = subscriptionVisibleWait(recovery);
  return [...recovery.pending.values()].some(
    ({ deadline }) => deadline <= waited,
  );
}

/**
 * Nothing came since the subscribes. A large replay on a slow line looks the
 * same as a dead socket, and replacing its socket starts that replay over, so
 * it would never arrive. A socket the hub never heard is dead. For any other
 * the next heartbeat decides, or its absence.
 */
async function replaceIfSubscribesNeverArrived(
  recovery: SubscriptionRecovery,
): Promise<void> {
  const { answered, heardMsAgo } = await askHub(
    LINE_CHECK_TIMEOUT_MS,
    sharedWsRequestId,
  );
  const neverArrived =
    heardMsAgo !== null && heardMsAgo > Date.now() - recovery.startedAt;
  // HTTP works, and this connection did not even bring the hub's greeting. The
  // next one over the same way would be as mute (prod 2027-01-01: one tab
  // reported the same dead connection every 70 s for 19 minutes).
  const mute =
    answered &&
    (neverArrived || heardMsAgo === null) &&
    transportMode === "websocket" &&
    eventStreamFactory !== null &&
    lastHeartbeatAt === null &&
    lastFrameAt === null;
  if (!neverArrived && !mute) {
    return;
  }
  if (replaceUnrestoredSocket(recovery, WS_NOT_ARRIVED_REASON) && mute) {
    switchToEventStream(recovery.logger, "websocket-mute", {
      requestId: sharedWsRequestId,
      firstDropRequestId: null,
      lastCloseCode: null,
      timedOut: false,
      socketErrorPhase: null,
      handshakeMs: null,
      ticketMode: upgradeTicketMode,
    });
  }
}

/** True when the connection was given up. */
function replaceUnrestoredSocket(
  recovery: SubscriptionRecovery,
  reason: GivenUpReason = WS_UNRESTORED_REASON,
): boolean {
  if (
    subscriptionRecovery !== recovery ||
    sharedWs?.readyState !== WS_OPEN ||
    !isTabVisible() ||
    !isOnline() ||
    pageUnloading
  ) {
    return false;
  }
  clearSubscriptionRecovery();
  // A dead line answers no close either: do not wait for its close event.
  checkSocketHeartbeat?.(Date.now(), reason);
  return true;
}

/**
 * The ack window runs on the visible clock. iOS suspends a hidden page: a
 * socket that opened just before the tab went to the background (prod
 * `7Jh4KtnmfW7AUXe1`: CriOS, reconnect opened hidden, deadline fired on the
 * return) cannot receive its acks while frozen. Hidden time pauses the window;
 * the return resends the unacknowledged subscribes and the remaining visible
 * budget decides. A socket that died meanwhile goes through the drop path.
 */
function updateSubscriptionRecoveryVisibility(): void {
  const recovery = subscriptionRecovery;
  if (!recovery) {
    return;
  }
  const now = Date.now();
  if (!isTabVisible()) {
    if (recovery.visibleSince !== null) {
      recovery.visibleWaitMs += now - recovery.visibleSince;
      recovery.visibleSince = null;
    }
    recovery.hiddenSince ??= now;
    armSubscriptionRetry(recovery);
    if (recovery.timer !== null) {
      clearTimeout(recovery.timer);
      recovery.timer = null;
    }
    return;
  }
  if (recovery.visibleSince !== null) {
    return;
  }
  if (recovery.hiddenSince !== null) {
    recovery.hiddenWaitMs += now - recovery.hiddenSince;
    recovery.hiddenSince = null;
  }
  recovery.visibleSince = now;
  resendPendingSubscriptions(recovery, Infinity);
  armSubscriptionRetry(recovery);
  armSubscriptionDeadline(recovery);
}

function trackReconnectedSubscription(
  channel: string,
  identityGrace: boolean,
): void {
  const context = subscriptionRecoveryContext;
  if (
    !context ||
    context.socket !== sharedWs ||
    sharedWs.readyState !== WS_OPEN
  ) {
    return;
  }
  const now = Date.now();
  const visible = isTabVisible();
  const recovery = (subscriptionRecovery ??= {
    logger: context.logger,
    startedAt: now,
    evidence: context.evidence,
    pending: new Map(),
    incomplete: false,
    sentAt: now,
    heartbeatAt: null,
    retrySent: false,
    reported: false,
    retryTimer: null,
    timer: null,
    visibleWaitMs: 0,
    visibleSince: visible ? now : null,
    hiddenWaitMs: 0,
    hiddenSince: visible ? null : now,
    lastWakeDetection: null,
  });
  if (recovery.pending.has(channel)) {
    return;
  }
  const elapsed = subscriptionVisibleWait(recovery);
  recovery.pending.set(channel, {
    retryAt: elapsed + SUBSCRIPTION_RECOVERY_RETRY_MS,
    deadline: elapsed + DROP_REPORT_AFTER_MS,
    identityGrace,
  });
  if (recovery.retryTimer === null) {
    armSubscriptionRetry(recovery);
  }
  if (visible && recovery.timer === null) {
    armSubscriptionDeadline(recovery);
  }
}

/** One page on a bad line can count dozens of times: the report tells it apart. */
let interruptedBefore = false;

function isPhoneBrowser(): boolean {
  return /Mobi|Android|iPhone|iPad|React Native/.test(getUserAgent());
}

function settleReconnectedSubscription(
  channel: string,
  complete: boolean,
): void {
  const recovery = subscriptionRecovery;
  if (!recovery?.pending.delete(channel)) {
    return;
  }
  recovery.incomplete ||= !complete;
  if (recovery.pending.size > 0) {
    if (recovery.visibleSince !== null) {
      armSubscriptionDeadline(recovery);
    }
    return;
  }
  if (!recovery.incomplete) {
    const interrupted = "reconnectHandshakeMs" in recovery.evidence;
    recovery.logger.info(OperationalOutcome.WS_REPLAY_RESTORED, {
      ...recovery.evidence,
      ...(interrupted && {
        device: isPhoneBrowser() ? "phone" : "desktop",
        firstInterruption: !interruptedBefore,
      }),
      recoveryStage: "subscriptions-replayed",
      ...(recovery.retrySent && { subscriptionRetrySent: true }),
    });
    interruptedBefore ||= interrupted;
  }
  clearSubscriptionRecovery();
}

function startDropCheck(logger: EndpointLogger): void {
  dropCheckTimer = setInterval(() => {
    if (disconnectedAt === null || dropReported) {
      stopDropCheck();
      return;
    }
    pageLifecycle().checkDeviceSleep();
    if (pendingHandshake !== null) {
      noteHiddenStreamAttempt(
        pendingHandshake.visibleAtStart,
        Date.now() - pendingHandshake.startedAt,
      );
    }
    if (
      dropDeadlineElapsedMs(disconnectedAt, Date.now()) >= DROP_REPORT_AFTER_MS
    ) {
      if (
        holdHiddenOutageForWake(logger, disconnectedAt) ||
        holdPostWakeOutage(logger, disconnectedAt) ||
        holdDeadlineForHttpAcrossClose(Date.now())
      ) {
        return;
      }
      reportDrop(logger, "deadline");
    }
  }, DROP_CHECK_INTERVAL_MS);
}

let httpAcrossCloseHold: { closedAtMs: number; since: number } | null = null;

/**
 * An HTTP request that started before the close is still in flight and no
 * request got an answer from our edge since: its end tells whether the
 * visitor's network was down for HTTP as well (it fails with no answer) or
 * only the socket was (it gets one). Wait for it, at most
 * HTTP_ACROSS_CLOSE_HOLD_MAX_MS, so the row carries that outcome
 * (`httpAcrossClose`). Prod uFAUD0NKlji0i3rS 12-19 14:35: a 2g phone's
 * upgrades timed out with no edge receipt, and the vote POST in flight since
 * before the close failed with no answer 0.5 s after the deadline row.
 * The row stays the error; the client-log intake decides with server
 * evidence whether our edge served others meanwhile.
 */
function holdDeadlineForHttpAcrossClose(now: number): boolean {
  const drop = pendingDrop;
  if (drop === null) {
    return false;
  }
  const across = browserHttpAcross(drop.closedAtMs);
  if (
    across === null ||
    across.settledAfterMs !== null ||
    browserHttpPathSince(drop.closedAtMs).edgeAnswered
  ) {
    return false;
  }
  if (httpAcrossCloseHold?.closedAtMs !== drop.closedAtMs) {
    httpAcrossCloseHold = { closedAtMs: drop.closedAtMs, since: now };
  }
  return now - httpAcrossCloseHold.since < HTTP_ACROSS_CLOSE_HOLD_MAX_MS;
}

function httpAcrossCloseEvidence(
  reportedAt: number,
): Record<string, LoggerMetadata> | null {
  const drop = pendingDrop;
  const across = drop ? browserHttpAcross(drop.closedAtMs) : null;
  if (drop === null || across === null) {
    return null;
  }
  return {
    requestId: across.requestId,
    startedBeforeCloseMs: across.startedBeforeMs,
    settledAfterCloseMs: across.settledAfterMs,
    responded: across.responded,
    edgeAnsweredSinceClose: browserHttpPathSince(drop.closedAtMs).edgeAnswered,
    heldForMs:
      httpAcrossCloseHold?.closedAtMs === drop.closedAtMs
        ? reportedAt - httpAcrossCloseHold.since
        : 0,
  };
}

/**
 * HTTP requests started after the close: the latest one that got no answer
 * at all and whether any request got an answer from our edge since. A
 * request that failed with no answer while nothing reached our edge says
 * HTTP was down too, like one in flight across the close (prod
 * uFAUD0NKlji0i3rS 12-19 17:54: a weak phone resumed from freeze, nothing
 * was in flight at the close, its HTTP event-stream fallback failed with no
 * answer). The client-log intake still needs the server's edge counts.
 */
function httpAfterCloseEvidence(): Record<string, LoggerMetadata> | null {
  const drop = pendingDrop;
  if (drop === null) {
    return null;
  }
  const path = browserHttpPathSince(drop.closedAtMs);
  return {
    lastFailureRequestId: path.lastFailure?.requestId ?? null,
    lastFailureAfterCloseMs: path.lastFailure?.afterMs ?? null,
    edgeAnsweredSinceClose: path.edgeAnswered,
    edgeAnsweredAfterCloseMs: path.firstEdgeAnswerIsKnown
      ? path.firstEdgeAnswerAfterMs
      : null,
    edgeAnsweredNode: path.firstEdgeAnswerNode,
  };
}

/**
 * The wall deadline passed while the tab is still hidden, every retry ran
 * hidden, and nobody saw the outage. A background tab's network can fail every
 * handshake (prod `Qp5Z6PyRCFhabXTj`: five hidden 1006 upgrades about a second
 * each, `noticeableDownMs: 0`, 53 rows) without saying anything about the
 * server. Count it, switch the drop to the visible-online clock and let the
 * wake reconnect with the full budget: an outage that persists while the tab is
 * visible is still reported as the error it is.
 */
function holdHiddenOutageForWake(
  logger: EndpointLogger,
  droppedAt: number,
): boolean {
  const drop = pendingDrop;
  if (
    drop === null ||
    !drop.hiddenAtClose ||
    drop.foregroundWakeRecoveryGranted ||
    isTabVisible() ||
    currentNoticeableDownMs() >= UNSEEN_OUTAGE_MAX_VISIBLE_MS ||
    !hasOnlyHiddenFailedRetries()
  ) {
    return false;
  }
  drop.foregroundWakeRecoveryGranted = true;
  logger.info(
    OperationalOutcome.WS_BACKGROUND_OUTAGE_HELD,
    dropEvidence(Date.now(), droppedAt),
  );
  return true;
}

/**
 * An outage the page lifecycle attributes to a device wake (or a frozen
 * page's resume) waits until the device stayed awake WAKE_SETTLE_MS past the
 * deadline. A Mac in a
 * brief (dark) wake runs the page as visible with no network, then sleeps
 * again (prod `76VcMk1v9iafeBT3` 12-18: resumed 10 s before the silent
 * socket closed, three upgrades without a server receipt, and the error
 * report itself reached us 18 minutes later). If the device sleeps again
 * during the wait, nobody saw the outage: count it and give the next real
 * wake the full visible-online budget. An outage that persists while the
 * device stays awake is reported as the error it is.
 */
function holdPostWakeOutage(
  logger: EndpointLogger,
  droppedAt: number,
): boolean {
  const drop = pendingDrop;
  if (drop === null || drop.postWakeOutageHeld) {
    return false;
  }
  const now = Date.now();
  const lastWakeAt = pageLifecycle().lastWakeAt();
  if (drop.postWakeConfirmStartedAt === null) {
    if (
      drop.lifecycleReason !== "device-sleep" &&
      drop.lifecycleReason !== "frozen" &&
      drop.deviceSuspendedDuringDropMs === 0
    ) {
      return false;
    }
    drop.postWakeConfirmStartedAt = now;
    return true;
  }
  if (lastWakeAt !== null && lastWakeAt > drop.postWakeConfirmStartedAt) {
    drop.postWakeOutageHeld = true;
    drop.foregroundWakeRecoveryGranted = true;
    logger.info(
      OperationalOutcome.WS_POST_WAKE_OUTAGE_HELD,
      dropEvidence(now, droppedAt),
    );
    noticeableDownMs = 0;
    noticeableSince = isTabVisible() && isOnline() ? now : null;
    return true;
  }
  return now - drop.postWakeConfirmStartedAt < WAKE_SETTLE_MS;
}

/** The post-wake hold is running and its confirm window has not ended. */
function isInPostWakeConfirm(drop: DropInfo, now: number): boolean {
  return (
    !drop.postWakeOutageHeld &&
    drop.postWakeConfirmStartedAt !== null &&
    now - drop.postWakeConfirmStartedAt < WAKE_SETTLE_MS
  );
}

const leavingListeners = new Set<() => void>();

/** Runs on `pagehide` while frames can still go out (see leaveChannel). */
export function onPageLeaving(listener: () => void): () => void {
  leavingListeners.add(listener);
  return (): void => {
    leavingListeners.delete(listener);
  };
}

/**
 * Tell the server this page is closing on an answer. A socket frame, because
 * it goes out at once: an HTTP call starts too late in a closing page.
 */
export function leaveChannel(channel: string, messageId?: string): void {
  sendToServer({ type: "leave", channel, messageId });
}

function sendToServer(msg: WsClientMessage): void {
  const ws = sharedWs;
  if (ws !== null && ws.readyState === WS_OPEN) {
    ws.send(JSON.stringify(msg));
  }
}

/**
 * Every owner of the channel's data can read it over HTTP, so a long replay
 * is better answered with `complete: false` and one read. Channels backed
 * only by local data (incognito threads) always get the full replay.
 */
function prefersReadOverLongReplay(
  channel: string,
  state: ChannelState,
): boolean {
  if (state.lastSeq === null) {
    return false;
  }
  const handlers = resyncHandlers.get(channel);
  if (handlers?.size) {
    return [...handlers.values()].every((canReadServerSnapshot) =>
      canReadServerSnapshot(),
    );
  }
  return state.canReadServerSnapshot?.() === true;
}

function sendSubscribe(
  channel: string,
  state: ChannelState,
  trigger?: "resume-probe" | "reconnect" | "identity-grace",
): void {
  if (
    !state.acked &&
    (trigger === "reconnect" ||
      trigger === "identity-grace" ||
      subscriptionRecovery !== null ||
      identityGraceTimer !== null)
  ) {
    trackReconnectedSubscription(channel, trigger === "identity-grace");
  }
  subscribeSentAt.set(channel, Date.now());
  const read = state.dataRead;
  const readTime = read?.time;
  sendToServer({
    type: "subscribe",
    channel,
    locale: state.locale,
    descriptor: state.descriptor,
    replay: true,
    readCheckId: read?.id ?? 0,
    since: readTime ? undefined : (state.lastSeq ?? undefined),
    ...(readTime &&
      ("readAt" in readTime
        ? readTime
        : { readAgeMs: Math.max(0, Date.now() - readTime.readStartedAt) })),
    replayLimit: prefersReadOverLongReplay(channel, state)
      ? REPLAY_READ_INSTEAD_ABOVE_EVENTS
      : undefined,
    resumeProbe: trigger === "resume-probe" ? true : undefined,
    browserSubscribeSource:
      trigger === "identity-grace" ? trigger : state.subscribeSource,
    refreshGuestIdentity: state.refreshGuestIdentity ? true : undefined,
  });
}

const reconnectListeners = new Set<() => void>();

export function onWebSocketReconnect(listener: () => void): () => void {
  reconnectListeners.add(listener);
  return () => {
    reconnectListeners.delete(listener);
  };
}

function handleOpen(
  logger: EndpointLogger,
  requestId: string,
  connectStartedAt: number,
  handshakeVisibleAtStart: boolean,
  openedOverdue: boolean,
): void {
  pageLifecycle().checkDeviceSleep();
  openedAt = Date.now();
  const openMs = openedAt - connectStartedAt;
  if (
    handshakeVisibleAtStart &&
    isTabVisible() &&
    (lastVisibilityChangeAt ?? 0) < connectStartedAt &&
    // After a failed attempt a long wait measured the outage, not the line.
    // One that opened past its deadline measured the line all the same.
    (openedOverdue ||
      failedHandshakesDuringDrop === 0 ||
      openMs < (lineOpenMs ?? 0))
  ) {
    lineOpenMs = openMs;
  }
  if (readHandshakeContext().csrfCookieReadable === true) {
    sessionCookieSocketOpenedAt = openedAt;
  }
  consecutiveFastRefusals = 0;
  provenRetries = 0;
  nextProvenRetryAt = 0;
  lastFrameAt = null;
  lastApplicationEventAt = null;
  clearSubscriptionRecovery();
  subscriptionRecoveryContext =
    sharedWs && (hasOpenedSocket || disconnectedAt !== null)
      ? {
          socket: sharedWs,
          logger,
          evidence: {
            reconnectRequestId: requestId,
            realtimeTransport: transportMode,
            reconnectHandshakeMs: openedAt - connectStartedAt,
            reopenedBy,
            handshakeContext: readHandshakeContext(),
          },
        }
      : null;
  hasOpenedSocket = true;
  reopenedBy = null;
  if (disconnectedAt !== null) {
    // At OPEN only the transport has recovered. The subscribe frames below
    // verify whether the client also received its missed application events.
    const downMs = dropDeadlineElapsedMs(disconnectedAt, openedAt);
    const reconnectHandshakeMs = openedAt - connectStartedAt;
    const drop = pendingDrop;
    if (
      downMs >= DROP_REPORT_AFTER_MS &&
      drop !== null &&
      drop.hiddenAtClose &&
      !isTabVisible() &&
      currentNoticeableDownMs() < UNSEEN_OUTAGE_MAX_VISIBLE_MS &&
      !handshakeVisibleAtStart &&
      retryHandshakes.every((retry) => !retry.visibleAtStart)
    ) {
      // Closed and reopened while the tab stayed in the background: the
      // throttled drop check never ran, the open is the first to see the wall
      // deadline, and nobody saw the outage (prod `Qp5Z6PyRCFhabXTj` 12-18
      // 12:53: background-tab 1006, 0 ms visible, reopened hidden at 21.6 s).
      dropReported = true;
      stopDropCheck();
      logger.info(OperationalOutcome.WS_BACKGROUND_OUTAGE_RECOVERED_UNSEEN, {
        ...dropEvidence(openedAt, disconnectedAt),
        reconnectRequestId: requestId,
        reconnectHandshakeMs,
      });
    } else if (
      downMs >= DROP_REPORT_AFTER_MS &&
      drop !== null &&
      isInPostWakeConfirm(drop, openedAt)
    ) {
      // The deadline check had started the post-wake hold: the outage began
      // within the deadline of a device wake and gets that long again to
      // prove it persists. This open came inside that window, so the outage
      // did not persist (prod NhUReZgdh_PnN18B 12-19: phone back after 7 min,
      // hold started 0.7 s before a 2.2 s upgrade succeeded, and the open
      // still reported the drop as missed).
      dropReported = true;
      stopDropCheck();
      logger.info(OperationalOutcome.WS_RECOVERED_DURING_WAKE_CONFIRM, {
        ...dropEvidence(openedAt, disconnectedAt),
        reconnectRequestId: requestId,
        reconnectHandshakeMs,
        postWakeConfirmElapsedMs:
          drop.postWakeConfirmStartedAt === null
            ? null
            : openedAt - drop.postWakeConfirmStartedAt,
      });
    } else if (downMs >= DROP_REPORT_AFTER_MS) {
      reportDrop(logger, "deadline", {
        requestId,
        handshakeMs: reconnectHandshakeMs,
      });
    }
    const evidence = {
      ...dropEvidence(openedAt, disconnectedAt),
      recoveryStage: "transport-open",
      reconnectRequestId: requestId,
      realtimeTransport: transportMode,
      reconnectHandshakeMs,
      ...(openedOverdue && { openedPastDeadline: true }),
      reconnectOpenedVisible: isTabVisible(),
      reconnectReplayableChannels: [...channels.values()].filter(
        (channel) => channel.lastSeq !== null,
      ).length,
    };
    logger.info(OperationalOutcome.WS_TRANSPORT_RESTORED, evidence);
    if (subscriptionRecoveryContext) {
      subscriptionRecoveryContext.evidence = evidence;
    }
    for (const listener of reconnectListeners) {
      listener();
    }
  }
  disconnectedAt = null;
  pendingDrop = null;
  backgroundRetryClock = null;
  dropReported = false;
  reconnectExhaustionReported = false;
  dropReconnectCount = 0;
  failedHandshakesDuringDrop = 0;
  firstFailedRetry = null;
  retryHandshakes.length = 0;
  raceFailures.length = 0;
  lastFailedHandshakeRequestId = null;
  lastFailedHandshakeMs = null;
  lastFailedHandshakeCode = null;
  lastFailedHandshakeContext = null;
  slowestFailedHandshake = null;
  maxReconnectTimerOverrunMs = 0;
  noticeableDownMs = 0;
  noticeableSince = null;
  reconnectHeldForVisibility = false;
  reconnectHeldForCookieLoss = false;
  stopDropCheck();
  reconnectAttempts = 0;
  reconnectPaused = false;
  // Re-subscribe to all active channels after reconnect, each with the last
  // seq it saw so the server replays the gap.
  let deferred = false;
  for (const [channel, state] of channels.entries()) {
    state.acked = false;
    if (state.identityStale) {
      deferred = true;
      continue;
    }
    sendSubscribe(channel, state, "reconnect");
  }
  if (deferred) {
    scheduleIdentityGraceResubscribe();
  }
  // Opened while hidden (a new subscription or an active-stream retry): park
  // it again once it goes quiet.
  scheduleBackgroundPark();
}

/**
 * The page lifecycle detected a device sleep (laptop lid, screen lock). That
 * time is not an outage anyone saw: take it off both deadline clocks of a
 * pending drop and release a handshake that started before the sleep. Prod
 * `76VcMk1v9iafeBT3`: a Mac woke, closed the silent socket, slept again with
 * the reconnect upgrade pending, and on the next wake the first drop check
 * reported 305 s of "visible" downtime with that upgrade still pending.
 * Every timer that can run first after a wake calls `checkDeviceSleep()`.
 */
function absorbDeviceSleep(sleep: DeviceSleep): void {
  const drop = pendingDrop;
  if (disconnectedAt === null || drop === null) {
    return;
  }
  drop.deviceSuspendedDuringDropMs += Math.max(
    0,
    sleep.endedAt - Math.max(sleep.startedAt, drop.closedAtMs),
  );
  if (noticeableSince !== null) {
    noticeableDownMs += Math.max(0, sleep.startedAt - noticeableSince);
    noticeableSince = sleep.endedAt;
  }
  refreshHandshakeDeadline(true, true);
}

function livenessTick(): void {
  const now = Date.now();
  pageLifecycle().checkDeviceSleep();
  // Let queued frames reach a tab that just resumed before replacing a
  // socket on the basis of its last observed heartbeat.
  const resumedAt = Math.max(
    lastVisibilityChangeAt ?? 0,
    lastNetworkChangeAt ?? 0,
    pageLifecycle().lastWakeAt() ?? 0,
  );
  if (isTabVisible() && isOnline() && now - resumedAt >= LIVENESS_TICK_MS) {
    checkSocketHeartbeat?.(now);
    askWhenHeartbeatOverdue(now);
  }
}

/** Channels with a running answer: the page knows that events are due. */
const awaitedChannels = new Map<string, number>();

/** Mark a channel as awaiting events. Returns the release function. */
export function awaitChannelEvents(channel: string): () => void {
  awaitedChannels.set(channel, (awaitedChannels.get(channel) ?? 0) + 1);
  let released = false;
  return (): void => {
    if (released) {
      return;
    }
    released = true;
    const left = (awaitedChannels.get(channel) ?? 1) - 1;
    if (left > 0) {
      awaitedChannels.set(channel, left);
    } else {
      awaitedChannels.delete(channel);
    }
  };
}

function clearEarlyQuestionTimer(): void {
  if (earlyQuestionTimer !== null) {
    clearTimeout(earlyQuestionTimer);
    earlyQuestionTimer = null;
  }
}

/**
 * The hub's last sign of life on this connection. It greets every connection,
 * so one that stays mute is silent since it opened. 0: not open.
 */
function lastHeardAt(): number {
  return Math.max(lastHeartbeatAt ?? 0, lastFrameAt ?? 0, openedAt ?? 0);
}

/**
 * Silence while an answer runs is reason to ask, not to give up: a live socket
 * answers with what was missed. Asked once early, where only the hub's word
 * replaces the connection, and again when the hub's own write is overdue.
 * A page without a running answer asks nothing.
 */
function askWhenHeartbeatOverdue(now: number): void {
  const lastInboundAt = lastHeardAt();
  if (
    awaitedChannels.size === 0 ||
    resumeProbe !== null ||
    lastInboundAt === 0
  ) {
    return;
  }
  const silentMs = now - lastInboundAt;
  const overdue = silentMs >= HEARTBEAT_PATIENCE_MS + LIVENESS_TICK_MS;
  const early =
    !overdue &&
    silentMs >= EARLY_QUESTION_SILENCE_MS &&
    earlyQuestionAfter !== lastInboundAt;
  if (!overdue && !early) {
    const dueInMs = EARLY_QUESTION_SILENCE_MS - silentMs;
    if (dueInMs > 0 && dueInMs < LIVENESS_TICK_MS) {
      // Falls due before the next tick: ask on time if it stays silent.
      clearEarlyQuestionTimer();
      earlyQuestionTimer = setTimeout(livenessTick, dueInMs);
    }
    return;
  }
  for (const channel of awaitedChannels.keys()) {
    const state = channels.get(channel);
    // An unconfirmed channel asks early only: its first answer can be large,
    // and the later question would cut a slow line that still carries it.
    if (state && (early || state.acked)) {
      // One answer proves the socket for every channel on it.
      if (early) {
        earlyQuestionAfter = lastInboundAt;
        probeSocket(new Map([[channel, state]]), true);
      } else {
        void confirmChannelDelivery(channel);
      }
      return;
    }
  }
}

function ensureLivenessTimer(): void {
  if (livenessTimer !== null) {
    return;
  }
  livenessTimer = setInterval(livenessTick, LIVENESS_TICK_MS);
}

function clearParkTimer(): void {
  if (parkTimer !== null) {
    clearTimeout(parkTimer);
    parkTimer = null;
  }
}

let identityGraceTimer: ReturnType<typeof setTimeout> | null = null;
let identityGraceVisibilityCleanup: (() => void) | null = null;

function clearIdentityGrace(): void {
  if (identityGraceTimer !== null) {
    clearTimeout(identityGraceTimer);
    identityGraceTimer = null;
  }
  if (identityGraceVisibilityCleanup !== null) {
    identityGraceVisibilityCleanup();
    identityGraceVisibilityCleanup = null;
  }
}

/**
 * Re-subscribe channels still mounted after an identity switch once the tab is
 * visible and `router.refresh()` has had its grace window to unmount the old
 * identity's widgets. Background tabs defer `router.refresh()` until
 * `visibilitychange` (tab-refresh-scheduler.ts), so firing the 3 s grace timer
 * while hidden re-subscribes the old user's private/user channels on the new
 * guest socket (prod Y3AvSk55/oIWs1qWW/YfNe7RzY/7NVqomxq/rz9GpPzV 12-20 18:23Z).
 */
function scheduleIdentityGraceResubscribe(): void {
  clearIdentityGrace();
  if (!isTabVisible()) {
    identityGraceVisibilityCleanup = addDocumentListener(
      "visibilitychange",
      () => {
        if (!isTabVisible()) {
          return;
        }
        scheduleIdentityGraceResubscribe();
      },
    );
    return;
  }
  identityGraceTimer = setTimeout(() => {
    identityGraceTimer = null;
    if (!isTabVisible()) {
      scheduleIdentityGraceResubscribe();
      return;
    }
    if (sharedWs?.readyState !== WS_OPEN) {
      return;
    }
    for (const [channel, state] of channels.entries()) {
      if (state.identityStale) {
        state.identityStale = false;
        sendSubscribe(channel, state, "identity-grace");
      }
    }
  }, IDENTITY_RESUBSCRIBE_GRACE_MS);
}

/**
 * Our server ended this login. The next socket is a guest's and may not join
 * the account's channels, so the page renews its identity first; what is still
 * mounted after that subscribes again. Asking at once left a channel waiting
 * for an answer nobody gives (prod BJ1ZWdlmsyAzSq0A).
 */
function renewEndedIdentity(): void {
  for (const state of channels.values()) {
    state.identityStale = true;
  }
  for (const handler of guestIdentityChangeHandlers) {
    handler();
  }
}

function clearVisibilityResumeTimer(): void {
  if (visibilityResumeTimer !== null) {
    clearTimeout(visibilityResumeTimer);
    visibilityResumeTimer = null;
  }
}

/** Subscriptions and heartbeats confirm transport, but carry no live updates. */
function backgroundActivityUntil(now: number): number {
  const recentStream =
    lastPreWarmAt !== null && now - lastPreWarmAt < STREAM_ACTIVITY_WINDOW_MS;
  // An acknowledged, idle socket already has replay cursors. Park it as soon
  // as the tab hides, before the browser can suspend the quiet timer.
  const idleSubscriptionsReady =
    lastApplicationEventAt === null &&
    !recentStream &&
    [...channels.values()].every((channel) => channel.acked);
  return Math.max(
    openedAt === null || idleSubscriptionsReady
      ? 0
      : openedAt + BACKGROUND_PARK_QUIET_MS,
    lastPreWarmAt === null ? 0 : lastPreWarmAt + STREAM_PARK_QUIET_MS,
    lastApplicationEventAt === null
      ? 0
      : lastApplicationEventAt +
          (recentStream ? STREAM_PARK_QUIET_MS : BACKGROUND_PARK_QUIET_MS),
  );
}

/**
 * A quiet post-park recovery can be interrupted by another trip to the
 * background. Discard its connecting socket before the browser suspends
 * the upgrade and keep the outage and channel cursors for the next wake.
 */
function holdIdleParkRecovery(): boolean {
  const now = Date.now();
  if (
    isTabVisible() ||
    !pendingDrop?.resumedFromBackgroundPark ||
    pendingDrop.connectedForMs !== null ||
    (pendingDrop.backgroundStreamRetryUntil ?? 0) > now ||
    backgroundActivityUntil(now) > now ||
    sharedWs?.readyState === WS_OPEN
  ) {
    return false;
  }
  reconnectHeldForVisibility = true;
  clearReconnectTimer();
  const socket = sharedWs;
  sharedWs = null;
  pendingHandshake = null;
  checkSocketHeartbeat = null;
  refreshHandshakeDeadline();
  socket?.close(BACKGROUND_PARK_CLOSE_CODE, BACKGROUND_PARK_CLOSE_REASON);
  return true;
}

/**
 * Hidden tab: close the shared socket ourselves once it is quiet, before the
 * browser or OS kills it. Re-checks while traffic keeps flowing. The channel
 * cursors stay, so the visible tab resubscribes with `since` and the server
 * replays the gap (or the channel refetches when the gap is too old).
 */
function scheduleBackgroundPark(): void {
  clearParkTimer();
  const ws = sharedWs;
  if (
    !ws ||
    ws.readyState !== WS_OPEN ||
    isTabVisible() ||
    pageUnloading ||
    channels.size === 0
  ) {
    return;
  }
  const now = Date.now();
  const activityRemainingMs = backgroundActivityUntil(now) - now;
  if (activityRemainingMs > 0) {
    parkTimer = setTimeout(scheduleBackgroundPark, activityRemainingMs);
    return;
  }
  clearSubscriptionRecovery();
  sharedWs = null;
  checkSocketHeartbeat = null;
  pendingHandshake = null;
  refreshHandshakeDeadline();
  openedAt = null;
  lastFrameAt = null;
  lastApplicationEventAt = null;
  backgroundParkedAt = now;
  reopenedBy = "background-park";
  reconnectAttempts = 0;
  reconnectPaused = false;
  try {
    ws.close(BACKGROUND_PARK_CLOSE_CODE, BACKGROUND_PARK_CLOSE_REASON);
  } catch {
    /* already closing */
  }
}

const readinessListeners = new Set<(channel: string) => void>();

/** A prewarm may have opened the socket before the mounted widget can apply
 * events. The first subscribe has no replay cursor, so a microphone upload
 * must see both an admitted channel and its event handler before posting. */
export function waitForChannelListener(
  channel: string,
  event: string,
  signal: AbortSignal,
  timeoutMs = 12_000,
): Promise<boolean> {
  const ready = (): boolean => {
    const state = channels.get(channel);
    return (
      sharedWs?.readyState === WS_OPEN &&
      !!state?.acked &&
      !state.identityStale &&
      !!state.listeners.get(event)?.size
    );
  };
  if (signal.aborted || ready()) {
    return Promise.resolve(!signal.aborted);
  }
  return new Promise<boolean>((resolve) => {
    const settle = (result: boolean): void => {
      clearTimeout(timer);
      readinessListeners.delete(check);
      signal.removeEventListener("abort", cancel);
      resolve(result);
    };
    const check = (changed: string): void => {
      if (changed === channel && ready()) {
        settle(true);
      }
    };
    const cancel = (): void => settle(false);
    const timer = setTimeout(cancel, timeoutMs);
    signal.addEventListener("abort", cancel, { once: true });
    readinessListeners.add(check);
  });
}

/**
 * The hub may not let this connection join the channel. That is an answer: the
 * connection works, so nothing waits for the channel any more. A refusal over
 * the page's identity comes with a notice that renews it, and what is still
 * mounted then asks again.
 */
function handleSubscribeRefused(channel: string): void {
  const state = channels.get(channel);
  if (!state) {
    return;
  }
  state.acked = false;
  subscribeSentAt.delete(channel);
  settleReconnectedSubscription(channel, false);
  settleDeliveryChecks(channel, "answered", false);
  settleResumeProbeChannel(channel);
}

function handleSubscribed(
  frame: WsSubscribedFrame,
  logger: EndpointLogger,
  ackSocket: RealtimeSocket,
): void {
  const state = channels.get(frame.channel);
  if (!state) {
    return;
  }
  const since = state.lastSeq;
  const sentAt = subscribeSentAt.get(frame.channel);
  if (sentAt !== undefined) {
    subscribeSentAt.delete(frame.channel);
    slowestSubscribeAckMs = Math.max(
      slowestSubscribeAckMs ?? 0,
      Date.now() - sentAt,
    );
  }
  state.acked = true;
  const beforeFirstAck =
    since === null &&
    (state.firstAckDelayed ||
      Date.now() - state.requestedAt >= LIVENESS_TICK_MS);
  state.firstAckDelayed = false;
  const askedSinceRead =
    frame.readCheckId === undefined
      ? state.dataRead !== undefined
      : frame.readCheckId > 0;
  if (
    frame.readCheckId === undefined ||
    frame.readCheckId === state.dataRead?.id
  ) {
    state.dataRead = undefined;
  }
  // A tab left on an older build reloads itself once idle (stale-build.ts).
  noteServerBuild(frame.serverBuild, logger);
  settleReconnectedSubscription(frame.channel, frame.complete);
  settleDeliveryChecks(frame.channel, "answered", frame.complete);
  settleResumeProbeChannel(frame.channel);
  if (!state.isPresenceOnly) {
    state.lastSeq = Math.max(state.lastSeq ?? 0, frame.cursor);
  }
  if (resyncAfterAck.has(frame.channel)) {
    const reconciledOn = resyncAfterAck.get(frame.channel);
    resyncAfterAck.delete(frame.channel);
    // Fresh cursor after a resume reconcile: events from here on arrive live.
    // On a replacement socket, the ones since the resume's refetch come with
    // this second refetch.
    if (reconciledOn !== ackSocket) {
      runResyncHandlers(frame.channel, logger, "resume-reconcile-ack");
    }
    return;
  }
  for (const check of readinessListeners) {
    check(frame.channel);
  }
  if (frame.complete || askedSinceRead) {
    if (beforeFirstAck || !frame.complete) {
      // A first subscribe has no cursor, so the hub hands out "now" and calls
      // it complete. On a path that blocks upgrades "now" is many seconds
      // after the page read its data: a video that finished in between was
      // neither in that read nor sent live, and stayed "pending" (T-167).
      // A subscriber that told when its data was read gets a precise answer:
      // incomplete = something happened in between, however short (T-212).
      runResyncHandlers(
        frame.channel,
        logger,
        "before-first-ack",
        frame.readGapAgeMs === undefined
          ? undefined
          : Date.now() - frame.readGapAgeMs,
      );
    }
    return;
  }
  // The server could not deliver a complete replay. Refetch the channel's
  // current data before relying on the cursor that ends the gap.
  const handlers = resyncHandlers.get(frame.channel);
  logger.info("[WS Client] Replay incomplete - requesting channel refetch", {
    channel: frame.channel,
    since,
    cursor: frame.cursor,
    handlerCount: handlers?.size ?? 0,
  });
  if (!handlers) {
    if (since !== null) {
      logger.error("[WS Client] Replay gap has no recovery handler", {
        channel: frame.channel,
        since,
        cursor: frame.cursor,
      });
    }
    return;
  }
  for (const handler of handlers.keys()) {
    try {
      handler({ freshReadRequired: true });
    } catch (error) {
      logger.error(
        "[WS Client] Resync handler threw",
        error instanceof Error ? error : String(error),
        { channel: frame.channel },
      );
    }
  }
}

/** The endpoint event's own name; the wire name is the same for all of them. */
function wireEventName(msg: WsWireMessage): string {
  const data = msg.data;
  return typeof data === "object" &&
    data !== null &&
    "eventName" in data &&
    typeof data.eventName === "string"
    ? data.eventName
    : msg.event;
}

function dispatch(msg: WsWireMessage, logger: EndpointLogger): void {
  const state = channels.get(msg.channel);
  if (state && typeof msg.seq === "number" && msg.seq > 0) {
    if (state.acked && state.lastSeq !== null && msg.seq <= state.lastSeq) {
      return; // already delivered (replay overlap)
    }
    state.lastSeq = Math.max(state.lastSeq ?? 0, msg.seq);
    for (const check of deliveryChecks.get(msg.channel) ?? []) {
      check.deliveredEvents.push(wireEventName(msg));
    }
  }
  const handlers = state?.listeners.get(msg.event);
  if (handlers) {
    const recovery = subscriptionRecovery;
    for (const handler of handlers) {
      try {
        handler(msg.data);
      } catch (error) {
        // One broken applier used to abort the loop, so the remaining
        // handlers (other widgets on the same channel) silently missed the
        // event too. Report it and keep delivering.
        const duringReconnectReplay = recovery?.pending.has(msg.channel);
        if (duringReconnectReplay && recovery) {
          recovery.incomplete = true;
        }
        logger.error(
          "[WS Client] Event handler threw",
          error instanceof Error ? error : String(error),
          {
            channel: msg.channel,
            event: msg.event,
            ...(duringReconnectReplay && {
              duringReconnectReplay,
              reconnectRequestId: recovery?.evidence["reconnectRequestId"],
            }),
          },
        );
      }
    }
  }
}

function clearReconnectTimer(): void {
  if (reconnectTimer !== null) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
  reconnectTimerDueAt = null;
}

/**
 * A visible tab whose socket is down and waiting out its backoff just got an
 * HTTP answer from our edge: the network path works again, so reconnect now
 * instead of after the remaining backoff. Prod `NhUReZgdh_PnN18B`: after a 2 h
 * background the device's pooled connections were dead for ~20 s (every fetch
 * and upgrade failed without a request start, no edge saw them); the first
 * request on a fresh connection was answered at 15:05:09.5, the socket waited
 * its 4 s backoff and opened 1.3 s after the 20 s deadline. Once per outage, so
 * a path that answers HTTP but blocks upgrades keeps its backoff and fallback.
 */
function retryAfterEdgeResponse(requestId: string): void {
  const drop = pendingDrop;
  const dueAt = reconnectTimerDueAt;
  if (
    drop === null ||
    drop.edgeProvenRetry !== null ||
    dueAt === null ||
    reconnectTimer === null ||
    sharedWs !== null ||
    pendingHandshake !== null ||
    lastLogger === null ||
    pageUnloading ||
    reconnectPaused ||
    channels.size === 0 ||
    !isTabVisible() ||
    !isOnline()
  ) {
    return;
  }
  drop.edgeProvenRetry = {
    requestId,
    savedMs: Math.max(0, dueAt - Date.now()),
  };
  clearReconnectTimer();
  connect(lastLogger);
}

/**
 * Why the last reconnect of this drop did not open a socket. A visible,
 * online tab can sit 20 s with no attempt, no retry due and no handshake
 * pending (prod 8YJqDpD3i5wDO2Mv 12-19: Android Chrome after a freeze,
 * attempts 0, retryScheduled false); the drop row names the guard that
 * stopped it instead of leaving that to guesswork.
 */
type ReconnectSkipReason =
  | "no-channels"
  | "page-unloading"
  | "paused-hidden-or-offline"
  | "hidden-stream-retry-ended"
  | "no-transport"
  | "ticket-fetch-in-flight"
  | "socket-open"
  | "socket-connecting"
  | "hidden-without-active-stream"
  | "idle-park-hold";
let lastReconnectSkip: { reason: ReconnectSkipReason; at: number } | null =
  null;

function noteReconnectSkip(reason: ReconnectSkipReason): void {
  if (pendingDrop !== null) {
    lastReconnectSkip = { reason, at: Date.now() };
  }
}

function connectBlockedBy(): ReconnectSkipReason | null {
  if (channels.size === 0) {
    return "no-channels";
  }
  if (pageUnloading) {
    return "page-unloading";
  }
  if (typeof WebSocket === "undefined" && !usesEventStream()) {
    return "no-transport";
  }
  if (ticketFetchInFlight) {
    return "ticket-fetch-in-flight";
  }
  if (sharedWs?.readyState === WS_OPEN) {
    return "socket-open";
  }
  if (sharedWs?.readyState === WS_CONNECTING) {
    return "socket-connecting";
  }
  // A quiet tab opened in the background would subscribe and immediately
  // park. Wait for the first visible visit, or an active stream request.
  const now = Date.now();
  if (
    !isTabVisible() &&
    pendingDrop === null &&
    backgroundActivityUntil(now) <= now
  ) {
    return "hidden-without-active-stream";
  }
  return holdIdleParkRecovery() ? "idle-park-hold" : null;
}

/** A visible, online page whose connection is gone and not back yet. */
function waitsForLine(): boolean {
  return (
    pendingDrop !== null &&
    sharedWs?.readyState !== WS_OPEN &&
    channels.size > 0 &&
    !pageUnloading &&
    !reconnectHeldForCookieLoss &&
    isTabVisible() &&
    isOnline()
  );
}

/** Race a failed HTTP read with a WebSocket on the first foreground opportunity. */
function probeAfterHttpReadFailure(logger: EndpointLogger): void {
  const drop = pendingDrop;
  if (
    !drop ||
    drop.transport !== "event-stream" ||
    drop.connectedForMs === null ||
    drop.readRecoveryProbed ||
    !usesEventStream() ||
    !waitsForLine() ||
    !/^(?:event-stream-read-failed:(?:TypeError|NetworkError)|long-poll-network:(?:before-headers|response-body|request-limit-before-headers|request-limit-reading-body))$/.test(
      drop.reason,
    )
  ) {
    return;
  }
  drop.readRecoveryProbed = true;
  if (cancelWsProbe === null) {
    probeWebSocketNow(logger);
  }
}

/** Ask the hub until the connection is back; ends itself when it is. */
function watchLine(): void {
  if (lineWatchTimer !== null || lineCheckRunning || !waitsForLine()) {
    return;
  }
  lineWatchTimer = setTimeout(
    () => {
      lineWatchTimer = null;
      if (!waitsForLine()) {
        return;
      }
      lineCheckRunning = true;
      const askedAt = Date.now();
      void askHub(LINE_CHECK_TIMEOUT_MS).then(({ answered }) => {
        lineCheckRunning = false;
        if (answered && waitsForLine()) {
          reconnectOnProvenLine(askedAt);
        }
        watchLine();
        return undefined;
      });
    },
    LINE_CHECK_GAP_MS + Math.floor(Math.random() * LINE_CHECK_SPREAD_MS),
  );
}

function reconnectOnProvenLine(askedAt: number): void {
  const now = Date.now();
  const handshake = pendingHandshake;
  if (handshake !== null) {
    if (
      usesEventStream() &&
      askedAt > handshake.startedAt &&
      cancelWsProbe === null &&
      lastLogger
    ) {
      // The hub answers, our stream request does not: it waits on a dead
      // HTTP/2 connection that the browser keeps using for about 20 s (prod
      // 8YJqDpD3i5wDO2Mv 12-27). A WebSocket opens a connection of its own.
      probeWebSocketNow(lastLogger);
    }
    if (
      !handshake.timedOut &&
      askedAt > handshake.startedAt &&
      now - handshake.startedAt >= limitForLine(PROVEN_LINE_HANDSHAKE_MS)
    ) {
      handshake.timedOut = true;
      handshake.expire();
    }
    return;
  }
  if (reconnectTimer === null || !lastLogger || now < nextProvenRetryAt) {
    return;
  }
  nextProvenRetryAt =
    now +
    Math.min(
      PROVEN_RETRY_BACKOFF_MS * Math.pow(2, provenRetries),
      RECONNECT_COOLDOWN_MS,
    );
  provenRetries++;
  connect(lastLogger);
}

/** The user acts on a page that waits for its next attempt: try now. */
function reconnectForUser(): void {
  const now = Date.now();
  if (
    reconnectTimer === null ||
    !lastLogger ||
    now - lastUserRetryAt < USER_RETRY_GAP_MS ||
    !waitsForLine()
  ) {
    return;
  }
  lastUserRetryAt = now;
  ensureConnected(lastLogger);
}

function scheduleReconnect(logger: EndpointLogger, delay: number): void {
  clearReconnectTimer();
  watchLine();
  const scheduledDrop = pendingDrop;
  const reconnectDueAt = Date.now() + delay;
  reconnectTimerDueAt = reconnectDueAt;
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    reconnectTimerDueAt = null;
    if (channels.size === 0) {
      noteReconnectSkip("no-channels");
      return;
    }
    if (pageUnloading) {
      noteReconnectSkip("page-unloading");
      return;
    }
    if (reconnectPaused && (!isTabVisible() || !isOnline())) {
      noteReconnectSkip("paused-hidden-or-offline");
      return;
    }
    if (scheduledDrop && pendingDrop === scheduledDrop) {
      maxReconnectTimerOverrunMs = Math.max(
        maxReconnectTimerOverrunMs,
        Date.now() - reconnectDueAt,
      );
    }
    const retryUntil = pendingDrop?.backgroundStreamRetryUntil ?? null;
    if (
      !isTabVisible() &&
      retryUntil !== null &&
      (!isOnline() || Date.now() >= retryUntil)
    ) {
      reconnectHeldForVisibility = true;
      noteReconnectSkip("hidden-stream-retry-ended");
      return;
    }
    connect(logger);
  }, delay);
}

// The connection is shared across channels, but a logger is REQUIRED to open it.
// It is threaded from the subscribe/preWarm caller's EndpointLogger and captured
// in the socket's handlers (and the reconnect closure) so connection-level events
// like frame-parse failures always have a logger — never optional, never global.
/**
 * An upgrade ticket is one HTTP call in front of the upgrade. Prod
 * NhUReZgdh_PnN18B 12-25: that call hung for 45 s on a woken connection and
 * every reconnect waited behind it. Give it the budget of a first retry, then
 * use the event stream, which carries the cookies itself and needs no ticket.
 */
function releaseHungTicketFetch(logger: EndpointLogger): void {
  if (
    ticketFetchStartedAt === null ||
    Date.now() - ticketFetchStartedAt < FIRST_DROP_RETRY_HANDSHAKE_MS ||
    eventStreamFactory === null ||
    pageUnloading ||
    channels.size === 0 ||
    !isTabVisible() ||
    !isOnline()
  ) {
    return;
  }
  const ticketMs = Date.now() - ticketFetchStartedAt;
  ticketFetchAttempt++;
  ticketFetchInFlight = false;
  ticketFetchStartedAt = null;
  switchToEventStream(logger, "ticket-unanswered", {
    requestId: null,
    firstDropRequestId: pendingDrop?.requestId ?? null,
    lastCloseCode: pendingDrop?.code ?? null,
    timedOut: true,
    socketErrorPhase: null,
    handshakeMs: ticketMs,
    ticketMode: true,
  });
}

function connect(logger: EndpointLogger): void {
  // A never-opened hidden page needs its subscription's logger when shown.
  lastLogger ??= logger;
  releaseHungTicketFetch(logger);
  const blockedBy = connectBlockedBy();
  if (blockedBy !== null) {
    noteReconnectSkip(blockedBy);
    return;
  }

  clearReconnectTimer();
  clearVisibilityResumeTimer();
  watchLine();
  const kind = nextAttemptKind();
  const overdue = overdueAttemptWithTime(kind);
  if (overdue !== null) {
    overdue.resume();
    return;
  }
  endOverdueAttempt(kind, HANDSHAKE_OVERDUE_CODE, HANDSHAKE_OVERDUE_REASON);
  probeAfterHttpReadFailure(logger);
  if (upgradeTicketMode && wsTicketProvider !== null && !usesEventStream()) {
    // Tickets are single-use: every WebSocket upgrade asks for its own.
    // The HTTP event stream already carries same-origin cookies and must not
    // stall behind a ticket fetch (prod 8YJqDpD3i5wDO2Mv 12-21).
    ticketFetchInFlight = true;
    ticketFetchStartedAt = Date.now();
    lastLogger = logger;
    const provider = wsTicketProvider;
    const attempt = ++ticketFetchAttempt;
    setTimeout(() => {
      if (attempt === ticketFetchAttempt && ticketFetchInFlight) {
        connect(logger);
      }
    }, FIRST_DROP_RETRY_HANDSHAKE_MS);
    void (async (): Promise<void> => {
      const ticket = await requestWsTicket(provider);
      if (attempt !== ticketFetchAttempt) {
        return;
      }
      ticketFetchInFlight = false;
      ticketFetchStartedAt = null;
      if (channels.size === 0) {
        noteReconnectSkip("no-channels");
        return;
      }
      const blockedAfterTicket = connectBlockedBy();
      if (blockedAfterTicket !== null) {
        noteReconnectSkip(blockedAfterTicket);
        return;
      }
      if (ticket === null) {
        logger.info("[WS Client] Upgrade ticket unavailable, opening without");
      }
      openSocket(logger, ticket);
    })();
    return;
  }
  openSocket(logger, null);
}

function usesEventStream(): boolean {
  return transportMode === "event-stream" && eventStreamFactory !== null;
}

function socketUrl(
  transport: RealtimeTransport,
  requestId: string,
  ticket: string | null,
  firstDropRequestId = pendingDrop?.requestId,
): string {
  const secure = getCurrentProtocol() === "https:";
  const eventStream = transport === "event-stream";
  const protocol = eventStream
    ? secure
      ? "https:"
      : "http:"
    : secure
      ? "wss:"
      : "ws:";
  const path = eventStream ? EVENT_STREAM_PATH : "/ws";
  // Let the hub link each retry even when the browser never reports the drop.
  const retry = firstDropRequestId
    ? `&retry=1&firstDropRequestId=${encodeURIComponent(firstDropRequestId)}`
    : "";
  const restart =
    pendingDrop?.plannedRestart || pendingDrop?.code === WS_SERVICE_RESTART_CODE
      ? "&restart=1"
      : "";
  const documentBuildId = readPageBuildId(currentBuildId());
  const documentBuild = documentBuildId
    ? `&${WS_DOCUMENT_BUILD_PARAM}=${encodeURIComponent(documentBuildId)}`
    : "";
  const frame = isFramePath(getCurrentPathname())
    ? `&${FRAME_SOCKET_PARAM}=1`
    : "";
  return `${protocol}//${getCurrentHost()}${path}?requestId=${requestId}&${LINE_MOMENT_PARAM}=${lineMoment()}&rf=1&${WS_SUBSCRIBE_REFUSAL_PARAM}=1&${WS_BROWSER_HEARTBEAT_PARAM}=1${frame}${retry}${restart}${documentBuild}${ticket === null ? "" : `&ticket=${encodeURIComponent(ticket)}`}`;
}

function openSocket(
  logger: EndpointLogger,
  ticket: string | null,
  race?: EventStreamRace,
  upgraded?: { socket: WebSocket; requestId: string; startedAt: number },
): void {
  const eventStream = usesEventStream() ? eventStreamFactory : null;
  const transport: RealtimeTransport =
    eventStream !== null || race ? "event-stream" : "websocket";
  const streamingBody =
    transport === "event-stream" &&
    !race?.longPoll &&
    describeEventStreamMode() === "stream";
  const kind: AttemptKind =
    transport === "event-stream" && !streamingBody ? "long-poll" : transport;
  const requestId = upgraded?.requestId ?? race?.requestId ?? mintRequestId();
  const url = socketUrl(transport, requestId, ticket);
  const ws: RealtimeSocket =
    upgraded?.socket ??
    race?.socket ??
    (eventStream !== null ? eventStream(url) : new WebSocket(url));
  if (race) {
    transportMode = "event-stream";
  }

  lastLogger = logger;
  ensureLivenessTimer();
  const connectStartedAt = upgraded?.startedAt ?? race?.startedAt ?? Date.now();
  const moment = lineMoment(connectStartedAt);
  const resumedFromBackgroundPark =
    backgroundParkedAt !== null && pendingDrop === null;
  const parkedForMs =
    resumedFromBackgroundPark && backgroundParkedAt !== null
      ? Math.max(0, connectStartedAt - backgroundParkedAt)
      : null;
  backgroundParkedAt = null;
  const handshakeContext = readHandshakeContext();
  const handshakeVisibleAtStart = isTabVisible();
  let socketErrorPhase: DropInfo["socketErrorPhase"] = null;
  let socketErrorAt: number | null = null;
  let lastValidFrame: DropInfo["lastValidFrame"] = null;
  let serverRestartNotice: { reason: string } | null = null;
  // The hub's greeting made the page adopt an upgraded connection.
  let lastBrowserHeartbeatAt: number | null = upgraded ? Date.now() : null;
  /** Makes this the page's connection: at its start, or back from overdue. */
  const own = (): void => {
    slowestSubscribeAckMs = null;
    browserHeartbeatGapMs = null;
    subscribeSentAt.clear();
    clearResumeProbe();
    lastHeartbeatAt = lastBrowserHeartbeatAt;
    sharedWs = ws;
    sharedWsRequestId = requestId;
    checkSocketHeartbeat = checkHeartbeat;
  };
  if (pendingDrop !== null) {
    dropReconnectCount++;
    if (!handshakeVisibleAtStart) {
      pendingDrop.firstBackgroundRetryAt ??= connectStartedAt;
    }
  }

  const handleMessage = (event: RealtimeMessageEvent): void => {
    if (sharedWs !== ws) {
      return; // a replaced socket (identity change) - its frames are stale
    }
    if (resumeProbe) {
      resumeProbe.observedInbound = true;
    }
    if (!usesEventStream()) {
      recordBrowserSocketRead(Date.now(), openedAt);
    }
    if (event.data === WS_BROWSER_HEARTBEAT_FRAME) {
      // Heartbeats prove the tunnel is alive. They do not keep an idle
      // background tab subscribed.
      const heartbeatAt = Date.now();
      const greeting = lastBrowserHeartbeatAt === null;
      if (lastBrowserHeartbeatAt !== null) {
        browserHeartbeatGapMs = heartbeatAt - lastBrowserHeartbeatAt;
      }
      lastBrowserHeartbeatAt = heartbeatAt;
      lastHeartbeatAt = heartbeatAt;
      const recovery = subscriptionRecovery;
      if (recovery && !greeting) {
        recovery.heartbeatAt = heartbeatAt;
        if (recovery.reported && hasOverdueSubscription(recovery)) {
          replaceUnrestoredSocket(recovery);
        }
      }
      return;
    }
    lastFrameAt = Date.now();
    if (typeof event.data !== "string") {
      logger.error("[WS Client] Ignored non-string frame");
      return;
    }
    const frame = parseWsClientFrame(event.data);
    if (!frame) {
      logger.error("[WS Client] Failed to parse message", {
        requestId,
        lastValidFrame,
        ...describeRejectedWsClientFrame(event.data),
      });
      return;
    }
    lastValidFrame = "type" in frame ? frame.type : "event";
    if (!("type" in frame)) {
      lastApplicationEventAt = Date.now();
      dispatch(frame, logger);
    } else if (frame.type === "batch") {
      if (frame.events.length > 0) {
        lastApplicationEventAt = Date.now();
      }
      for (const msg of frame.events) {
        dispatch(msg, logger);
      }
    } else if (frame.type === "guest-identity-changed") {
      for (const handler of guestIdentityChangeHandlers) {
        handler();
      }
    } else if (frame.type === "server-restart") {
      serverRestartNotice = { reason: frame.reason.slice(0, 200) };
    } else if (frame.type === "subscribe-refused") {
      handleSubscribeRefused(frame.channel);
    } else {
      handleSubscribed(frame, logger, ws);
      if (!isTabVisible()) {
        scheduleBackgroundPark();
      }
    }
  };

  const handleClose = (
    event: Pick<CloseEvent, "code" | "reason" | "wasClean">,
    source: DropInfo["closeObservation"]["source"],
  ): void => {
    if (sharedWs !== ws) {
      // Replaced on purpose, or past its deadline: the page's attempt owns state.
      if (overdueAttempts.get(kind)?.socket === ws) {
        overdueAttempts.delete(kind);
      }
      return;
    }
    clearDeferredRace();
    const handshake = pendingHandshake;
    const timedOut = handshake?.timedOut ?? false;
    const alternate = eventStreamRace?.primary === ws ? eventStreamRace : null;
    if (alternate !== null) {
      eventStreamRace = null;
    }
    clearResumeProbe();
    for (const channel of [...deliveryChecks.keys()]) {
      settleDeliveryChecks(channel, "socket-lost", null);
    }
    lastHeartbeatAt = null;
    clearSubscriptionRecovery();
    sharedWs = null;
    checkSocketHeartbeat = null;
    pendingHandshake = null;
    refreshHandshakeDeadline();
    const closedAt = Date.now();
    // A close that surfaces at a wake: let the lifecycle see the sleep first.
    const sleepAtClose = pageLifecycle().checkDeviceSleep();
    const lastWakeAtClose = pageLifecycle().lastWakeAt();
    const closeObservation = {
      source,
      socketState: ws.readyState,
      errorToCloseMs:
        socketErrorAt === null ? null : Math.max(0, closedAt - socketErrorAt),
    };
    const visibleAtClose = isTabVisible();
    const onlineAtClose = isOnline();
    const msSinceVisibilityChange =
      lastVisibilityChangeAt === null
        ? null
        : closedAt - lastVisibilityChangeAt;
    const socketOpenedAt = openedAt;
    const socketLastFrameAt = lastFrameAt;
    const activityUntil = backgroundActivityUntil(closedAt);
    const activityRemainingMs = activityUntil - closedAt;
    const activeStream =
      onlineAtClose &&
      lastPreWarmAt !== null &&
      (closedAt - lastPreWarmAt < STREAM_PARK_QUIET_MS ||
        (closedAt - lastPreWarmAt < STREAM_ACTIVITY_WINDOW_MS &&
          lastApplicationEventAt !== null &&
          closedAt - lastApplicationEventAt < STREAM_PARK_QUIET_MS));
    openedAt = null;
    lastFrameAt = null;
    const sinceLastApplicationEventMs =
      lastApplicationEventAt === null
        ? null
        : closedAt - lastApplicationEventAt;
    lastApplicationEventAt = null;
    if (
      transport === "websocket" &&
      socketOpenedAt === null &&
      event.code === WS_ABNORMAL_CLOSE_CODE &&
      onlineAtClose &&
      closedAt - connectStartedAt < COOKIELESS_REFUSAL_MAX_MS
    ) {
      consecutiveFastRefusals++;
      if (
        consecutiveFastRefusals >= COOKIELESS_REFUSALS_BEFORE_TICKET &&
        !upgradeTicketMode &&
        wsTicketProvider !== null
      ) {
        upgradeTicketMode = true;
        logger.info(
          "[WS Client] Fast handshake refusals, using upgrade tickets",
          {
            requestId,
            refusals: consecutiveFastRefusals,
          },
        );
      }
    }
    if (channels.size === 0) {
      if (alternate) {
        closeUnusedRaceSocket(alternate, null);
      }
      return;
    }
    if (
      event.code === WS_LOGIN_ENDED_CODE &&
      event.wasClean &&
      !pageUnloading
    ) {
      renewEndedIdentity();
    }
    // Transport choice for the next attempt. A WebSocket handshake that
    // never opened in a visible, online tab counts toward the fallback; an
    // event stream that never opened hands the next try back to WebSocket
    // (one more failed upgrade moves it again), so an outage of our own
    // servers alternates instead of sticking to either transport.
    let switchedToEventStream = false;
    let streamHeld = false;
    if (socketOpenedAt === null) {
      markFirstAckDelayed();
    }
    if (socketOpenedAt === null && !pageUnloading) {
      if (timedOut) {
        countLineLoss("connect-late", moment);
      } else if (event.code === WS_ABNORMAL_CLOSE_CODE) {
        countLineLoss("connect-failed", moment);
      }
      if (transport === "websocket") {
        const fallbackReason = noteFailedWsHandshake(
          requestId,
          timedOut,
          // Begun hidden and old: the device slept on it, a fresh upgrade is next.
          (handshakeVisibleAtStart ||
            (timedOut && closedAt - connectStartedAt < ATTEMPT_LIFE_MS)) &&
            visibleAtClose &&
            onlineAtClose,
          !handshake?.racedEventStream &&
            browserHttpPathSince(connectStartedAt).edgeAnswered,
        );
        if (fallbackReason !== null && alternate === null) {
          switchToEventStream(logger, fallbackReason, {
            requestId,
            firstDropRequestId: pendingDrop?.requestId ?? null,
            lastCloseCode: event.code,
            timedOut,
            socketErrorPhase,
            handshakeMs: closedAt - connectStartedAt,
            ticketMode: upgradeTicketMode,
          });
          switchedToEventStream = true;
        }
      } else if (event.reason === HELD_STREAM_CLOSE_REASON) {
        // Stay on HTTP once more: the next attempt polls with short complete
        // responses. If that fails too, a WebSocket is next.
        streamHeld = true;
      } else if (transportMode === "event-stream") {
        transportMode = "websocket";
        failedWsHandshakes = WS_FALLBACK_AFTER_FAILED_HANDSHAKES - 1;
        logger.debug(
          "[WS Client] Event stream did not open, retrying WebSocket",
          {
            requestId,
            code: event.code,
            reason: event.reason.slice(0, 200),
          },
        );
      }
    }
    if (disconnectedAt !== null && socketOpenedAt === null) {
      failedHandshakesDuringDrop++;
      lastFailedHandshakeRequestId = requestId;
      lastFailedHandshakeMs = closedAt - connectStartedAt;
      lastFailedHandshakeCode = event.code;
      const failedRetry: FailedRetry = {
        requestId,
        startedAtMs: connectStartedAt,
        durationMs: lastFailedHandshakeMs,
        closeCode: event.code,
        closeReason: event.reason.slice(0, 200),
        transport: kind,
        timedOut,
        visibleAtStart: handshakeVisibleAtStart,
        onlineAtClose,
      };
      firstFailedRetry ??= failedRetry;
      // Retain every fast retry ID for the edge and origin log join. Bound
      // the sample even if a visible tab keeps retrying through a long outage.
      retryHandshakes.push({
        ...failedRetry,
        socketErrorPhase,
        closeSource: source,
      });
      noteHiddenStreamAttempt(handshakeVisibleAtStart, lastFailedHandshakeMs);
      if (retryHandshakes.length > MAX_FAST_RECONNECT_ATTEMPTS) {
        retryHandshakes.shift();
      }
      lastFailedHandshakeContext = {
        ...handshakeContext,
        timedOut,
        socketErrorPhase,
        visibleAtStart: handshakeVisibleAtStart,
        visibleAtClose,
        onlineAtClose,
        msSinceVisibilityChange,
      };
      if (
        slowestFailedHandshake === null ||
        lastFailedHandshakeMs > slowestFailedHandshake.durationMs
      ) {
        slowestFailedHandshake = {
          requestId,
          durationMs: lastFailedHandshakeMs,
          closeCode: event.code,
          timedOut,
        };
      }
    }
    const plannedRestart =
      event.code === WS_SERVICE_RESTART_CODE || serverRestartNotice !== null;
    const closeReason = (
      event.reason ||
      serverRestartNotice?.reason ||
      ""
    ).slice(0, 200);
    // Keep the first close of the episode. Recovery, the report timer, or
    // pagehide reports it once, even when several reconnects fail.
    if (disconnectedAt === null && !pageUnloading) {
      if (event.code === WS_ABNORMAL_CLOSE_CODE) {
        recordBrowserTransportFailure("websocket", requestId, closedAt);
      }
      disconnectedAt = closedAt;
      backgroundRetryClock = null;
      dropReported = false;
      dropReconnectCount = 0;
      lastReconnectSkip = null;
      noticeableDownMs = 0;
      updateDropVisibility();
      pendingDrop = {
        requestId,
        transport,
        closedAtMs: closedAt,
        closeObservation,
        code: event.code,
        reason: closeReason,
        wasClean: event.wasClean,
        plannedRestart,
        resumedFromBackgroundPark,
        parkedForMs,
        online: onlineAtClose,
        hiddenAtClose: !visibleAtClose,
        backgroundParkScheduled: parkTimer !== null,
        backgroundStreamRetryUntil: activeStream ? activityUntil : null,
        firstBackgroundRetryAt: null,
        backgroundRetrySuspendedMs: 0,
        backgroundNetworkBlocked: false,
        readRecoveryProbed: false,
        hiddenTimersStarved: false,
        foregroundWakeRecoveryGranted: false,
        edgeProvenRetry: null,
        deviceSuspendedDuringDropMs: 0,
        postWakeConfirmStartedAt: null,
        postWakeOutageHeld: false,
        sawOfflineDuringDrop: !onlineAtClose,
        channelCount: channels.size,
        connectedForMs:
          socketOpenedAt === null ? null : closedAt - socketOpenedAt,
        handshakeMs: (socketOpenedAt ?? closedAt) - connectStartedAt,
        handshakeTimedOut: timedOut,
        handshakeVisibleAtStart,
        handshakeContext: {
          ...handshakeContext,
          // noticeableDownMs starts at the close. This measures the visible
          // wait for the first wake upgrade before that close was delivered.
          browserHeartbeatAgeMs:
            lastBrowserHeartbeatAt === null
              ? null
              : closedAt - lastBrowserHeartbeatAt,
          wakeVisibleMs: handshake?.resumedFromBackgroundPark
            ? currentWakeVisibleMs(handshake, closedAt)
            : null,
          sinceLastApplicationEventMs,
          backgroundActivityRemainingMs: Math.max(0, activityRemainingMs),
        },
        socketErrorPhase,
        lastValidFrame,
        acknowledgedChannels:
          socketOpenedAt === null
            ? 0
            : [...channels.values()].filter((state) => state.acked).length,
        sinceLastFrameMs:
          socketLastFrameAt === null ? null : closedAt - socketLastFrameAt,
        msSinceVisibilityChange,
        msSinceNetworkChange:
          lastNetworkChangeAt === null ? null : closedAt - lastNetworkChangeAt,
        deviceSuspendedMs: sleepAtClose?.durationMs ?? null,
        msSinceDeviceResume:
          lastWakeAtClose === null ? null : closedAt - lastWakeAtClose,
        lifecycleReason:
          pageLifecycle().lifecycleCause({
            startedAt: socketOpenedAt ?? connectStartedAt,
            failedAt: closedAt,
          })?.reason ?? null,
      };
      startDropCheck(logger);
    }
    if (
      disconnectedAt !== null &&
      socketOpenedAt === null &&
      (isMidSessionCookieLossDrop() || isIdentityRefusedDrop())
    ) {
      // Stop hammering `/ws` with doomed 401 upgrades until site cookies return
      // (or `reconnectForIdentityChange` establishes a fresh session).
      reconnectHeldForCookieLoss = true;
      clearReconnectTimer();
      reportDrop(logger, "cookie-loss");
      if (alternate) {
        closeUnusedRaceSocket(alternate, null);
      }
      return;
    }
    if (alternate) {
      if (canContinueTransportRace()) {
        // The primary failed on its own. Its close above is part of the drop,
        // and the already-started alternate now owns the pending connection.
        openSocket(logger, null, {
          ...alternate,
          upgradeFailure: { code: event.code, source },
        });
        return;
      }
      closeUnusedRaceSocket(alternate, null);
    }
    // Hidden tab and the socket carried no live traffic (or never opened):
    // nothing in the background needs it. Wait for the tab to come back
    // instead of retrying where the browser throttles timers and the OS
    // suspends the network; the visibility handler reconnects right away and
    // the drop is reported then, with its visible downtime. An active stream
    // (recent frames) keeps retrying so a hidden tab still receives it.
    const streamRetryUntil = pendingDrop?.backgroundStreamRetryUntil ?? null;
    const backgroundNetworkBlocked =
      !visibleAtClose &&
      pendingDrop?.hiddenAtClose === true &&
      isBackgroundNetworkBlocked();
    if (backgroundNetworkBlocked && pendingDrop) {
      pendingDrop.backgroundNetworkBlocked = true;
    }
    const canRetryHiddenStream =
      streamRetryUntil !== null &&
      isOnline() &&
      closedAt < streamRetryUntil &&
      !backgroundNetworkBlocked;
    if (
      !visibleAtClose &&
      !canRetryHiddenStream &&
      (backgroundNetworkBlocked ||
        streamRetryUntil !== null ||
        socketOpenedAt === null ||
        activityRemainingMs <= 0)
    ) {
      reconnectHeldForVisibility = true;
      clearReconnectTimer();
      return;
    }
    // Browser reports offline after a retry already failed: pause retries until
    // the `online` event fires instead of burning all fast reconnect attempts
    // offline and logging exhaustion (prod 0ZQxdN_BQOI_GbQU 12-20 06:12: iOS
    // Safari burned attempts 2-6 in 46-107 ms each with onlineAtClose: false).
    if (!isOnline() && reconnectAttempts > 0) {
      reconnectPaused = true;
      clearReconnectTimer();
      return;
    }
    // Report the end of the fast retries once. A foreground tab can still
    // recover after a longer outage without waiting for another user action.
    if (reconnectAttempts >= MAX_FAST_RECONNECT_ATTEMPTS) {
      reconnectPaused = true;
      const retryWhileActive = isTabVisible() && isOnline();
      const refusal = reconnectExhaustionReported
        ? null
        : handshakeRefusalForDrop();
      if (refusal !== null) {
        reconnectExhaustionReported = true;
        logger.info(OperationalOutcome.WS_HANDSHAKE_ALTERED_BY_NETWORK, {
          requestId,
          firstDropRequestId: pendingDrop?.requestId ?? null,
          attempts: reconnectAttempts,
          handshakeRefusal: refusal.reason,
          refusedRequestId: refusal.requestId,
          failedHandshakesDuringDrop,
          noticeableDownMs: currentNoticeableDownMs(),
          nextRetryMs: retryWhileActive ? RECONNECT_COOLDOWN_MS : null,
        });
      }
      if (!reconnectExhaustionReported) {
        reconnectExhaustionReported = true;
        const reportedAt = Date.now();
        logger.error("[WS Client] Fast reconnect attempts exhausted", {
          requestId,
          firstDropRequestId: pendingDrop?.requestId ?? null,
          attempts: reconnectAttempts,
          lastCode: event.code,
          lastReason: event.reason.slice(0, 200),
          closedAtMs: pendingDrop?.closedAtMs ?? disconnectedAt,
          reportedAtMs: reportedAt,
          offlineMs:
            disconnectedAt === null ? null : reportedAt - disconnectedAt,
          lastWakeAtMs: pageLifecycle().lastWakeAt(),
          noticeableDownMs: currentNoticeableDownMs(),
          firstDropCode: pendingDrop?.code ?? null,
          failedHandshakesDuringDrop,
          firstFailedRetry,
          retryHandshakes: [...retryHandshakes],
          ...(raceFailures.length > 0 && { raceFailures: [...raceFailures] }),
          lastFailedRetryTransport: lastFailedRetryTransport(),
          lastFailedHandshakeRequestId,
          lastFailedHandshakeMs,
          lastFailedHandshakeCode,
          lastFailedHandshakeContext,
          handshakeContext: pendingDrop?.handshakeContext ?? null,
          httpAcrossClose: httpAcrossCloseEvidence(reportedAt),
          httpAfterClose: httpAfterCloseEvidence(),
          maxReconnectTimerOverrunMs,
          hiddenAtClose: pendingDrop?.hiddenAtClose ?? null,
          channelCount: channels.size,
          online: isOnline(),
          visible: isTabVisible(),
          nextRetryMs: retryWhileActive ? RECONNECT_COOLDOWN_MS : null,
        });
      }
      if (retryWhileActive) {
        scheduleReconnect(logger, RECONNECT_COOLDOWN_MS);
      }
      return;
    }
    // 1012 "Service Restart" on the first drop = a deploy moved this node out
    // of rotation (or restarted it): the peer is already serving, so come
    // back fast, with jitter so every tab does not reconnect in the same tick.
    // Events emitted during the gap are replayed on resubscribe (bounded
    // buffer); an older gap makes the channel refetch.
    // Otherwise exponential backoff: up to 2s, 4s, 8s, 16s, 30s after the
    // first try, each shortened at random so pages do not retry in step. The
    // line check cuts these waits short as soon as the hub answers.
    // Any close of a visible, online tab is retried at once too: the user is
    // looking at the page, and a cut connection (1006 from a carrier, NAT or
    // proxy) usually reconnects on the first try. pagehide cancels the retry
    // on an actual navigation.
    const fastClose = plannedRestart || (isTabVisible() && isOnline());
    const delay =
      switchedToEventStream ||
      streamHeld ||
      (fastClose && reconnectAttempts === 0)
        ? 100 + Math.floor(Math.random() * 400)
        : Math.min(1000 * Math.pow(2, reconnectAttempts), 30000) *
          (0.5 + Math.random() * 0.5);
    reconnectAttempts++;
    scheduleReconnect(logger, delay);
  };

  const checkHeartbeat = (now: number, givenUp?: GivenUpReason): void => {
    if (sharedWs !== ws || ws.readyState !== WS_OPEN || channels.size === 0) {
      return;
    }
    // A hub that talks without heartbeats never promised any.
    const sendsNoHeartbeat =
      lastBrowserHeartbeatAt === null && lastFrameAt !== null;
    if (
      !givenUp &&
      (sendsNoHeartbeat || now - lastHeardAt() < BROWSER_HEARTBEAT_DEADLINE_MS)
    ) {
      return;
    }
    // A broken tunnel can withhold the native close event too. Reuse outage
    // handling immediately so the replacement resubscribes from its cursor.
    const code = WS_BROWSER_HEARTBEAT_STALE_CODE;
    const reason = givenUp ?? BROWSER_HEARTBEAT_STALE_REASON;
    handleClose(
      { code, reason, wasClean: false },
      givenUp === undefined
        ? "heartbeat-deadline"
        : givenUp === RESUME_PROBE_STALE_REASON
          ? "resume-probe-deadline"
          : "subscription-deadline",
    );
    ws.close(code, reason);
  };

  const handshake: NonNullable<typeof pendingHandshake> = {
    requestId,
    startedAt: connectStartedAt,
    visibleAtStart: handshakeVisibleAtStart,
    timedOut: false,
    racedEventStream: false,
    streamingBody,
    edgeAnswered: race?.edgeAnswered ?? false,
    errorObserved: false,
    expire: (): void => {
      if (streamingBody) {
        // Its open event may be held back until the body ends: poll next.
        noteBufferedEventStream();
      }
      if (ws.readyState === WS_CONNECTING) {
        endOverdueAttempt(
          kind,
          HANDSHAKE_OVERDUE_CODE,
          HANDSHAKE_OVERDUE_REASON,
        );
        overdueAttempts.set(kind, {
          socket: ws,
          startedAt: connectStartedAt,
          resume: (): void => {
            overdueAttempts.delete(kind);
            own();
            handshake.timedOut = false;
            handshake.continued = true;
            pendingHandshake = handshake;
            refreshHandshakeDeadline();
          },
        });
      }
      handleClose(
        {
          code: HANDSHAKE_OVERDUE_CODE,
          reason: streamingBody
            ? HELD_STREAM_CLOSE_REASON
            : HANDSHAKE_OVERDUE_REASON,
          wasClean: false,
        },
        "handshake-deadline",
      );
      if (channels.size === 0 || pageUnloading || reconnectHeldForCookieLoss) {
        endOverdueAttempts();
      }
    },
    resumedFromBackgroundPark,
    continued: false,
    wakeVisibleMs: 0,
    wakeVisibleSince:
      resumedFromBackgroundPark && handshakeVisibleAtStart && isOnline()
        ? connectStartedAt
        : null,
    hiddenBeforeDeadlineAt: null,
  };
  own();
  pendingHandshake = handshake;
  refreshHandshakeDeadline();
  raceEventStreamAfterProof();

  const onOpen = (): void => {
    const openedOverdue =
      sharedWs !== ws && overdueAttempts.get(kind)?.socket === ws;
    if (openedOverdue) {
      // It was only slow. The attempt the page waits for now has lost.
      countLineLoss("connect-late-opened", moment);
      overdueAttempts.delete(kind);
      const waiting = sharedWs;
      clearReconnectTimer();
      clearVisibilityResumeTimer();
      clearEventStreamRace();
      if (transport === "websocket") {
        clearWsProbe();
        eventStreamSince = null;
      }
      transportMode = transport;
      // Install the new owner before the old close callback can run.
      own();
      try {
        waiting?.close(1000, TRANSPORT_RACE_CLOSE_REASON);
      } catch {
        /* already closing */
      }
    }
    if (sharedWs === ws) {
      endOverdueAttempts();
      if (transport === "websocket") {
        clearEventStreamRace("websocket");
      }
      if (race) {
        logger.info(OperationalOutcome.WS_EVENT_STREAM_FALLBACK, {
          reason: "edge-proven-transport-race",
          requestId,
          upgradeRequestId: race.upgradeRequestId,
          firstDropRequestId: race.firstDropRequestId,
          proofRequestId: race.proof.requestId,
          edgeRequestId: race.proof.edgeRequestId,
          edgeNode: race.proof.node,
          edgeStatus: race.proof.status,
          upgradeFailure: race.upgradeFailure,
          handshakeMs: Date.now() - connectStartedAt,
        });
      }
      if (!openedOverdue) {
        noteHiddenStreamAttempt(
          handshakeVisibleAtStart,
          Date.now() - connectStartedAt,
        );
      }
      pendingHandshake = null;
      refreshHandshakeDeadline();
      if (transport === "websocket") {
        failedWsHandshakes = 0;
        failedWsHandshakeIds.length = 0;
      } else {
        eventStreamSince ??= Date.now();
        if (pendingDrop?.readRecoveryProbed) {
          clearWsProbe();
        }
        scheduleWsProbe(logger);
      }
      handleOpen(
        logger,
        requestId,
        connectStartedAt,
        handshakeVisibleAtStart,
        openedOverdue,
      );
    }
  };
  ws.addEventListener("message", handleMessage);
  ws.addEventListener("error", () => {
    if (sharedWs === ws) {
      socketErrorPhase = openedAt === null ? "handshake" : "connected";
      socketErrorAt = Date.now();
      if (pendingHandshake) {
        pendingHandshake.errorObserved = true;
      }
      if (eventStreamRace?.primary === ws) {
        eventStreamRace.primaryErrorObserved = true;
      }
    }
  });
  ws.addEventListener("close", (event) => handleClose(event, "native-event"));
  if (ws.readyState === WS_OPEN) {
    onOpen();
  } else {
    ws.addEventListener("open", onOpen);
  }
}

function refreshHandshakeDeadline(
  expireOverdueBackground = false,
  expireAnyOverdue = false,
): void {
  if (handshakeTimer !== null) {
    clearTimeout(handshakeTimer);
    handshakeTimer = null;
  }
  const ws = sharedWs;
  const handshake = pendingHandshake;
  if (
    (eventStreamRace !== null || deferredRaceTimer !== null) &&
    ((eventStreamRace !== null && eventStreamRace.primary !== ws) ||
      !handshake ||
      !canContinueTransportRace())
  ) {
    clearEventStreamRace();
  }
  const visible = isTabVisible();
  const hiddenStreamDeadline = visible
    ? null
    : (pendingDrop?.backgroundStreamRetryUntil ?? null);
  if (
    !ws ||
    !handshake ||
    handshake.timedOut ||
    (!visible && hiddenStreamDeadline === null) ||
    !isOnline() ||
    pageUnloading
  ) {
    return;
  }
  // A background retry can still be connecting when the tab wakes. Apply
  // the wake deadline to it too, so it cannot block a fresh foreground retry
  // for the ordinary 15-second handshake budget.
  const firstWakeRetry =
    (pendingDrop !== null && !handshake.visibleAtStart) ||
    (reconnectHeldForVisibility &&
      lastFailedHandshakeContext?.visibleAtStart !== true);
  const firstDropRetry =
    pendingDrop !== null && failedHandshakesDuringDrop === 0;
  const timeout = limitForLine(
    handshake.continued
      ? ATTEMPT_LIFE_MS
      : (pendingDrop?.plannedRestart ||
            pendingDrop?.code === WS_SERVICE_RESTART_CODE) &&
          failedHandshakesDuringDrop === 0
        ? FIRST_RESTART_HANDSHAKE_MS
        : firstWakeRetry
          ? FIRST_WAKE_HANDSHAKE_MS
          : firstDropRetry
            ? FIRST_DROP_RETRY_HANDSHAKE_MS
            : HANDSHAKE_TIMEOUT_MS,
  );
  const budget =
    handshake.streamingBody && handshake.edgeAnswered
      ? Math.min(timeout, BUFFERED_STREAM_MIN_WAIT_MS)
      : timeout;
  // An active stream still needs replay while hidden. Bound its upgrade by
  // the existing wake budget and the time left in the stream's activity window.
  const deadline =
    hiddenStreamDeadline === null || handshake.continued
      ? handshake.startedAt + budget
      : Math.min(
          handshake.startedAt + FIRST_WAKE_HANDSHAKE_MS,
          hiddenStreamDeadline,
        );
  const expireIfPending = (): void => {
    handshakeTimer = null;
    // Not only a connecting socket: a suspended phone can close one without
    // ever delivering the event, and nothing else would release this attempt.
    if (
      sharedWs === ws &&
      ws.readyState !== WS_OPEN &&
      (isTabVisible() || hiddenStreamDeadline !== null) &&
      isOnline()
    ) {
      handshake.timedOut = true;
      handshake.expire();
    }
  };
  const remainingMs = deadline - Date.now();
  if (
    remainingMs <= 0 &&
    ((expireAnyOverdue && (visible || hiddenStreamDeadline !== null)) ||
      (expireOverdueBackground && visible && !handshake.visibleAtStart))
  ) {
    expireIfPending();
    return;
  }
  handshakeTimer = setTimeout(expireIfPending, Math.max(0, remainingMs));
}

/** What a delivery check found on one channel. */
export interface ChannelDeliveryCheck {
  /**
   * `answered`: the hub confirmed the channel on this socket. `socket-lost`:
   * it closed or was replaced before an answer. `not-open`: nothing to check.
   */
  readonly outcome: "answered" | "socket-lost" | "not-open";
  /** Names of the events that arrived between the question and the answer. */
  readonly deliveredEvents: readonly string[];
  /** False: the hub no longer holds every missed event, the owner reads. */
  readonly complete: boolean | null;
  readonly answerMs: number | null;
}

interface PendingDeliveryCheck {
  startedAt: number;
  deliveredEvents: string[];
  settle: (check: ChannelDeliveryCheck) => void;
}
const deliveryChecks = new Map<string, PendingDeliveryCheck[]>();

function settleDeliveryChecks(
  channel: string,
  outcome: "answered" | "socket-lost",
  complete: boolean | null,
): void {
  const checks = deliveryChecks.get(channel);
  deliveryChecks.delete(channel);
  for (const check of checks ?? []) {
    check.settle({
      outcome,
      deliveredEvents: check.deliveredEvents,
      complete,
      answerMs: outcome === "answered" ? Date.now() - check.startedAt : null,
    });
  }
}

/**
 * Prove that this channel still delivers, before the page waits for an event
 * on it. A phone can lose its connection without a close, and a page that
 * stays visible would only notice at the heartbeat deadline: a Stop or a new
 * answer then waited on a dead socket. Resubscribes from the last sequence
 * received, like a page that comes back: a live socket answers with whatever
 * was missed, and a silent one is replaced and resumes from the same cursor.
 */
export function confirmChannelDelivery(
  channel: string,
): Promise<ChannelDeliveryCheck> {
  const state = channels.get(channel);
  if (
    !state?.acked ||
    state.identityStale ||
    sharedWs?.readyState !== WS_OPEN ||
    pageUnloading ||
    !isTabVisible()
  ) {
    return Promise.resolve({
      outcome: "not-open",
      deliveredEvents: [],
      complete: null,
      answerMs: null,
    });
  }
  return new Promise((resolve) => {
    const waiting = deliveryChecks.get(channel) ?? [];
    waiting.push({
      startedAt: Date.now(),
      deliveredEvents: [],
      settle: resolve,
    });
    deliveryChecks.set(channel, waiting);
    if (!resumeProbe?.pendingChannels.has(channel)) {
      if (waiting.length === 1) {
        probeSocket(new Map([[channel, state]]));
      }
    } else {
      resumeProbe.early = false;
    }
  });
}

function clearResumeProbe(): void {
  if (resumeProbe) {
    clearTimeout(resumeProbe.timer);
    resumeProbe = null;
  }
}

function settleResumeProbeChannel(channel: string): void {
  const pendingChannels = resumeProbe?.pendingChannels;
  if (pendingChannels?.delete(channel) && pendingChannels.size === 0) {
    // Every remaining channel replied. A later wake can probe immediately.
    clearResumeProbe();
  }
}

/**
 * How long a resubscribe may stay unanswered: a few of this socket's slowest
 * subscribe round trips (never below the liveness tick), at most one hub
 * heartbeat gap, after which the socket would have proven itself anyway.
 */
export function resumeProbeDeadlineMs(
  slowestAckMs: number | null,
  heartbeatGapMs: number | null,
): number {
  const heartbeatBound = heartbeatGapMs ?? HEARTBEAT_PATIENCE_MS;
  const ackBound =
    slowestAckMs === null
      ? heartbeatBound
      : Math.max(RESUME_PROBE_FLOOR_MS, slowestAckMs * RESUME_PROBE_ACK_FACTOR);
  return Math.min(ackBound, heartbeatBound);
}

/**
 * The page came back (visible, pageshow, online, Page Lifecycle resume) with
 * a socket the browser still reports open. Android Chrome freezes hidden tabs
 * and can drop their socket without ever delivering a close, so the page
 * would wait on a dead socket while the answer finished on the server
 * (prod report 2026-12-05). Resubscribe every channel from its cursor: a live
 * socket answers at once with the missed events (or `complete: false`, which
 * refetches), and silence past the deadline replaces the socket, which
 * resubscribes from the same cursors.
 */
function probeSocketAfterResume(): void {
  if (resumeProbe === null) {
    probeSocket(channels);
  } else {
    resumeProbe.early = false;
  }
}

function probeSocket(
  targets: ReadonlyMap<string, ChannelState>,
  early = false,
): void {
  const ws = sharedWs;
  if (
    !ws ||
    ws.readyState !== WS_OPEN ||
    targets.size === 0 ||
    pageUnloading ||
    !isTabVisible()
  ) {
    return;
  }
  const askedAt = Date.now();
  // A probe of other channels still waiting: the new one restarts its clock.
  const pendingChannels = new Set(resumeProbe?.pendingChannels);
  clearResumeProbe();
  for (const [channel, state] of targets) {
    if ((early || state.acked) && !state.identityStale) {
      pendingChannels.add(channel);
      sendSubscribe(channel, state, "resume-probe");
    }
  }
  const timer = setTimeout(
    () => void replaceSilentSocket(ws, askedAt),
    // Early, only the hub's word replaces the socket: ask it in time even
    // when no answer on this connection was ever measured.
    resumeProbeDeadlineMs(
      slowestSubscribeAckMs ?? (early ? 0 : null),
      browserHeartbeatGapMs,
    ),
  );
  resumeProbe = { timer, pendingChannels, observedInbound: false, early };
}

/**
 * The socket did not answer in time. A stalled or slow line looks the same as
 * a dead socket, and replacing a healthy one only adds work to that line. So
 * the hub is asked over HTTP: a socket whose question never reached it is dead.
 * An answer without that word only shows that the line works, so the socket
 * then has a whole liveness tick to speak. Without an answer the socket gets one heartbeat interval,
 * in which both the answer and a heartbeat were due.
 *
 * An event stream asks in a request of its own, so the hub hears the question
 * even when the stream is dead. There the stream itself decides: a slow one
 * still delivers bytes, a dead one delivers none although the hub answers.
 */
async function replaceSilentSocket(
  ws: RealtimeSocket,
  askedAt: number,
): Promise<void> {
  const probe = resumeProbe;
  if (probe === null) {
    return;
  }
  const pause = (ms: number): Promise<void> =>
    new Promise((resolve) => {
      probe.timer = setTimeout(resolve, ms);
    });
  // Only messages actually received during this probe prove the socket. An
  // earlier frame can share the time of this wake at millisecond precision.
  const stillSilent = (): boolean =>
    resumeProbe === probe && sharedWs === ws && !probe.observedInbound;
  /** Waits until one pause ends on time, i.e. with nothing queued behind it. */
  const settleQueuedMessages = async (ms: number): Promise<void> => {
    let late = true;
    let waitMs = ms;
    while (late && stillSilent()) {
      const dueAt = Date.now() + waitMs;
      await pause(waitMs);
      late = Date.now() - dueAt > SILENCE_PROOF_LATE_MS;
      waitMs = Math.min(ms, SILENCE_PROOF_SETTLE_MS);
    }
  };
  /** Since when nothing arrived: bytes of an unfinished message count. */
  let quietSince = askedAt;
  const bytesArrived = (): boolean => {
    const readAt = ws.lastReadAt?.() ?? 0;
    if (readAt <= quietSince) {
      return false;
    }
    quietSince = readAt;
    return true;
  };
  // One replacement on proof, then patience: a single message larger than
  // the line carries in seconds would otherwise be cut off again and again.
  const proofCounts =
    silenceProvenAt === null ||
    askedAt - silenceProvenAt >= BROWSER_HEARTBEAT_DEADLINE_MS;
  let proven = false;
  while (
    stillSilent() &&
    !proven &&
    Date.now() < quietSince + HEARTBEAT_PATIENCE_MS
  ) {
    if (bytesArrived() && !probe.early) {
      // A large message on a slow line: it is alive, look again later.
      await pause(LIVENESS_TICK_MS);
      continue;
    }
    const remainingMs = quietSince + HEARTBEAT_PATIENCE_MS - Date.now();
    let settleMs = SILENCE_PROOF_SETTLE_MS;
    if (proofCounts) {
      const { answered, heardMsAgo } = await askHub(
        Math.min(LINE_CHECK_TIMEOUT_MS, remainingMs),
        sharedWsRequestId,
      );
      // Heard since the question: the connection works and is only slow.
      const questionNeverArrived =
        heardMsAgo !== null && heardMsAgo > Date.now() - askedAt;
      proven =
        answered &&
        (!probe.early ||
          questionNeverArrived ||
          (ws.lastReadAt !== undefined && quietSince === askedAt));
      if (answered && !questionNeverArrived) {
        settleMs += Math.max(0, askedAt + LIVENESS_TICK_MS - Date.now());
      }
    }
    if (probe.early && !proven) {
      if (resumeProbe === probe) {
        resumeProbe = null;
      }
      return;
    }
    if (stillSilent()) {
      await settleQueuedMessages(Math.min(settleMs, remainingMs));
    }
    // Bytes meanwhile: slow, not dead.
    proven &&= !bytesArrived();
  }
  const silent = stillSilent();
  if (resumeProbe === probe) {
    resumeProbe = null;
  }
  if (silent) {
    if (proven) {
      silenceProvenAt = Date.now();
    }
    const deadStream = proven && usesEventStream();
    checkSocketHeartbeat?.(Date.now(), RESUME_PROBE_STALE_REASON);
    if (deadStream && cancelWsProbe === null && lastLogger) {
      // The next stream would share the dead HTTP/2 connection until the
      // browser drops it. A WebSocket opens its own.
      probeWebSocketNow(lastLogger);
    }
  }
}

function runResyncHandlers(
  channel: string,
  logger: EndpointLogger,
  reason: "resume-reconcile" | "resume-reconcile-ack" | "before-first-ack",
  gapEndedAt?: number,
): void {
  const request: ChannelResyncRequest = {
    freshReadRequired: reason !== "resume-reconcile",
    ...(reason === "before-first-ack" && { beforeFirstAck: true }),
    ...(gapEndedAt !== undefined && { gapEndedAt }),
  };
  for (const handler of resyncHandlers.get(channel)?.keys() ?? []) {
    try {
      handler(request);
    } catch (error) {
      logger.error(
        "[WS Client] Resync handler threw",
        error instanceof Error ? error : String(error),
        { channel, reason },
      );
    }
  }
}

/**
 * The page is back after a trip long enough for Android to have frozen it
 * and killed its socket without a close (prod report 2026-12-06: the answer
 * finished on the server, the chat kept showing "Thinking..." until a manual
 * reload, in the tab and in the installed PWA). Never wait for the socket to
 * prove itself when a channel has a server snapshot. Its refetch starts at
 * once, and the fresh subscription's ack refetches the intervening updates.
 * Channels backed only by local data keep their cursors for replay.
 */
function reconcileChannelsAfterResume(): void {
  const now = Date.now();
  const hiddenMs = hiddenSinceAt === null ? 0 : now - hiddenSinceAt;
  const evidence =
    awayEvidence ?? (hiddenMs >= RESUME_RECONCILE_HIDDEN_MS ? "hidden" : null);
  if (!isTabVisible() || pageUnloading) {
    return;
  }
  hiddenSinceAt = null;
  awayEvidence = null;
  const logger = lastLogger;
  if (!evidence || !logger) {
    return;
  }
  const reconciled: string[] = [];
  for (const [channel, state] of channels) {
    const handlers = resyncHandlers.get(channel);
    if (
      !handlers?.size ||
      state.identityStale ||
      ![...handlers.values()].every((canReadServerSnapshot) =>
        canReadServerSnapshot(),
      )
    ) {
      continue;
    }
    state.lastSeq = null;
    resyncAfterAck.set(
      channel,
      sharedWs?.readyState === WS_OPEN ? sharedWs : null,
    );
    reconciled.push(channel);
    runResyncHandlers(channel, logger, "resume-reconcile");
  }
  if (reconciled.length === 0) {
    return;
  }
  // A probe still running from an earlier wake would skip these channels:
  // restart it so they resubscribe with the fresh cursor now.
  clearResumeProbe();
  logger.info("[WS Client] Resumed page requested channel snapshots", {
    evidence,
    hiddenMs,
    channelCount: reconciled.length,
    socketState: sharedWs?.readyState ?? null,
  });
}

function resumeReconnect(): void {
  if (reconnectHeldForCookieLoss) {
    if (readHandshakeContext().csrfCookieReadable !== true) {
      return;
    }
    reconnectHeldForCookieLoss = false;
  }
  // A visibility or resume event can arrive before throttled timers. Release
  // an already expired background upgrade so this wake can reconnect now.
  refreshHandshakeDeadline(true);
  reconcileChannelsAfterResume();
  probeSocketAfterResume();
  if (lastLogger) {
    // A hidden HTTP retry can still be connecting when the tab returns.
    probeAfterHttpReadFailure(lastLogger);
  }
  if (
    lastLogger &&
    channels.size > 0 &&
    !sharedWs &&
    !pageUnloading &&
    isTabVisible() &&
    isOnline()
  ) {
    ensureConnected(lastLogger);
  }
}

// Guard: this module is also loaded during SSR (TanStack/Vite), where `document`
// doesn't exist. Only register the listener in a real browser context.
if (typeof document !== "undefined") {
  pageLifecycle().onPageLifecycle("device-wake", (event) => {
    const sleep = event.sleep;
    if (sleep) {
      const recovery = subscriptionRecovery;
      if (recovery) {
        recovery.lastWakeDetection = sleep.detectedBy;
      }
      if (recovery && recovery.visibleSince !== null) {
        // A page that did not run could not take its answers. iOS freezes a
        // visible page while both clocks go on (prod 8DF6AKF4W5wllS8J: 45 s).
        recovery.visibleSince += Math.max(
          0,
          sleep.endedAt - Math.max(sleep.startedAt, recovery.visibleSince),
        );
      }
      absorbDeviceSleep(sleep);
    }
  });
  onBrowserEdgeResponse((response) => {
    if (response.status >= 200 && response.status < 300) {
      lastEdgeProof = response;
    }
    raceEventStream(response);
    noteHeldEventStream(response);
    retryAfterEdgeResponse(response.requestId);
  });
  addWindowListener("pagehide", () => {
    pageUnloading = true;
    endOverdueAttempts("pagehide");
    clearWsProbe();
    clearResumeProbe();
    clearSubscriptionRecovery();
    clearIdentityGrace();
    clearParkTimer();
    clearVisibilityResumeTimer();
    backgroundParkedAt = null;
    noticeableDownMs = currentNoticeableDownMs();
    noticeableSince = null;
    if (lastLogger) {
      // Report before the pending retry is cleared, so `retryScheduled` and
      // `reconnectDueInMs` show whether a retry was still due.
      reportDrop(lastLogger, "pagehide");
    }
    clearReconnectTimer();
    // The last frames of this page, while the socket still takes them.
    for (const leaving of leavingListeners) {
      leaving();
    }
    // Close before the document is frozen or discarded. The next pageshow
    // opens a fresh socket and replays gaps from the existing channel cursors.
    const socket = sharedWs;
    sharedWs = null;
    checkSocketHeartbeat = null;
    pendingHandshake = null;
    refreshHandshakeDeadline();
    openedAt = null;
    lastFrameAt = null;
    lastApplicationEventAt = null;
    reopenedBy = "pagehide";
    socket?.close(1000, "pagehide");
  });
  addWindowListener("pageshow", (event) => {
    pageUnloading = false;
    updateDropVisibility();
    refreshHandshakeDeadline();
    if ("persisted" in event && event.persisted) {
      lastPageCacheRestoreAt = Date.now();
      awayEvidence = "page-cache";
      // BFCache restore (back_forward): give the browser a brief beat to wake
      // its network stack so the first /ws handshake does not race into a 100ms
      // 1006 close.
      setTimeout(resumeReconnect, 150);
    } else {
      resumeReconnect();
    }
  });
  addDocumentListener("visibilitychange", () => {
    lastVisibilityChangeAt = Date.now();
    const connecting = pendingHandshake;
    if (
      connecting !== null &&
      !isTabVisible() &&
      connecting.visibleAtStart &&
      !connecting.timedOut &&
      connecting.hiddenBeforeDeadlineAt === null &&
      lastVisibilityChangeAt - connecting.startedAt < FIRST_WAKE_HANDSHAKE_MS
    ) {
      connecting.hiddenBeforeDeadlineAt = lastVisibilityChangeAt;
    }
    updateDropVisibility();
    updateSubscriptionRecoveryVisibility();
    refreshHandshakeDeadline();
    if (isTabVisible()) {
      clearParkTimer();
      if (
        (backgroundParkedAt !== null || reconnectHeldForVisibility) &&
        !sharedWs &&
        channels.size > 0 &&
        !pageUnloading &&
        isOnline()
      ) {
        // Give mobile / desktop OS network stacks a brief beat to resume
        // after waking a background-parked or visibility-held tab so the
        // first /ws upgrade does not race into a 0-6ms 1006 abort or 15s
        // stale-socket hang.
        clearVisibilityResumeTimer();
        visibilityResumeTimer = setTimeout(() => {
          visibilityResumeTimer = null;
          resumeReconnect();
        }, VISIBILITY_RESUME_SETTLE_MS);
      } else {
        resumeReconnect();
      }
    } else {
      hiddenSinceAt ??= Date.now();
      clearResumeProbe();
      clearVisibilityResumeTimer();
      if (!holdIdleParkRecovery()) {
        scheduleBackgroundPark();
      }
    }
  });
  addWindowListener("online", () => {
    lastNetworkChangeAt = Date.now();
    updateDropVisibility();
    refreshHandshakeDeadline();
    resumeReconnect();
  });
  addWindowListener("pointerdown", reconnectForUser);
  addWindowListener("keydown", reconnectForUser);
  // Page Lifecycle: a frozen page (Android Chrome background tab) resumes
  // without a visibilitychange when it was already visible again.
  addDocumentListener("resume", () => {
    resumeReconnect();
  });
  addDocumentListener("freeze", () => {
    clearEventStreamRace();
    awayEvidence = "frozen";
  });
  addWindowListener("offline", () => {
    awayEvidence = "offline";
    lastNetworkChangeAt = Date.now();
    if (pendingDrop !== null) {
      pendingDrop.sawOfflineDuringDrop = true;
    }
    updateDropVisibility();
    refreshHandshakeDeadline();
  });
}

function ensureConnected(logger: EndpointLogger): void {
  if (reconnectHeldForCookieLoss) {
    if (readHandshakeContext().csrfCookieReadable !== true) {
      return;
    }
    reconnectHeldForCookieLoss = false;
  }
  // A new subscription resets the pause (e.g. user navigated to a new view)
  // so a fresh connect attempt is made with potentially refreshed cookies.
  if (reconnectPaused) {
    reconnectPaused = false;
    reconnectAttempts = 0;
  }
  if (
    !sharedWs ||
    sharedWs.readyState === WS_CLOSED ||
    sharedWs.readyState === WS_CLOSING
  ) {
    connect(logger);
  }
}

function getOrCreateChannel(
  channel: string,
  locale: CountryLanguage,
  logger: EndpointLogger,
  subscribeSource: ChannelState["subscribeSource"],
  descriptor?: WsChannelDescriptor,
  refreshGuestIdentity = false,
  resumeFromSeq?: number,
  canReadServerSnapshot?: () => boolean,
  dataReadTime?: ChannelDataReadTime,
): ChannelState {
  const existing = channels.get(channel);
  if (existing) {
    existing.canReadServerSnapshot ??= canReadServerSnapshot;
    // Backfill the descriptor if a later subscriber supplies one (e.g. a
    // preWarm without descriptor followed by the real endpoint subscription).
    if (descriptor && !existing.descriptor) {
      existing.descriptor = descriptor;
    }
    const addedGuestRefresh =
      refreshGuestIdentity && !existing.refreshGuestIdentity;
    existing.refreshGuestIdentity ||= refreshGuestIdentity;
    // Opened ahead of its data (pre-warm): what arrived so far had no reader.
    const addedReadTime =
      dataReadTime !== undefined && existing.listeners.size === 0;
    if (addedReadTime) {
      existing.dataRead = { time: dataReadTime, id: ++nextReadCheckId };
    }
    if (existing.identityStale || addedGuestRefresh || addedReadTime) {
      // A widget re-subscribed after the identity change: it is live again.
      const trigger = existing.identityStale ? "reconnect" : undefined;
      existing.identityStale = false;
      sendSubscribe(channel, existing, trigger);
    }
    return existing;
  }

  const state: ChannelState = {
    listeners: new Map(),
    locale,
    subscribeSource,
    descriptor,
    // A channel reopened by a subscriber whose cached data stopped at this
    // seq: subscribe with `since` so the server replays the gap (or answers
    // incomplete and the resync handlers refetch).
    lastSeq: resumeFromSeq ?? null,
    dataRead:
      resumeFromSeq === undefined && dataReadTime !== undefined
        ? { time: dataReadTime, id: ++nextReadCheckId }
        : undefined,
    acked: false,
    identityStale: false,
    requestedAt: Date.now(),
    firstAckDelayed: false,
    refreshGuestIdentity,
    canReadServerSnapshot,
    isPresenceOnly: false,
  };
  channels.set(channel, state);

  ensureConnected(logger);
  sendSubscribe(channel, state);
  return state;
}

function addListener(
  state: ChannelState,
  event: string,
  handler: WireHandler,
  channel: string,
): () => void {
  let handlers = state.listeners.get(event);
  if (!handlers) {
    handlers = new Set();
    state.listeners.set(event, handlers);
  }
  handlers.add(handler);
  for (const check of readinessListeners) {
    check(channel);
  }

  return (): void => {
    handlers.delete(handler);
    if (handlers.size === 0) {
      state.listeners.delete(event);
    }
    if (state.listeners.size === 0) {
      channels.delete(channel);
      if (channels.size === 0) {
        clearEventStreamRace();
        endOverdueAttempts();
      }
      resyncAfterAck.delete(channel);
      settleResumeProbeChannel(channel);
      settleReconnectedSubscription(channel, false);
      sendToServer({ type: "unsubscribe", channel });
    }
  };
}

/**
 * Subscribe to a WS channel. Returns an unsubscribe function that removes the
 * handler and, when the channel has no handlers left, unsubscribes server-side.
 * The caller can use the endpoint's inferred envelope type or type only the
 * fields its listener reads.
 */
export function subscribeToChannel<T extends WireEvent = WsWireMessage["data"]>(
  channel: string,
  event: string,
  handler: EventHandler<T>,
  /**
   * The server could not replay everything that was missed: read the data
   * again. Required, or the page goes on with a hole in it (prod
   * K9PwsKzxadTxwNmr). A channel without data: joinChannel.
   */
  onGap: ChannelResyncHandler,
  locale: CountryLanguage,
  logger: EndpointLogger,
  descriptor?: WsChannelDescriptor,
  refreshGuestIdentity = false,
  /**
   * Last seq the caller's data already contains, from an earlier subscription
   * of this channel. Used only when the channel is not open yet: the server
   * replays what was published since. Omit when the data was fetched fresh.
   */
  resumeFromSeq?: number,
  /**
   * The caller can read this channel's data over HTTP: a long replay is then
   * answered with a read instead (REPLAY_READ_INSTEAD_ABOVE_EVENTS).
   */
  canReadServerSnapshot?: () => boolean,
  /**
   * When the caller's data was read. The server then says whether anything
   * happened since; if so the resync handlers read again.
   */
  dataReadTime?: ChannelDataReadTime,
): () => void {
  const state = getOrCreateChannel(
    channel,
    locale,
    logger,
    "listener",
    descriptor,
    refreshGuestIdentity,
    resumeFromSeq,
    canReadServerSnapshot,
    dataReadTime,
  );
  state.isPresenceOnly = false;
  const stopResync = onChannelResync(channel, onGap, canReadServerSnapshot);
  const removeListener = addListener(state, event, handler, channel);
  return (): void => {
    stopResync();
    removeListener();
  };
}

/**
 * Be in a channel without reading from it: the server only looks whether this
 * page is there. Nothing can be missed, so no replay is asked for.
 */
export function joinChannel(
  channel: string,
  locale: CountryLanguage,
  logger: EndpointLogger,
  refreshGuestIdentity: boolean,
): () => void {
  const isOpen = channels.has(channel);
  const state = getOrCreateChannel(
    channel,
    locale,
    logger,
    "listener",
    undefined,
    refreshGuestIdentity,
  );
  if (!isOpen) {
    state.isPresenceOnly = true;
  }
  return addListener(state, "__joined__", () => undefined, channel);
}

/**
 * Last replay seq delivered on an open channel (null = closed or nothing seen
 * yet). Read it before unsubscribing to resume the channel later.
 */
export function getChannelCursor(channel: string): number | null {
  return channels.get(channel)?.lastSeq ?? null;
}

/** A mounted listener (not only a pre-warm) handles events of this channel. */
export function hasChannelListener(channel: string): boolean {
  const state = channels.get(channel);
  if (!state) {
    return false;
  }
  for (const handlers of state.listeners.values()) {
    if (handlers.size > 0) {
      return true;
    }
  }
  return false;
}

/**
 * How events of `channel` reach this page right now: socket state, the
 * server's subscribe acknowledgement and how long the socket was silent. A
 * missed event (cancel stream-finished) is reported with this so a dead
 * socket, a channel the server never confirmed and a quiet open socket tell
 * apart.
 */
export function describeChannelDelivery(channel: string): {
  socketOpen: boolean;
  transport: RealtimeTransport;
  disconnectedForMs: number | null;
  /** Without heartbeats, which prove the socket but carry nothing. */
  lastFrameAgeMs: number | null;
  lastHeartbeatAgeMs: number | null;
  lastApplicationEventAgeMs: number | null;
  channelAcked: boolean | null;
  channelIdentityStale: boolean | null;
  channelCursor: number | null;
  channelListening: boolean;
} {
  const now = Date.now();
  const state = channels.get(channel);
  return {
    socketOpen: sharedWs?.readyState === WS_OPEN,
    transport: describeRealtimeTransport().transport,
    disconnectedForMs:
      disconnectedAt === null ? null : Math.max(0, now - disconnectedAt),
    lastFrameAgeMs:
      lastFrameAt === null ? null : Math.max(0, now - lastFrameAt),
    lastHeartbeatAgeMs:
      lastHeartbeatAt === null ? null : Math.max(0, now - lastHeartbeatAt),
    lastApplicationEventAgeMs:
      lastApplicationEventAt === null
        ? null
        : Math.max(0, now - lastApplicationEventAt),
    channelAcked: state ? state.acked : null,
    channelIdentityStale: state ? state.identityStale : null,
    channelCursor: state?.lastSeq ?? null,
    channelListening: hasChannelListener(channel),
  };
}

/** The socket used a newer guest cookie than the page's rendered identity. */
export function onGuestSocketIdentityChange(handler: () => void): () => void {
  guestIdentityChangeHandlers.add(handler);
  return (): void => {
    guestIdentityChangeHandlers.delete(handler);
  };
}

/**
 * Pre-warm a WS channel so the socket is established (and the subscription sent)
 * before handlers are added — e.g. just before a stream POST so the first events
 * are not delayed by connection setup. Idempotent.
 */
export function preWarmChannel(
  channel: string,
  locale: CountryLanguage,
  logger: EndpointLogger,
  descriptor?: WsChannelDescriptor,
): void {
  lastPreWarmAt = Date.now();
  getOrCreateChannel(channel, locale, logger, "prewarm", descriptor);
  ensureConnected(logger);
  // The answer to this request arrives only as events on this channel.
  void confirmChannelDelivery(channel);
}

/**
 * Register a handler for incomplete replay. The owner of the channel's data
 * refetches it when the server could not deliver all missed events.
 * Returns the unregister function.
 */
export function onChannelResync(
  channel: string,
  handler: ChannelResyncHandler,
  canReadServerSnapshot: () => boolean = () => true,
): () => void {
  let handlers = resyncHandlers.get(channel);
  if (!handlers) {
    handlers = new Map();
    resyncHandlers.set(channel, handlers);
  }
  handlers.set(handler, canReadServerSnapshot);
  return (): void => {
    handlers.delete(handler);
    if (handlers.size === 0 && resyncHandlers.get(channel) === handlers) {
      resyncHandlers.delete(channel);
    }
  };
}

/**
 * The tab's identity changed (login, signup or logout in another tab). The
 * socket's identity is fixed at upgrade from the cookies of that moment, so
 * user-scoped channels of the new identity would be denied on it: replace the
 * socket. The widgets re-subscribe for the new identity as their user prop
 * changes; channels from before the switch that are still mounted after a
 * short grace period resubscribe too (with `since`, so shared channels keep a
 * gap-free stream). Without a socket, mark the channels for the next
 * connection. If the socket is paused after cookie loss, resume it as soon
 * as the recovered session cookies are readable and the tab can connect.
 */
export function reconnectForIdentityChange(logger: EndpointLogger): void {
  // Their identity is the one the cookies had when they started.
  endOverdueAttempts("identity-changed");
  clearWsProbe();
  clearVisibilityResumeTimer();
  clearSubscriptionRecovery();
  clearIdentityGrace();
  backgroundParkedAt = null;
  const old = sharedWs;
  if (!old) {
    for (const state of channels.values()) {
      state.identityStale = true;
    }
    if (reconnectHeldForCookieLoss) {
      // A server-confirmed identity recovery can arrive over HTTP while
      // the socket is parked. Resume existing subscriptions without waiting
      // for an unrelated visibility or subscription event.
      resumeReconnect();
    }
    return;
  }
  reconnectHeldForCookieLoss = false;
  reopenedBy = "identity-changed";
  sharedWs = null;
  checkSocketHeartbeat = null;
  pendingHandshake = null;
  refreshHandshakeDeadline();
  openedAt = null;
  lastFrameAt = null;
  lastApplicationEventAt = null;
  reconnectAttempts = 0;
  reconnectPaused = false;
  try {
    old.close(WS_IDENTITY_CHANGED_CODE, "identity-changed");
  } catch {
    /* already closing */
  }
  for (const state of channels.values()) {
    state.identityStale = true;
  }
  if (channels.size > 0) {
    connect(logger);
  }
}
