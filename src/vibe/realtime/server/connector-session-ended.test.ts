import { PGlite } from "@electric-sql/pglite";
import { expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pg-proxy";

import { parseWsClientMessage } from "../core/types";

async function waitFor(
  condition: () => boolean | Promise<boolean>,
): Promise<void> {
  const start = Date.now();
  while (!(await condition()) && Date.now() - start < 10_000) {
    await new Promise((resolve) => {
      setTimeout(resolve, 25);
    });
  }
}

it("asks for a new sign-in when the peer ended the session, and returns with the new one", async () => {
  const pg = new PGlite();
  const instanceId = "ended-session-fixture";
  const ownerId = crypto.randomUUID();
  const live = new Set(["first-token"]);
  const handshakes: string[] = [];
  const checks: string[] = [];
  const subscribed: string[] = [];

  const testDb = drizzle((query, params) =>
    pg.query(query, params, { rowMode: "array" }),
  );
  void mock.module("../../database", () => ({ db: testDb }));
  const { acquireConnection, closeConnection, getWsConnection } =
    await import("./connector");

  // Answers like the hub: an ended session is refused the upgrade (403), and
  // over HTTP its token resolves to a public user.
  const server = Bun.serve<string>({
    hostname: "127.0.0.1",
    port: 0,
    fetch(request, peer) {
      const { pathname, searchParams } = new URL(request.url);
      if (pathname !== "/ws") {
        const bearer = request.headers.get("authorization") ?? "";
        checks.push(bearer);
        return [...live].some((token) => bearer.includes(token))
          ? Response.json({ success: true, data: { instanceId: "peer" } })
          : Response.json(
              {
                success: false,
                message: "User public lacks required roles: Customer, Admin",
                errorType: { errorKey: "forbidden", errorCode: 403 },
              },
              { status: 403 },
            );
      }
      const token = searchParams.get("token") ?? "";
      handshakes.push(token);
      if (!live.has(token)) {
        return new Response("Forbidden", { status: 403 });
      }
      return peer.upgrade(request, { data: token })
        ? undefined
        : new Response("Upgrade failed", { status: 400 });
    },
    websocket: {
      message(socket, message) {
        const frame =
          typeof message === "string" ? parseWsClientMessage(message) : null;
        if (frame?.type !== "subscribe") {
          return;
        }
        subscribed.push(socket.data);
        if (socket.data === "first-token") {
          // The owner signs this session out on the peer.
          live.delete("first-token");
          socket.close(1008, "Session ended");
        }
      },
    },
  });
  const isActive = async (): Promise<boolean> => {
    const { rows } = await pg.query<{ is_active: boolean }>(
      "SELECT is_active FROM remote_connections WHERE instance_id = $1",
      [instanceId],
    );
    return rows[0]?.is_active ?? false;
  };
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
    await pg.query(
      `INSERT INTO remote_connections (user_id, instance_id, remote_url, token, lead_id, remote_user_id)
       VALUES ($1, $2, $3, 'first-token', $4, $5)`,
      [
        ownerId,
        instanceId,
        server.url.origin,
        crypto.randomUUID(),
        crypto.randomUUID(),
      ],
    );

    await acquireConnection(instanceId);
    await waitFor(async () => !(await isActive()));
    // Inactive with credentials is the "sign in again" state (requiresReauth).
    expect(await isActive()).toBe(false);
    expect(getWsConnection(instanceId, ownerId)).toBeNull();
    expect(checks.length).toBeGreaterThan(0);
    const attempts = handshakes.length;
    await new Promise((resolve) => {
      setTimeout(resolve, 3_000);
    });
    expect(handshakes).toHaveLength(attempts);

    // Signing in again stores fresh credentials on the same row.
    live.add("second-token");
    await pg.query(
      "UPDATE remote_connections SET token = 'second-token', is_active = true WHERE instance_id = $1",
      [instanceId],
    );
    await acquireConnection(instanceId);
    await waitFor(() => subscribed.includes("second-token"));
    expect(subscribed.at(-1)).toBe("second-token");
    expect(getWsConnection(instanceId, ownerId)?.isConnected()).toBe(true);
  } finally {
    closeConnection(instanceId);
    void server.stop(true);
    await pg.close();
  }
}, 40_000);
