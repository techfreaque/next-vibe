import { PGlite } from "@electric-sql/pglite";
import { expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pg-proxy";

it("opens the socket of a link another process connected, on the second check", async () => {
  const pg = new PGlite();
  const instanceId = "unheld-link-fixture";
  const ownerId = crypto.randomUUID();
  const handshakes: string[] = [];
  const testDb = drizzle((query, params) =>
    pg.query(query, params, { rowMode: "array" }),
  );
  void mock.module("../../database", () => ({ db: testDb }));
  const { openUnheldConnections, closeConnection, getWsConnection } =
    await import("./connector");

  const server = Bun.serve<string>({
    hostname: "127.0.0.1",
    port: 0,
    fetch(request, peer) {
      if (new URL(request.url).pathname !== "/ws") {
        return Response.json({ success: false }, { status: 404 });
      }
      handshakes.push(request.url);
      return peer.upgrade(request, { data: "peer" })
        ? undefined
        : new Response("Upgrade failed", { status: 400 });
    },
    websocket: { message() {} },
  });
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
        last_transport_used_at timestamp, capabilities_version text,
        sent_capabilities_version text, sync_cursors jsonb, push_cursors jsonb,
        created_at timestamp NOT NULL DEFAULT now(), updated_at timestamp NOT NULL DEFAULT now()
      )
    `);
    await pg.query("INSERT INTO users (id) VALUES ($1)", [ownerId]);
    // What `vibe remote-connect` leaves beside a running server: a row only.
    await pg.query(
      `INSERT INTO remote_connections (user_id, instance_id, remote_url, token, lead_id, remote_user_id)
       VALUES ($1, $2, $3, 'token', $4, $5)`,
      [
        ownerId,
        instanceId,
        server.url.origin,
        crypto.randomUUID(),
        crypto.randomUUID(),
      ],
    );

    await openUnheldConnections();
    expect(getWsConnection(instanceId, ownerId)).toBeNull();

    await openUnheldConnections();
    expect(getWsConnection(instanceId, ownerId)).not.toBeNull();
    const start = Date.now();
    while (handshakes.length === 0 && Date.now() - start < 10_000) {
      await new Promise((resolve) => {
        setTimeout(resolve, 25);
      });
    }
    expect(handshakes).toHaveLength(1);
  } finally {
    closeConnection(instanceId);
    await server.stop(true);
  }
}, 30_000);
