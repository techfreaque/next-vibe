/**
 * One-word cause for a WebSocket outage, attached to every client drop
 * report. Each error-log pass used to re-derive it by hand from a dozen
 * fields (hiddenAtClose, timer overrun, visibility and network timing);
 * the classification makes each occurrence explain itself.
 */

import type { LifecycleReason } from "../../logger/page-lifecycle";
import type { WsDropCause } from "../core/drop-side";
import { WS_LOGIN_ENDED_CODE } from "../core/types";

/** Close code our server sends when it drains for a deploy or restart. */
export const WS_SERVICE_RESTART_CODE = 1012;

/** The browser replaced a socket whose negotiated heartbeat went silent. */
export const WS_BROWSER_HEARTBEAT_STALE_CODE = 4004;

/** RFC 6455 uses 1005 locally when a Close frame carries no status. */
const WS_CLOSE_WITHOUT_STATUS = 1005;

/** A reconnect timer firing this late means the tab or device was suspended. */
const SUSPENDED_TIMER_OVERRUN_MS = 10_000;
/** A close this soon after a network change is attributed to the change. */
const NETWORK_CHANGE_WINDOW_MS = 15_000;
/** A close this soon after the tab became visible was detected on resume. */
const RESUME_WINDOW_MS = 3_000;

/** The page gave up a connection that worked but did not answer its question. */
export const WS_UNRESTORED_REASON = "subscriptions-unrestored";

/** The page gave up a connection whose question never reached the hub. */
export const WS_NOT_ARRIVED_REASON = "subscriptions-not-arrived";

/** The event stream names the status our server answered with. */
const REFUSED_BY_US = /-http-(?:404|429|5\d\d)$/;

export interface WsDropEvidence {
  code: number;
  reason?: string;
  plannedRestart?: boolean;
  resumedFromBackgroundPark?: boolean;
  handshakeTimedOut?: boolean;
  wasClean: boolean;
  online: boolean;
  hiddenAtClose: boolean;
  /** null = the socket never opened */
  connectedForMs: number | null;
  msSinceVisibilityChange: number | null;
  msSinceNetworkChange: number | null;
  maxReconnectTimerOverrunMs: number;
  /**
   * What the page lifecycle (`logger/page-lifecycle.ts`) says caused the
   * close: a device sleep or a frozen page makes it "device-suspended".
   */
  lifecycleReason?: LifecycleReason | null;
}

export function classifyWsDrop(drop: WsDropEvidence): WsDropCause {
  if (drop.code === WS_SERVICE_RESTART_CODE || drop.plannedRestart) {
    return "server-restart";
  }
  if (drop.code === WS_LOGIN_ENDED_CODE && drop.wasClean) {
    return "login-ended";
  }
  // The hub sends 4002 when its inbound heartbeat deadline expires. The
  // browser can receive that frame even if the closing handshake fails.
  if (drop.code === 4002) {
    return "heartbeat-timeout";
  }
  if (drop.code === WS_BROWSER_HEARTBEAT_STALE_CODE) {
    return drop.reason === WS_UNRESTORED_REASON
      ? "subscriptions-unanswered"
      : "heartbeat-silent";
  }
  if (REFUSED_BY_US.test(drop.reason ?? "")) {
    return "server-refused";
  }
  if (drop.connectedForMs === null) {
    if (drop.code === WS_CLOSE_WITHOUT_STATUS && !drop.handshakeTimedOut) {
      return "handshake-close-without-status";
    }
    if (drop.resumedFromBackgroundPark) {
      return drop.handshakeTimedOut
        ? "resume-handshake-timeout"
        : "resume-handshake-failed";
    }
    return drop.handshakeTimedOut ? "handshake-timeout" : "handshake-failed";
  }
  if (!drop.online) {
    return "browser-offline";
  }
  if (
    drop.msSinceNetworkChange !== null &&
    drop.msSinceNetworkChange < NETWORK_CHANGE_WINDOW_MS
  ) {
    return "network-change";
  }
  if (drop.hiddenAtClose) {
    // Hidden tabs get throttled or frozen (mobile background, laptop lid):
    // the browser stops answering pings and the server closes the socket.
    return drop.maxReconnectTimerOverrunMs >= SUSPENDED_TIMER_OVERRUN_MS
      ? "background-suspended"
      : "background-tab";
  }
  if (
    drop.msSinceVisibilityChange !== null &&
    drop.msSinceVisibilityChange < RESUME_WINDOW_MS
  ) {
    // The socket died while the tab was hidden; the browser only surfaced
    // the close once the tab came back.
    return "detected-on-resume";
  }
  if (
    drop.lifecycleReason === "device-sleep" ||
    drop.lifecycleReason === "frozen"
  ) {
    // Visible, but the device slept or froze the page: no pongs, so the
    // server closed the socket, and the browser surfaced it on wake.
    return "device-suspended";
  }
  if (drop.wasClean && drop.code === 1001) {
    return "going-away";
  }
  if (drop.code === WS_CLOSE_WITHOUT_STATUS) {
    return "close-without-status";
  }
  if (drop.wasClean) {
    return "server-close";
  }
  // Visible, online, no recent network or visibility change: a real
  // mid-session cut (edge, proxy, NAT timeout or server stall).
  return "silent-drop";
}
