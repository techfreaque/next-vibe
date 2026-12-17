/**
 * A connector socket whose open insert was lost (fire-and-forget write
 * failed) must not read as "offline" while it is connected: the next
 * heartbeat refresh records it.
 */

import { afterAll, beforeAll, expect, it } from "bun:test";
import { eq } from "drizzle-orm";

import { db } from "../database";
import type { JwtPrivatePayloadType } from "../identity/auth/types";
import { createEndpointLogger } from "../logger/server";
import type { WsConnectionData } from "../realtime/core/types";
import { resolveTestAdminUser } from "../tooling/testing/testing-suite/resolve-test-user";
import { remotePeerSockets } from "./db";
import { recordPeerSocketClose, touchPeerSockets } from "./peer-presence";

const PEER_USER_ID = "00000000-0000-4000-8000-0000000000c3";
const presenceId = crypto.randomUUID();
let admin: JwtPrivatePayloadType;

beforeAll(async () => {
  admin = await resolveTestAdminUser();
});

afterAll(async () => {
  await db
    .delete(remotePeerSockets)
    .where(eq(remotePeerSockets.id, presenceId));
});

it("records a connected socket on the heartbeat when its open row is missing", async () => {
  const now = Date.now();
  const socket: WsConnectionData = {
    user: admin,
    channels: new Set(),
    connectedAt: now - 60_000,
    lastInboundAt: now,
    pongCount: 1,
    connectorInstanceId: "fixture-connector",
    connectorPeerUserId: PEER_USER_ID,
    connectorPresenceId: presenceId,
  };
  touchPeerSockets([socket], createEndpointLogger(false, "en-US"));

  let rows: { peerUserId: string | null; lastSeenAt: Date }[] = [];
  for (let attempt = 0; attempt < 50 && rows.length === 0; attempt++) {
    await Bun.sleep(20);
    rows = await db
      .select({
        peerUserId: remotePeerSockets.peerUserId,
        lastSeenAt: remotePeerSockets.lastSeenAt,
      })
      .from(remotePeerSockets)
      .where(eq(remotePeerSockets.id, presenceId));
  }
  expect(rows).toHaveLength(1);
  expect(rows[0]?.peerUserId).toBe(PEER_USER_ID);
  expect(rows[0]?.lastSeenAt.getTime()).toBe(now);
});

it("keeps a closed socket's row as offline evidence", async () => {
  const now = Date.now();
  const socket: WsConnectionData = {
    user: admin,
    channels: new Set(),
    connectedAt: now - 60_000,
    lastInboundAt: now,
    pongCount: 1,
    connectorInstanceId: "fixture-connector",
    connectorPeerUserId: PEER_USER_ID,
    connectorPresenceId: presenceId,
  };
  recordPeerSocketClose(socket, createEndpointLogger(false, "en-US"));

  let closedAt: Date | null = null;
  for (let attempt = 0; attempt < 50 && closedAt === null; attempt++) {
    await Bun.sleep(20);
    const [row] = await db
      .select({ closedAt: remotePeerSockets.closedAt })
      .from(remotePeerSockets)
      .where(eq(remotePeerSockets.id, presenceId));
    closedAt = row?.closedAt ?? null;
  }
  expect(closedAt).not.toBeNull();
  expect(socket.connectorPresenceId).toBeUndefined();
});

it("closes a socket when its first successful heartbeat races with close", async () => {
  const id = crypto.randomUUID();
  const now = Date.now();
  const socket: WsConnectionData = {
    user: admin,
    channels: new Set(),
    connectedAt: now - 60_000,
    lastInboundAt: now,
    pongCount: 1,
    connectorInstanceId: "fixture-connector",
    connectorPeerUserId: PEER_USER_ID,
    connectorPresenceId: id,
  };
  const logger = createEndpointLogger(false, "en-US");
  try {
    touchPeerSockets([socket], logger);
    recordPeerSocketClose(socket, logger);
    let closedAt: Date | null = null;
    for (let attempt = 0; attempt < 50 && closedAt === null; attempt++) {
      await Bun.sleep(20);
      const [row] = await db
        .select({ closedAt: remotePeerSockets.closedAt })
        .from(remotePeerSockets)
        .where(eq(remotePeerSockets.id, id));
      closedAt = row?.closedAt ?? null;
    }
    expect(closedAt).not.toBeNull();
  } finally {
    await db.delete(remotePeerSockets).where(eq(remotePeerSockets.id, id));
  }
});
