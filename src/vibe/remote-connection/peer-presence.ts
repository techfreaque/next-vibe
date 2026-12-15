/**
 * Peer presence: is a reverse-ws peer's connector socket open on this hub?
 *
 * A peer we reach over reverse-ws (remote_connections.transport_mode) has no
 * address we can dial: every request rides the socket IT holds to our hub, and
 * the hub does not replay a request published while no socket listens. So a
 * request sent to an absent peer is lost without a trace, and its caller waits
 * for a result that can never come (prod 2026-12-04..15: 46 parked AI runs).
 *
 * The WS server records each connector socket in remote_peer_sockets (any HA
 * node: the DB is shared), refreshes it on every heartbeat tick and deletes it
 * on close. A row is live while its last inbound frame is inside the window
 * after which the server itself closes a silent socket (ws-keepalive), plus one
 * tick of write lag; a row a crashed node left behind ages out the same way.
 *
 * Which peer a socket serves: the connector sends its own user id on its
 * instance (= remote_user_id of our row for it). Connectors that predate that
 * parameter cannot be told apart, so while one is connected for the account
 * the answer is "unknown" and the dispatch goes out as before. Only a proven
 * absence ("offline") refuses a dispatch.
 */

import "server-only";

import { and, eq, lt } from "drizzle-orm";

import { db } from "../database";
import type { EndpointLogger } from "../logger/types";
import type { WsConnectionData } from "../realtime/core/types";
import {
  WS_IDLE_TIMEOUT_SECONDS,
  WS_PING_INTERVAL_MS,
} from "../realtime/server/ws-keepalive";
import { remotePeerSockets, type TransportMode } from "./db";

/** Socket silence after which the server closes it, plus one write tick. */
export const PEER_SOCKET_LIVE_WINDOW_MS =
  WS_IDLE_TIMEOUT_SECONDS * 1000 + WS_PING_INTERVAL_MS;

export type PeerPresenceState = "live" | "offline" | "unknown";

export type PeerPresence = {
  state: PeerPresenceState;
  /**
   * Why: a live socket for this peer, none at all for the account, only
   * sockets of the account's other peers, unidentified (older) connectors, a
   * transport that does not ride a socket, a connection that is no longer
   * active, or a failed lookup.
   */
  reason:
    | "peer-socket-live"
    | "no-socket"
    | "other-peers-only"
    | "unidentified-connector"
    | "not-reverse-ws"
    | "connection-inactive"
    | "lookup-failed";
  /** Live connector sockets of the account on this hub. */
  liveSockets: number;
  /** Age of the newest frame on this peer's socket(s); null when none. */
  lastSeenAgeMs: number | null;
};

export interface PeerSocketRow {
  peerUserId: string | null;
  lastSeenAt: Date;
}

/**
 * Pure classification of the account's connector sockets for one peer.
 * `remoteUserId` null (a row from before the handshake learned it) can only
 * be matched by "any socket at all".
 */
export function classifyPeerPresence(
  sockets: readonly PeerSocketRow[],
  remoteUserId: string | null,
  now: number,
): PeerPresence {
  const live = sockets.filter(
    (socket) => now - socket.lastSeenAt.getTime() < PEER_SOCKET_LIVE_WINDOW_MS,
  );
  const matching = live.filter(
    (socket) => remoteUserId !== null && socket.peerUserId === remoteUserId,
  );
  const newestMatchMs = matching.reduce<number | null>(
    (newest, socket) =>
      newest === null || socket.lastSeenAt.getTime() > newest
        ? socket.lastSeenAt.getTime()
        : newest,
    null,
  );
  const lastSeenAgeMs = newestMatchMs === null ? null : now - newestMatchMs;
  if (matching.length > 0) {
    return {
      state: "live",
      reason: "peer-socket-live",
      liveSockets: live.length,
      lastSeenAgeMs,
    };
  }
  if (live.length === 0) {
    return {
      state: "offline",
      reason: "no-socket",
      liveSockets: 0,
      lastSeenAgeMs: null,
    };
  }
  const unidentified = live.some(
    (socket) => socket.peerUserId === null || remoteUserId === null,
  );
  return unidentified
    ? {
        state: "unknown",
        reason: "unidentified-connector",
        liveSockets: live.length,
        lastSeenAgeMs: null,
      }
    : {
        state: "offline",
        reason: "other-peers-only",
        liveSockets: live.length,
        lastSeenAgeMs: null,
      };
}

export class PeerPresenceRepository {
  /**
   * Presence of the peer behind one of `userId`'s connections. Never
   * "offline" on doubt: a failed lookup or a socket-free transport answers
   * "unknown".
   */
  static async resolve(params: {
    userId: string;
    transportMode: TransportMode;
    remoteUserId: string | null;
    logger: EndpointLogger;
  }): Promise<PeerPresence> {
    const { userId, transportMode, remoteUserId, logger } = params;
    if (transportMode !== "reverse-ws") {
      return {
        state: "unknown",
        reason: "not-reverse-ws",
        liveSockets: 0,
        lastSeenAgeMs: null,
      };
    }
    try {
      const sockets = await db
        .select({
          peerUserId: remotePeerSockets.peerUserId,
          lastSeenAt: remotePeerSockets.lastSeenAt,
        })
        .from(remotePeerSockets)
        .where(eq(remotePeerSockets.userId, userId));
      return classifyPeerPresence(sockets, remoteUserId, Date.now());
    } catch (error) {
      logger.warn("[PeerPresence] Connector socket lookup failed", {
        error: error instanceof Error ? error.message : String(error),
      });
      return {
        state: "unknown",
        reason: "lookup-failed",
        liveSockets: 0,
        lastSeenAgeMs: null,
      };
    }
  }
}

/* ── WS server side ──────────────────────────────────────────────────────── */

/** Open-row inserts in flight, so a fast close deletes after the insert. */
const pendingInserts = new WeakMap<WsConnectionData, Promise<void>>();

function connectorOwnerId(data: WsConnectionData): string | null {
  if (!data.connectorInstanceId || data.user.isPublic) {
    return null;
  }
  return data.user.id;
}

/** A connector socket opened on this hub: record it. Fire-and-forget. */
export function recordPeerSocketOpen(
  data: WsConnectionData,
  logger: EndpointLogger,
): void {
  const userId = connectorOwnerId(data);
  if (userId === null) {
    return;
  }
  const id = crypto.randomUUID();
  data.connectorPresenceId = id;
  const inserted = db
    .insert(remotePeerSockets)
    .values({
      id,
      userId,
      peerUserId: data.connectorPeerUserId ?? null,
      connectorInstanceId: data.connectorInstanceId ?? null,
      connectedAt: new Date(data.connectedAt),
      lastSeenAt: new Date(data.lastInboundAt),
    })
    .then((): undefined => undefined)
    .catch((error: Error): void => {
      logger.warn("[PeerPresence] Failed to record connector socket", {
        connectorInstanceId: data.connectorInstanceId,
        error: error.message,
      });
    });
  pendingInserts.set(data, inserted);
}

/**
 * Heartbeat tick: refresh every open connector socket's last inbound frame
 * and drop rows past the live window (sockets of a node that died without
 * closing them). Fire-and-forget.
 */
export function touchPeerSockets(
  sockets: Iterable<WsConnectionData>,
  logger: EndpointLogger,
): void {
  const updates: Promise<void>[] = [];
  for (const data of sockets) {
    const id = data.connectorPresenceId;
    const userId = connectorOwnerId(data);
    if (!id || userId === null) {
      continue;
    }
    // Upsert, not update: a socket whose open insert failed (fire-and-forget)
    // would otherwise read as "offline" while it is connected; the next
    // heartbeat records it.
    const lastSeenAt = new Date(data.lastInboundAt);
    updates.push(
      db
        .insert(remotePeerSockets)
        .values({
          id,
          userId,
          peerUserId: data.connectorPeerUserId ?? null,
          connectorInstanceId: data.connectorInstanceId ?? null,
          connectedAt: new Date(data.connectedAt),
          lastSeenAt,
        })
        .onConflictDoUpdate({
          target: remotePeerSockets.id,
          set: { lastSeenAt },
        })
        .then((): undefined => undefined),
    );
  }
  if (updates.length === 0) {
    return;
  }
  void Promise.all(updates)
    .then(() =>
      db
        .delete(remotePeerSockets)
        .where(
          lt(
            remotePeerSockets.lastSeenAt,
            new Date(Date.now() - PEER_SOCKET_LIVE_WINDOW_MS),
          ),
        ),
    )
    .then((): undefined => undefined)
    .catch((error: Error): void => {
      logger.warn("[PeerPresence] Failed to refresh connector sockets", {
        sockets: updates.length,
        error: error.message,
      });
    });
}

/** A connector socket closed: forget it. Fire-and-forget. */
export function recordPeerSocketClose(
  data: WsConnectionData,
  logger: EndpointLogger,
): void {
  const id = data.connectorPresenceId;
  const userId = connectorOwnerId(data);
  if (!id || userId === null) {
    return;
  }
  data.connectorPresenceId = undefined;
  const inserted = pendingInserts.get(data) ?? Promise.resolve();
  pendingInserts.delete(data);
  void inserted
    .then(() =>
      db
        .delete(remotePeerSockets)
        .where(
          and(
            eq(remotePeerSockets.id, id),
            eq(remotePeerSockets.userId, userId),
          ),
        ),
    )
    .then((): undefined => undefined)
    .catch((error: Error): void => {
      logger.warn("[PeerPresence] Failed to clear connector socket", {
        connectorInstanceId: data.connectorInstanceId,
        error: error.message,
      });
    });
}
