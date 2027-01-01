import { expect, it } from "bun:test";

import { LEAD_ID_COOKIE_NAME } from "@/env/constants";

import { createEndpointLogger } from "../../logger/server";
import { WS_BROWSER_HEARTBEAT_FRAME } from "../core/types";
import { startWebSocketServer } from "./server";
import { WS_OPEN_PING_PAYLOAD, WS_PERIODIC_PING_PAYLOAD } from "./ws-keepalive";

const COOKIE = `${LEAD_ID_COOKIE_NAME}=6c4d6f2e-1b7a-4c1e-9a55-2d1f6f0b9a11`;

function startHub(): { origin: string; stop: () => void } {
  const probe = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch: () => new Response(null),
  });
  const port = probe.port ?? 0;
  probe.stop(true);
  const server = startWebSocketServer({
    port,
    hostname: "127.0.0.1",
    logger: createEndpointLogger(false, "en-US"),
  });
  return { origin: `http://127.0.0.1:${port}`, stop: () => server.stop() };
}

it("keeps an idle socket and an idle event stream busier than a 10 s idle limit", async () => {
  const hub = startHub();
  const headers = { Origin: hub.origin, Cookie: COOKIE };
  const quiet = { socket: 0, stream: 0 };
  const startedAt = Date.now();
  const heardAt = { socket: startedAt, stream: startedAt };
  const heard = (line: keyof typeof quiet): void => {
    const now = Date.now();
    quiet[line] = Math.max(quiet[line], now - heardAt[line]);
    heardAt[line] = now;
  };
  const socketOptions: Bun.WebSocketOptions = { headers };
  const socket: WebSocket = Reflect.construct(WebSocket, [
    `${hub.origin.replace("http", "ws")}/ws?hb=1`,
    socketOptions,
  ]);
  const abort = new AbortController();
  try {
    socket.addEventListener("message", () => heard("socket"));
    const response = await fetch(`${hub.origin}/ws/events`, {
      headers,
      signal: abort.signal,
    });
    expect(response.status).toBe(200);
    const reader = response.body?.getReader();
    const reading = (async (): Promise<void> => {
      while (reader && !(await reader.read()).done) {
        heard("stream");
      }
    })().catch(() => undefined);
    await Bun.sleep(20_000);
    heard("socket");
    heard("stream");
    abort.abort();
    await reading;
    expect(quiet.socket).toBeLessThan(10_000);
    expect(quiet.stream).toBeLessThan(10_000);
  } finally {
    abort.abort();
    socket.close();
    hub.stop();
  }
}, 30_000);

it("negotiates the browser heartbeat during a real WebSocket upgrade", async () => {
  const hub = startHub();
  const { origin } = hub;
  const options: Bun.WebSocketOptions = {
    headers: {
      Origin: origin,
      Cookie: COOKIE,
    },
  };
  const makeSocket = (
    query: string,
  ): WebSocket & { pong(data: string): void } =>
    Reflect.construct(WebSocket, [
      `${origin.replace("http", "ws")}/ws${query}`,
      options,
    ]);
  const legacy = makeSocket("");
  const supported = makeSocket("?hb=1");
  try {
    const received = Promise.withResolvers<string>();
    const pongReply = Promise.withResolvers<string>();
    let receivedInitial = false;
    supported.addEventListener("message", (event) => {
      if (typeof event.data !== "string") {
        return;
      }
      if (receivedInitial) {
        pongReply.resolve(event.data);
      } else {
        receivedInitial = true;
        received.resolve(event.data);
      }
    });
    const legacyMessages: string[] = [];
    legacy.addEventListener("message", (event) => {
      if (typeof event.data === "string") {
        legacyMessages.push(event.data);
      }
    });
    const legacyOpen = Promise.withResolvers();
    legacy.addEventListener("open", () => legacyOpen.resolve(), { once: true });
    const result = await Promise.race([
      Promise.all([received.promise, legacyOpen.promise]),
      Bun.sleep(2_000).then(() => null),
    ]);
    expect(result?.[0]).toBe(WS_BROWSER_HEARTBEAT_FRAME);
    // Open-probe pong establishes pongCount on the server without emitting a
    // second browser-heartbeat text frame right after open().
    supported.pong(WS_OPEN_PING_PAYLOAD);
    const spuriousAfterOpenProbe = await Promise.race([
      pongReply.promise,
      Bun.sleep(150).then(() => null),
    ]);
    expect(spuriousAfterOpenProbe).toBeNull();
    supported.pong(WS_PERIODIC_PING_PAYLOAD);
    legacy.pong(WS_PERIODIC_PING_PAYLOAD);
    const reflected = await Promise.race([
      pongReply.promise,
      Bun.sleep(2_000).then(() => null),
    ]);
    expect(reflected).toBe(WS_BROWSER_HEARTBEAT_FRAME);
    expect(legacyMessages).toEqual([]);
  } finally {
    legacy.close();
    supported.close();
    hub.stop();
  }
});
