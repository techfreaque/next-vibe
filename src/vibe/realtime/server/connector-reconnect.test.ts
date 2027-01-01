import { PGlite } from "@electric-sql/pglite";
import { expect, it, mock, spyOn } from "bun:test";
import { drizzle } from "drizzle-orm/pg-proxy";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";

import type { SyncCursor } from "../../remote-connection/schema";
import { parseWsClientMessage, type WsWireMessage } from "../core/types";
import {
  WS_HEARTBEAT_TIMEOUT_CODE,
  WS_HEARTBEAT_TIMEOUT_REASON,
} from "./ws-keepalive";

it("reconnects after a failed credentials read and links back to the dropped socket", async () => {
  const pg = new PGlite();
  const initialSubscription = Promise.withResolvers<string | null>();
  const recoveredSubscription = Promise.withResolvers<string | null>();
  const liveEvent = Promise.withResolvers<string | null>();
  const caughtUp = Promise.withResolvers<{
    payload: string;
    userId: string;
  } | null>();
  const oldCursor = { updatedAt: "2026-01-01T00:00:00.000Z" };
  const newCursor = { updatedAt: "2026-01-02T00:00:00.000Z" };
  const missedState = '["changed-during-disconnect"]';
  const syncBodies: string[] = [];
  const instanceId = "connector-fixture";
  const liveChannel = "connector-test-live-channel";
  const ownerId = crypto.randomUUID();
  const handshakes: URLSearchParams[] = [];
  const reconnectLookups: (string | boolean)[][] = [];
  let credentialsReadFailed = false;

  const testDb = drizzle(async (query, params) => {
    if (
      handshakes.length === 2 &&
      query.startsWith("select") &&
      query.includes('"remote_connections"') &&
      query.includes('"is_active"')
    ) {
      reconnectLookups.push(
        params.filter(
          (param): param is string | boolean =>
            typeof param === "string" || typeof param === "boolean",
        ),
      );
      if (!credentialsReadFailed) {
        credentialsReadFailed = true;
        return Promise.reject(new Error("Connection terminated unexpectedly"));
      }
    }
    return pg.query(query, params, { rowMode: "array" });
  });
  // The proxy driver intercepts queries but has no transactions.
  const transactions = drizzlePglite(pg);
  const db = Object.assign(testDb, {
    transaction: transactions.transaction.bind(transactions),
  });
  void mock.module("../../database", () => ({ db }));
  void mock.module("../../remote-connection/sync/provider", () => ({
    buildSyncPayloads: () =>
      Promise.resolve({
        syncPayloads: {},
        ourCursors: {} satisfies Record<string, SyncCursor>,
      }),
    applySyncPayloads: (payloads: Record<string, string>, userId: string) => {
      caughtUp.resolve({ payload: payloads["memories"] ?? "", userId });
      return Promise.resolve({ memories: 1 });
    },
  }));
  const { RemoteConnectionRepository } =
    await import("../../remote-connection/repository");
  const { getInstalledCapabilityPolicy } =
    await import("../../remote-connection/sync/capabilities-payload");
  const localId = spyOn(
    RemoteConnectionRepository,
    "getLocalInstanceId",
  ).mockResolvedValue("local-fixture");
  const { acquireConnection, closeConnection, getWsConnection } =
    await import("./connector");
  // Large enough to travel in several pieces.
  const peerCapabilities = JSON.stringify(
    Array.from({ length: 40 }, (_, index) => ({
      toolName: `fixture-${String(index)}`,
      title: "Größe 🙂",
      description: "🙂".repeat(8_000),
      fields: { value: "quote '" },
      executionMode: "via-execute-route",
      isAsync: true,
      instanceId: "peer",
    })),
  );
  const server = Bun.serve<number>({
    hostname: "127.0.0.1",
    port: 0,
    async fetch(request, peer) {
      const { pathname, searchParams } = new URL(request.url);
      if (pathname.endsWith("/remote-connection/sync")) {
        syncBodies.push(await request.text());
        return Response.json({
          success: true,
          data: {
            syncPayloads: { memories: missedState },
            remoteCursors: { memories: newCursor },
            syncCounts: { memories: 1 },
            remoteCapabilitiesVersion: "fixture-version",
            capabilities: peerCapabilities,
            serverTime: new Date().toISOString(),
          },
        });
      }
      if (pathname !== "/ws") {
        // The session check between two attempts: this session is fine.
        return Response.json({ success: true, data: { instanceId: "peer" } });
      }
      handshakes.push(searchParams);
      if (handshakes.length === 2) {
        return new Response("Peer restarting", { status: 503 });
      }
      if (peer.upgrade(request, { data: handshakes.length })) {
        return undefined;
      }
      return new Response("Upgrade failed", { status: 400 });
    },
    websocket: {
      message(socket, message) {
        if (typeof message !== "string") {
          return;
        }
        const frame = parseWsClientMessage(message);
        if (frame?.type !== "subscribe") {
          return;
        }
        if (socket.data === 1) {
          initialSubscription.resolve(message);
          socket.close(WS_HEARTBEAT_TIMEOUT_CODE, WS_HEARTBEAT_TIMEOUT_REASON);
        } else if (frame.channel === liveChannel) {
          const event: WsWireMessage = {
            channel: liveChannel,
            event: "__event__",
            seq: 1,
            data: {
              endpointPath: ["connector-fixture"],
              endpointMethod: "GET",
              eventName: "fixture-delivered",
              responseData: {},
              requestData: {},
              urlPathParams: {},
              payload: {},
            },
          };
          socket.send(JSON.stringify(event));
        } else {
          recoveredSubscription.resolve(message);
          const ready = JSON.stringify({
            type: "subscribed",
            channel: frame.channel,
            cursor: 9,
            complete: true,
          });
          socket.send(ready);
          socket.send(ready);
        }
      },
    },
  });
  let deadline: ReturnType<typeof setTimeout> | undefined;
  try {
    await pg.exec(`
      CREATE TABLE users (
        id uuid PRIMARY KEY,
        is_active boolean NOT NULL DEFAULT true,
        is_banned boolean NOT NULL DEFAULT false
      );
      CREATE TABLE remote_connections (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id uuid NOT NULL, instance_id text NOT NULL, remote_url text NOT NULL,
        token text NOT NULL, lead_id text NOT NULL, local_url text, remote_user_id text,
        transport_mode text NOT NULL DEFAULT 'reverse-ws',
        remote_transport_mode text NOT NULL DEFAULT 'direct-http',
        thread_mirror_mode text NOT NULL DEFAULT 'both',
        loop_location text NOT NULL DEFAULT 'server',
        is_reverse_entry boolean NOT NULL DEFAULT false, is_active boolean NOT NULL DEFAULT true,
        is_inference_provider boolean NOT NULL DEFAULT false,
        force_system_provider boolean NOT NULL DEFAULT false, sync_scope jsonb,
        last_synced_at timestamp, ws_connected_at timestamp, last_transport_used text,
        last_transport_used_at timestamp, capabilities jsonb, capabilities_version text,
        sent_capabilities_version text, sync_cursors jsonb, push_cursors jsonb,
        created_at timestamp NOT NULL DEFAULT now(), updated_at timestamp NOT NULL DEFAULT now()
      );
      CREATE TABLE installation_module_settings (
        singleton boolean PRIMARY KEY DEFAULT true, disabled text[] NOT NULL,
        revision uuid NOT NULL DEFAULT gen_random_uuid()
      )
    `);
    // This peer already has the capabilities: only the missed state is sent.
    const { version } = await getInstalledCapabilityPolicy();
    // Connections of a suspended or banned owner are not served.
    await pg.query(`INSERT INTO users (id) VALUES ($1)`, [ownerId]);
    await pg.query(
      `INSERT INTO remote_connections (user_id, instance_id, remote_url, token, lead_id, remote_user_id, sync_cursors, sent_capabilities_version)
       VALUES ($1, $2, $3, 'fixture-token', $4, $5, $6, $7)`,
      [
        ownerId,
        instanceId,
        server.url.origin,
        crypto.randomUUID(),
        crypto.randomUUID(),
        JSON.stringify({ memories: oldCursor }),
        version,
      ],
    );

    // Measure the socket recovery after the fixture database is ready.
    deadline = setTimeout(() => {
      initialSubscription.resolve(null);
      recoveredSubscription.resolve(null);
      liveEvent.resolve(null);
      caughtUp.resolve(null);
    }, 20_000);
    await acquireConnection(instanceId);
    getWsConnection(instanceId, ownerId)?.subscribe(liveChannel, (data) => {
      liveEvent.resolve(data.eventName);
    });
    const subscription = await initialSubscription.promise;
    expect(subscription).toBeTruthy();
    const recovered = await recoveredSubscription.promise;
    expect(recovered).toBeTruthy();
    const firstFrame = parseWsClientMessage(subscription ?? "");
    const resumedFrame = parseWsClientMessage(recovered ?? "");
    expect(resumedFrame).toMatchObject({
      type: "subscribe",
      replay: true,
    });
    if (
      firstFrame?.type === "subscribe" &&
      resumedFrame?.type === "subscribe"
    ) {
      expect(resumedFrame.channel).toBe(firstFrame.channel);
      expect(resumedFrame.locale).toBe(firstFrame.locale);
      expect(resumedFrame.since).toBeUndefined();
      expect(resumedFrame.readAt).toBeUndefined();
      expect(resumedFrame.readAgeMs).toBeUndefined();
    }
    expect(await liveEvent.promise).toBe("fixture-delivered");
    expect(await caughtUp.promise).toEqual({
      payload: missedState,
      userId: ownerId,
    });
    const { drainBackgroundWork } =
      await import("../../core/utils/background-work");
    expect(await drainBackgroundWork(3_000)).toBe(true);
    expect(syncBodies).toHaveLength(1);
    expect(JSON.parse(syncBodies[0])).toMatchObject({
      syncCursors: { memories: oldCursor },
    });
    const { rows } = await pg.query<{
      sync_cursors: Record<string, SyncCursor>;
      capabilities_version: string;
      same_capabilities: boolean;
    }>(
      "SELECT sync_cursors, capabilities_version, capabilities = $1::jsonb AS same_capabilities FROM remote_connections",
      [peerCapabilities],
    );
    expect(rows[0]).toEqual({
      sync_cursors: { memories: newCursor },
      capabilities_version: "fixture-version",
      same_capabilities: true,
    });
    expect(getWsConnection(instanceId, ownerId)?.isConnected()).toBe(true);
    expect(reconnectLookups).toEqual([
      [true, instanceId, ownerId],
      [true, instanceId, ownerId],
    ]);
    expect(handshakes[0]?.get("retry")).toBeNull();
    const firstRequestId = handshakes[0]?.get("requestId");
    expect(firstRequestId).toBeTruthy();
    expect(
      handshakes.slice(1).map((query) => query.get("firstDropRequestId")),
    ).toEqual([firstRequestId, firstRequestId]);
    expect(handshakes[2]?.get("requestId")).not.toBe(firstRequestId);
  } finally {
    clearTimeout(deadline);
    closeConnection(instanceId);
    localId.mockRestore();
    // Every socket is closed by now (server close handlers ran for all of
    // them), but Bun 1.3 keeps pendingWebSockets at 1 for the socket the
    // server closed from its own message handler, so awaiting stop() never
    // resolves and the test timed out after its last assertion passed.
    void server.stop(true);
    await pg.close();
  }
}, 40_000);
