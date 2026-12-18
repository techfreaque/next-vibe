/**
 * HTTP event stream fallback, end to end: the real Bun hub and the real
 * browser client (realtime/client/client.ts + event-stream-socket.ts).
 *
 * SSE-1 drives /ws/events by hand: open, subscribe by POST, delivery,
 * refusal of foreign channels, unknown streams and cross-site requests,
 * and the deploy drain's 1012 close.
 * SSE-2 blocks the WebSocket on the "visitor's path": the client must move
 * to the event stream after two failed handshakes, receive every event, and
 * move back once a WebSocket opens again, with no event lost or doubled.
 */

import { createServer } from "node:net";

import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { LEAD_ID_COOKIE_NAME } from "@/env/constants";

import { defaultLocale } from "../../core/i18n/core/config";
import { db } from "../../database";
import { leads } from "../../identity/lead/db";
import { LeadSource, LeadStatus } from "../../identity/lead/enum";
import { OperationalOutcome } from "../../logger/operational-outcomes";
import { createEndpointLogger } from "../../logger/server";
import type { EndpointLogger } from "../../logger/types";
import {
  createEventStreamParser,
  EVENT_STREAM_PATH,
  parseEventStreamOpen,
} from "../core/event-stream";
import { getLocalBroadcast } from "../core/local-broadcast";
import type { AnyEndpointEventEnvelope } from "../core/structured-events";
import type { WebSocketServerHandle } from "./server";

const location = { host: "127.0.0.1:0" };
vi.mock("next-vibe/ui/lib/location", () => ({
  getCurrentHost: (): string => location.host,
  getCurrentProtocol: (): string => "http:",
  getCurrentOrigin: (): string => `http://${location.host}`,
}));

const LEAD_ID = crypto.randomUUID();
const COOKIE = `${LEAD_ID_COOKIE_NAME}=${LEAD_ID}`;
const originalWebSocket = globalThis.WebSocket;
const originalFetch = globalThis.fetch;

async function freePort(): Promise<number> {
  const probe = createServer();
  await new Promise<void>((resolve) => {
    probe.listen(0, "127.0.0.1", resolve);
  });
  const address = probe.address();
  const port = address && typeof address === "object" ? address.port : 0;
  await new Promise<void>((resolve) => {
    probe.close(() => resolve());
  });
  return port;
}

const delay = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

async function waitFor(condition: () => boolean, timeoutMs: number): Promise<void> {
  const start = Date.now();
  while (!condition()) {
    if (Date.now() - start > timeoutMs) {
      return;
    }
    await delay(10);
  }
}

function tokenEnvelope(channel: string, token: number): AnyEndpointEventEnvelope {
  return {
    endpointPath: ["event-stream-test"],
    endpointMethod: "GET",
    eventName: "content-delta",
    responseData: undefined,
    requestData: undefined,
    urlPathParams: {},
    payload: { token },
    channel,
  };
}

function tokenOf(data: AnyEndpointEventEnvelope): number {
  const payload = data.payload;
  return typeof payload === "object" &&
    payload !== null &&
    "token" in payload &&
    typeof payload.token === "number"
    ? payload.token
    : -1;
}

/** Browser fetch sends the lead cookie same-origin; Bun's needs it added. */
function withLeadCookie(
  input: string | URL | Request,
  init?: RequestInit,
): Promise<Response> {
  const headers = new Headers(init?.headers);
  if (!headers.has("cookie")) {
    headers.set("cookie", COOKIE);
  }
  return originalFetch(input, { ...init, headers });
}

interface RawStream {
  streamId: string;
  frames: string[];
  closes: string[];
  ended: Promise<void>;
  post: (frames: string[], headers?: Record<string, string>) => Promise<number>;
  abort: () => void;
}

async function openRawStream(port: number): Promise<RawStream> {
  const abort = new AbortController();
  const response = await withLeadCookie(
    `http://127.0.0.1:${port}${EVENT_STREAM_PATH}?requestId=raw-stream-test-0001&rf=1&hb=1`,
    { signal: abort.signal, headers: { "sec-fetch-site": "same-origin" } },
  );
  expect(response.status).toBe(200);
  expect(response.headers.get("content-type")).toContain("text/event-stream");
  const body = response.body;
  if (!body) {
    throw new Error("stream without body");
  }
  const reader = body.getReader();
  const decoder = new TextDecoder();
  const parse = createEventStreamParser();
  const frames: string[] = [];
  const closes: string[] = [];
  const opened = Promise.withResolvers<string>();
  const ended = (async (): Promise<void> => {
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) {
          return;
        }
        for (const event of parse(decoder.decode(value, { stream: true }))) {
          if (event.event === "open") {
            opened.resolve(parseEventStreamOpen(event.data)?.streamId ?? "");
          } else if (event.event === "close") {
            closes.push(event.data);
          } else {
            frames.push(event.data);
          }
        }
      }
    } catch {
      /* aborted */
    }
  })();
  const streamId = await opened.promise;
  return {
    streamId,
    frames,
    closes,
    ended,
    post: async (posted, headers = {}): Promise<number> => {
      const res = await withLeadCookie(
        `http://127.0.0.1:${port}${EVENT_STREAM_PATH}?streamId=${encodeURIComponent(streamId)}`,
        {
          method: "POST",
          body: JSON.stringify(posted),
          headers: { "content-type": "text/plain;charset=UTF-8", ...headers },
        },
      );
      return res.status;
    },
    abort: () => abort.abort(),
  };
}

function subscribeFrame(channel: string): string {
  return JSON.stringify({
    type: "subscribe",
    channel,
    locale: defaultLocale,
    replay: true,
  });
}

describe("HTTP event stream fallback (real client + real server)", () => {
  const baseLogger = createEndpointLogger(false, defaultLocale);
  const outcomes: { message: string; reason: string | null }[] = [];
  const logger: EndpointLogger = {
    ...baseLogger,
    info: (message, context) => {
      const reason =
        context && typeof context === "object" && "reason" in context
          ? String(context.reason)
          : null;
      outcomes.push({ message, reason });
      baseLogger.info(message, context);
    },
  };
  let server: WebSocketServerHandle | null = null;
  let port = 0;
  let closedPort = 0;
  let wsAllowed = false;

  beforeAll(async () => {
    await db
      .insert(leads)
      .values({
        id: LEAD_ID,
        email: null,
        businessName: "",
        country: "GLOBAL",
        language: "en",
        source: LeadSource.WEBSITE,
        status: LeadStatus.WEBSITE_USER,
        metadata: {},
      })
      .onConflictDoNothing();
    port = await freePort();
    closedPort = await freePort();
    location.host = `127.0.0.1:${port}`;
    // The visitor's path: upgrades never reach the hub until wsAllowed.
    globalThis.WebSocket = new Proxy(originalWebSocket, {
      construct(_target, [url]: [string | URL]): WebSocket {
        const target = wsAllowed
          ? url
          : String(url).replace(`:${port}/`, `:${closedPort}/`);
        const options: Bun.WebSocketOptions = { headers: { Cookie: COOKIE } };
        return Reflect.construct(originalWebSocket, [target, options]);
      },
    });
    globalThis.fetch = Object.assign(withLeadCookie, {
      preconnect: originalFetch.preconnect,
    });
    const { startWebSocketServer } = await import("./server");
    server = startWebSocketServer({ port, logger, hostname: "127.0.0.1" });
  });

  afterAll(async () => {
    server?.stop();
    globalThis.WebSocket = originalWebSocket;
    globalThis.fetch = originalFetch;
    await db.delete(leads).where(eq(leads.id, LEAD_ID));
  });

  it("SSE-1: subscribes by POST, delivers, refuses foreign and cross-site, closes 1012 on drain", async () => {
    const channel = `user/${LEAD_ID}/ws-event-stream-raw`;
    const stream = await openRawStream(port);
    expect(stream.streamId.length).toBeGreaterThanOrEqual(43);
    // The heartbeat goes out at once (the page's liveness clock starts).
    await waitFor(() => stream.frames.includes('{"type":"heartbeat"}'), 2_000);
    expect(stream.frames).toContain('{"type":"heartbeat"}');

    expect(await stream.post([subscribeFrame(channel)])).toBe(204);
    await waitFor(
      () => stream.frames.some((f) => f.startsWith('{"type":"subscribed"')),
      3_000,
    );
    const ack = stream.frames.find((f) => f.startsWith('{"type":"subscribed"'));
    expect(ack).toContain(channel);
    expect(server?.clientCount().clients).toBe(1);

    getLocalBroadcast()?.broadcastToAll(channel, "__event__", tokenEnvelope(channel, 7));
    await waitFor(() => stream.frames.some((f) => f.includes('"token":7')), 2_000);
    const delivered = stream.frames.find((f) => f.includes('"token":7'));
    expect(delivered).toBeDefined();
    expect(JSON.parse(delivered ?? "{}").channel).toBe(channel);

    // Another identity's channel: same channel auth as /ws, no ack.
    const foreign = `user/${crypto.randomUUID()}/ws-event-stream-raw`;
    expect(await stream.post([subscribeFrame(foreign)])).toBe(204);
    await delay(200);
    expect(stream.frames.some((f) => f.includes(foreign))).toBe(false);

    // A page of another site cannot feed the stream.
    expect(
      await stream.post([subscribeFrame(channel)], { "sec-fetch-site": "cross-site" }),
    ).toBe(403);
    // An unknown stream (other node, ended) answers 404: the page reconnects.
    const unknown = await withLeadCookie(
      `http://127.0.0.1:${port}${EVENT_STREAM_PATH}?streamId=nope-nope-nope-nope`,
      { method: "POST", body: JSON.stringify([subscribeFrame(channel)]) },
    );
    expect(unknown.status).toBe(404);
    // Malformed body.
    expect(await stream.post([])).toBe(400);

    // Deploy drain: the stream gets the server-restart frame and close 1012.
    expect(server?.closeClients()).toBe(1);
    await stream.ended;
    expect(stream.frames.at(-1)).toBe('{"type":"server-restart","reason":"server-draining"}');
    expect(stream.closes).toEqual(['{"code":1012,"reason":"server-draining"}']);
    await waitFor(() => (server?.clientCount().clients ?? 1) === 0, 2_000);
    expect(server?.clientCount().clients).toBe(0);
    expect(getLocalBroadcast()?.isChannelLive(channel)).toBe(true); // replay state kept
  }, 20_000);

  it("SSE-2: falls back after blocked handshakes and moves back without losing an event", async () => {
    const channel = `user/${LEAD_ID}/ws-event-stream-client`;
    const client = await import("../client/client");
    const { createEventStreamSocket } = await import("../client/event-stream-socket");
    const unregister = client.registerEventStreamTransport(createEventStreamSocket);
    const received: number[] = [];
    const unsubscribe = client.subscribeToChannel<AnyEndpointEventEnvelope>(
      channel,
      "__event__",
      (data) => {
        received.push(tokenOf(data));
      },
      defaultLocale,
      logger,
    );
    let next = 0;
    const publish = (count: number): void => {
      for (let i = 0; i < count; i++) {
        getLocalBroadcast()?.broadcastToAll(channel, "__event__", tokenEnvelope(channel, next));
        next++;
      }
    };
    try {
      await waitFor(
        () => client.describeRealtimeTransport().transport === "event-stream",
        15_000,
      );
      expect(client.describeRealtimeTransport().transport).toBe("event-stream");
      const fallback = outcomes.find(
        (o) => o.message === OperationalOutcome.WS_EVENT_STREAM_FALLBACK,
      );
      expect(fallback?.reason).toBe("handshake-failed");

      // Subscribed over the stream (ack creates the replay state).
      await waitFor(() => client.describeChannelDelivery(channel).channelAcked === true, 10_000);
      expect(client.describeChannelDelivery(channel).channelAcked).toBe(true);
      publish(50);
      await waitFor(() => received.length >= 50, 5_000);
      expect(received.length).toBe(50);

      // The probe still cannot reach the hub: the stream stays.
      client.probeWebSocketNow(logger);
      await delay(300);
      expect(client.describeRealtimeTransport().transport).toBe("event-stream");

      // The path lets the upgrade through again: the tab moves back while
      // events keep flowing, and nothing is lost or doubled.
      wsAllowed = true;
      client.probeWebSocketNow(logger);
      for (let i = 0; i < 20; i++) {
        publish(5);
        await delay(20);
      }
      await waitFor(
        () => client.describeRealtimeTransport().transport === "websocket",
        10_000,
      );
      expect(client.describeRealtimeTransport().transport).toBe("websocket");
      expect(
        outcomes.some((o) => o.message === OperationalOutcome.WS_EVENT_STREAM_UPGRADED),
      ).toBe(true);
      await waitFor(() => client.describeChannelDelivery(channel).channelAcked === true, 10_000);
      publish(30);
      await waitFor(() => received.length >= next, 10_000);
      await delay(100);
      expect(received).toEqual([...Array.from({ length: next }).keys()]);
    } finally {
      unsubscribe();
      unregister();
    }
  }, 40_000);
});
