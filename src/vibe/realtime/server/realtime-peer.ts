/**
 * What the hub needs from a browser connection, whatever carries it: a Bun
 * ServerWebSocket (`/ws`) or an HTTP event stream (`/ws/events`, the fallback
 * for visitors whose path blocks the WebSocket upgrade). Channel sets, the
 * client registry, the deploy drain, account rechecks and public-folder
 * revocation all work on this surface, so both transports behave alike.
 */

import type { LineMoment } from "../../logger/line-names";
import type { LineCheckAnswer } from "../core/event-stream";
import type { WsConnectionData } from "../core/types";
import type { WaitingSubscribe } from "./pending-subscribes";
import type { WsAuth } from "./ws-channel-auth";

/** Connection data of a hub client (proxied HMR sockets carry `proxyWs`). */
export interface WsConnectionDataWithProxy extends WsConnectionData {
  socketAuthSource?: WsAuth["source"];
  /** The session behind the connection; rechecked on every heartbeat. */
  sessionId?: string;
  guestIdentityRefreshSent?: boolean;
  securityIp?: string | null;
  browserHandshake?: boolean;
  edgeLastLane?: boolean;
  transportPeerPort?: number;
  /** When in the page's life it opened this connection, as the page says. */
  lineMoment?: LineMoment;
  upgradeEvidence?: {
    documentBuildId: string | null;
    ingressRequestId: string | null;
    previousSocketRequestId: string | null;
    initialChannelRequested: boolean;
    clientRetried: boolean;
    originRelation: string;
  };
  deniedSubscriptions?: number;
  replayWriteReports?: number;
  /** What was still unanswered when the page last repeated a subscribe. */
  waitingSubscribes?: WaitingSubscribe[];
  proxyWs?: WebSocket;
  /** A line check asked over a socket: gets this answer, then the page closes it. */
  lineCheckAnswer?: LineCheckAnswer;
  /** Set on `/ws/events` peers: the connection is an HTTP event stream. */
  eventStream?: boolean;
}

/** Bun's ServerWebSocket<WsConnectionDataWithProxy> satisfies this. */
export interface RealtimePeer {
  readonly data: WsConnectionDataWithProxy;
  /** RFC 6455 ready states: 0 connecting, 1 open, 2 closing, 3 closed. */
  readonly readyState: number;
  /** Bytes written (> 0), queued under backpressure (-1) or dropped (0). */
  send(payload: string): number;
  close(code?: number, reason?: string): void;
  terminate(): void;
  getBufferedAmount(): number;
}
