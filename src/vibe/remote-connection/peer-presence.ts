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
 * node: the DB is shared), refreshes it on every heartbeat tick and marks it
 * closed on close. A row is live while it is open and its last inbound frame
 * is inside the window after which the server itself closes a silent socket
 * (ws-keepalive), plus one tick of write lag; a row a crashed node left behind
 * goes stale the same way.
 *
 * Only POSITIVE evidence makes a peer "offline": a row for this peer that was
 * closed or went stale, with no live row for it. No row at all is "unknown"
 * and the dispatch goes out as before: during a rolling deploy the peer may be
 * connected to a node that does not record presence yet, and refusing it there
 * would refuse a working peer on every deploy.
 *
 * Which peer a socket serves: the connector sends its own user id on its
 * instance (= remote_user_id of our row for it). Connectors that predate that
 * parameter cannot be told apart, so while one is connected for the account
 * the answer is "unknown" and the dispatch goes out as before. Only a proven
 * absence ("offline") refuses a dispatch.
 */

import "server-only";

import { and, eq, isNotNull, lt } from "drizzle-orm";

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
    | "peer-socket-closed"
    | "peer-socket-stale"
    | "no-presence-record"
    | "unidentified-connector"
    | "not-reverse-ws"
    | "connection-inactive"
    | "lookup-failed";
  /** Live connector sockets of the account on this hub. */
  liveSockets: number;
  /** Age of the newest frame on this peer's socket(s); null when none. */
  lastSeenAgeMs: number | null;
  /** Evidence for an unknown peer when the presence lookup succeeded. */
  recordedSockets?: number;
  matchingSockets?: number;
  unidentifiedLiveSockets?: number;
};

export interface PeerSocketRow {
  peerUserId: string | null;
  lastSeenAt: Date;
  closedAt: Date | null;
}

/** Closed or stale rows older than this are deleted (bounded table). */
export const PEER_SOCKET_EVIDENCE_RETENTION_MS = 30 * 24 * 60 * 60 * 1000;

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
  const isLive = (socket: PeerSocketRow): boolean =>
    socket.closedAt === null &&
    now - socket.lastSeenAt.getTime() < PEER_SOCKET_LIVE_WINDOW_MS;
  const live = sockets.filter(isLive);
  const matching = sockets.filter(
    (socket) => remoteUserId !== null && socket.peerUserId === remoteUserId,
  );
  const matchingLive = matching.filter(isLive);
  if (matchingLive.length > 0) {
    const newestMatchMs = Math.max(
      ...matchingLive.map((socket) => socket.lastSeenAt.getTime()),
    );
    return {
      state: "live",
      reason: "peer-socket-live",
      liveSockets: live.length,
      lastSeenAgeMs: now - newestMatchMs,
    };
  }
  // An unidentified (older) connector may be this peer: never offline then.
  const unidentifiedLiveSockets = live.filter(
    (socket) => socket.peerUserId === null,
  ).length;
  const unidentified = remoteUserId === null || unidentifiedLiveSockets > 0;
  const unknownEvidence = {
    recordedSockets: sockets.length,
    matchingSockets: matching.length,
    unidentifiedLiveSockets,
  };
  if (unidentified && (live.length > 0 || matching.length === 0)) {
    return {
      state: "unknown",
      reason: live.length > 0 ? "unidentified-connector" : "no-presence-record",
      liveSockets: live.length,
      lastSeenAgeMs: null,
      ...unknownEvidence,
    };
  }
  if (matching.length === 0) {
    return {
      state: "unknown",
      reason: "no-presence-record",
      liveSockets: live.length,
      lastSeenAgeMs: null,
      ...unknownEvidence,
    };
  }
  // Positive evidence: this peer's socket(s) closed or went silent.
  const newestEvidenceMs = Math.max(
    ...matching.map((socket) => socket.lastSeenAt.getTime()),
  );
  return {
    state: "offline",
    reason: matching.some((socket) => socket.closedAt === null)
      ? "peer-socket-stale"
      : "peer-socket-closed",
    liveSockets: live.length,
    lastSeenAgeMs: now - newestEvidenceMs,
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
          closedAt: remotePeerSockets.closedAt,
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
  const peerUserId = data.connectorPeerUserId ?? null;
  const inserted = db
    .insert(remotePeerSockets)
    .values({
      id,
      userId,
      peerUserId,
      connectorInstanceId: data.connectorInstanceId ?? null,
      connectedAt: new Date(data.connectedAt),
      lastSeenAt: new Date(data.lastInboundAt),
    })
    .then(async (): Promise<undefined> => {
      // The new live row supersedes this peer's closed rows.
      if (peerUserId !== null) {
        await db
          .delete(remotePeerSockets)
          .where(
            and(
              eq(remotePeerSockets.userId, userId),
              eq(remotePeerSockets.peerUserId, peerUserId),
              isNotNull(remotePeerSockets.closedAt),
            ),
          );
      }
      return undefined;
    })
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
 * and drop evidence rows past the retention (a row a dead node left behind
 * stays as "stale" evidence until then). Fire-and-forget.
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
          set: { lastSeenAt, closedAt: null },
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
            new Date(Date.now() - PEER_SOCKET_EVIDENCE_RETENTION_MS),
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

/** A connector socket closed: keep its row as offline evidence. Fire-and-forget. */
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
        .update(remotePeerSockets)
        .set({ closedAt: new Date() })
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
