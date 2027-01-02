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
 * LP-1 runs the long-poll mode (a path that holds streaming bodies until
 * they end): the real long-poll socket opens, subscribes, receives every
 * event in order, a lost answer is resent, and the drain's 1012 arrives.
 */

import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { connect, createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { eq, gte } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import {
  AUTH_TOKEN_COOKIE_NAME,
  LEAD_ID_COOKIE_NAME,
  VISITOR_PASS_COOKIE_NAME,
} from "@/env/constants";

import messagesDefinitions from "../../agent/chat/threads/[threadId]/messages/definition";
import { DefaultFolderId } from "../../core/execution-context";
import { defaultLocale } from "../../core/i18n/core/config";
import { drainBackgroundWork } from "../../core/utils/background-work";
import { db } from "../../database";
import { leads } from "../../identity/lead/db";
import { LeadSource, LeadStatus } from "../../identity/lead/enum";
import { OperationalOutcome } from "../../logger/operational-outcomes";
import { createEndpointLogger } from "../../logger/server";
import type { EndpointLogger } from "../../logger/types";
import { isWebSocketDrainActive, startDrainWatcher } from "../../platforms/web/drain";
import { buildUserWsChannel } from "../core/channel";
import {
  EVENT_STREAM_PATH,
  LINE_CHECK_CONNECTION_PARAM,
  LINE_CHECK_REQUEST_PARAM,
  type RequestArrival,
  LINE_CHECK_STREAM_ID,
  createEventStreamParser,
  lineCheckAnswerSchema,
  longPollResponseSchema,
  parseEventStreamOpen,
} from "../core/event-stream";
import { getLocalBroadcast } from "../core/local-broadcast";
import { realtimeConnectionHourly } from "../db";
import { EDGE_LAST_LANE_HEADER } from "../core/proxy-timing";
import type { AnyEndpointEventEnvelope } from "../core/structured-events";
import { parseWsFrame, WS_SUBSCRIBE_REFUSAL_PARAM } from "../core/types";
import type { WebSocketServerHandle } from "./server";
import {
  readRequestReceipt,
  readThreadFinishDelivery,
} from "./request-receipts";

const location = { host: "127.0.0.1:0" };
vi.mock("next-vibe/ui/lib/location", () => ({
  getCurrentHost: (): string => location.host,
  getCurrentProtocol: (): string => "http:",
  getCurrentOrigin: (): string => `http://${location.host}`,
  getCurrentPathname: (): string => "/",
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

async function waitFor(
  condition: () => boolean,
  timeoutMs: number,
): Promise<void> {
  const start = Date.now();
  while (!condition()) {
    if (Date.now() - start > timeoutMs) {
      return;
    }
    await delay(10);
  }
}

function tokenEnvelope(
  channel: string,
  token: number,
): AnyEndpointEventEnvelope {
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
    `http://127.0.0.1:${port}${EVENT_STREAM_PATH}?requestId=raw-stream-test-0001&rf=1&hb=1&${WS_SUBSCRIBE_REFUSAL_PARAM}=1`,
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
  const warn = vi.fn<typeof baseLogger.warn>();
  const outcomes: { message: string; reason: string | null }[] = [];
  const logger: EndpointLogger = {
    ...baseLogger,
    warn: (message, ...metadata) => {
      warn(message, ...metadata);
      baseLogger.warn(message, ...metadata);
    },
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
  let allowedWsOpens = 0;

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
        if (wsAllowed && new URL(url).pathname === "/ws") {
          allowedWsOpens++;
        }
        const target = wsAllowed
          ? url
          : String(url).replace(`:${port}/`, `:${closedPort}/`);
        // Every browser names its origin, and the hub greets only those.
        const options: Bun.WebSocketOptions = {
          headers: { Cookie: COOKIE, Origin: `http://127.0.0.1:${port}` },
        };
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

  it("retains credential states and reconnect linkage for a missing-lead refusal", async () => {
    const requestId = crypto.randomUUID();
    const firstDropRequestId = crypto.randomUUID();
    const query = new URLSearchParams({
      requestId,
      firstDropRequestId,
      retry: "1",
    });
    const url = `http://${location.host}`;
    const response = await originalFetch(`${url}/ws?${query}`, {
      headers: {
        upgrade: "websocket",
        origin: url,
        "sec-fetch-site": "same-origin",
        "sec-websocket-key": "dGhlIHNhbXBsZSBub25jZQ==",
        cookie: `${AUTH_TOKEN_COOKIE_NAME}=fixture-only`,
      },
    });
    expect(response.status).toBe(401);
    expect(warn).toHaveBeenCalledWith(
      "[WS] Rejected upgrade - no lead id (cookie or query)",
      expect.objectContaining({
        occurrenceEvidence: expect.objectContaining({
          requestId,
          firstDropRequestId,
          leadCookieState: "absent",
          leadQueryState: "absent",
          sessionCookieState: "present",
          hasQueryTicket: false,
          clientRetry: true,
        }),
      }),
    );
  });

  it("sees a message whose upload is still on its way, and tells only its sender", async () => {
    const id = crypto.randomUUID();
    const sender = `${COOKIE}; ${VISITOR_PASS_COOKIE_NAME}=sender.1.signed`;
    const ask = async (
      requestId: string,
      cookie: string,
    ): Promise<RequestArrival | undefined> => {
      const query = new URLSearchParams({
        lp: "1",
        streamId: LINE_CHECK_STREAM_ID,
        [LINE_CHECK_REQUEST_PARAM]: requestId,
      });
      const response = await originalFetch(
        `http://${location.host}${EVENT_STREAM_PATH}?${query.toString()}`,
        { headers: { cookie } },
      );
      return lineCheckAnswerSchema.parse(await response.json()).requestArrived;
    };
    expect(await ask(id, sender)).toBe("no");
    const [host, port] = location.host.split(":");
    const upload = connect(Number(port), host);
    upload.on("error", () => undefined);
    const body = JSON.stringify({
      operation: "send",
      content: "x".repeat(5_000),
    });
    // The headers and a first piece of the body; the rest never comes.
    upload.write(
      [
        "POST /api/en-US/vibe/agent/ai-stream/stream HTTP/1.1",
        `Host: ${location.host}`,
        `Cookie: ${sender}`,
        `x-request-id: ${id}`,
        "Content-Type: application/json",
        `Content-Length: ${body.length}`,
        "",
        body.slice(0, 20),
      ].join("\r\n"),
    );
    try {
      await delay(300);
      expect(await ask(id, sender)).toBe("begun");
      const stranger = `${COOKIE}; ${VISITOR_PASS_COOKIE_NAME}=stranger.1.signed`;
      expect(await ask(id, stranger)).toBe("no");
      expect(await ask(crypto.randomUUID(), stranger)).toBe("no");
      upload.write(body.slice(20));
      await delay(300);
      expect(await ask(id, sender)).toBe("whole");
    } finally {
      upload.destroy();
    }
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

    getLocalBroadcast()?.broadcastToAll(
      channel,
      "__event__",
      tokenEnvelope(channel, 7),
    );
    await waitFor(
      () => stream.frames.some((f) => f.includes('"token":7')),
      2_000,
    );
    const delivered = stream.frames.find((f) => f.includes('"token":7'));
    expect(delivered).toBeDefined();
    expect(JSON.parse(delivered ?? "{}").channel).toBe(channel);

    // Another identity's channel: same channel auth as /ws, and the page is told.
    const foreign = `user/${crypto.randomUUID()}/ws-event-stream-raw`;
    expect(await stream.post([subscribeFrame(foreign)])).toBe(204);
    await waitFor(() => stream.frames.some((f) => f.includes(foreign)), 2_000);
    expect(stream.frames.filter((f) => f.includes(foreign))).toEqual([
      JSON.stringify({ type: "subscribe-refused", channel: foreign }),
    ]);

    // A page of another site cannot feed the stream.
    expect(
      await stream.post([subscribeFrame(channel)], {
        "sec-fetch-site": "cross-site",
      }),
    ).toBe(403);
    // A stream we refused still counts as a request that reached us.
    const refusedId = crypto.randomUUID();
    const refused = await originalFetch(
      `http://127.0.0.1:${port}${EVENT_STREAM_PATH}?requestId=${refusedId}`,
    );
    expect(refused.status).toBe(401);
    expect(
      await readRequestReceipt(refusedId, undefined, "websocket"),
    ).toMatchObject({
      outcome: "websocket-upgrade-refused",
      responseStatus: 401,
    });
    // An unknown stream (other node, ended) answers 404: the page reconnects.
    const requestId = crypto.randomUUID();
    const unknown = await withLeadCookie(
      `http://127.0.0.1:${port}${EVENT_STREAM_PATH}?streamId=nope-nope-nope-nope&requestId=${requestId}`,
      { method: "POST", body: JSON.stringify([subscribeFrame(channel)]) },
    );
    expect(unknown.status).toBe(404);
    expect(await readRequestReceipt(requestId)).toMatchObject({
      outcome: "event-stream-post-returned",
      responseStatus: 404,
    });
    // Malformed body.
    expect(await stream.post([])).toBe(400);

    // Deploy drain: the stream gets the server-restart frame and close 1012.
    expect(server?.closeClients()).toBe(1);
    await stream.ended;
    expect(stream.frames.at(-1)).toBe(
      '{"type":"server-restart","reason":"server-draining"}',
    );
    expect(stream.closes).toEqual(['{"code":1012,"reason":"server-draining"}']);
    await waitFor(() => (server?.clientCount().clients ?? 1) === 0, 2_000);
    expect(server?.clientCount().clients).toBe(0);
    expect(getLocalBroadcast()?.isChannelLive(channel)).toBe(true); // replay state kept
  }, 20_000);

  it("admits a new event stream and socket when the edge has no other lane", async () => {
    const dir = await mkdtemp(join(tmpdir(), "vibe-hub-drain-"));
    const stop = startDrainWatcher({
      role: "server",
      counts: () => ({}),
      onWsClose: () => 0,
      intervalMs: 10,
      dir,
    });
    const origin = `http://${location.host}`;
    const headers = { origin, Cookie: COOKIE, [EDGE_LAST_LANE_HEADER]: "1" };
    const events = `${origin}${EVENT_STREAM_PATH}`;
    let socket: WebSocket | undefined;
    try {
      await writeFile(join(dir, "request"), new Date().toISOString());
      await writeFile(join(dir, "ws-close"), "");
      await waitFor(isWebSocketDrainActive, 2_000);
      expect(isWebSocketDrainActive()).toBe(true);

      expect((await withLeadCookie(events)).status).toBe(503);
      const eventStream = await originalFetch(events, { headers });
      expect(eventStream.status).toBe(200);
      await eventStream.body?.cancel();

      const url = `ws://${location.host}/ws?hb=1&requestId=${crypto.randomUUID()}`;
      const options: Bun.WebSocketOptions = { headers };
      socket = Reflect.construct(originalWebSocket, [url, options]);
      const firstFrame = Promise.withResolvers<string>();
      socket?.addEventListener("message", (event) => firstFrame.resolve(String(event.data)), { once: true });
      socket?.addEventListener("close", (event) => firstFrame.reject(new Error(`Closed with ${event.code}`)), { once: true });
      expect(await Promise.race([firstFrame.promise, delay(2_000)])).toBe('{"type":"heartbeat"}');
    } finally {
      socket?.close();
      stop();
      await rm(dir, { force: true, recursive: true });
    }
  });

  it("LC-1: the line check says when the hub last heard from the page's connection", async () => {
    const heardMsAgo = async (connection?: string): Promise<number | null> => {
      const query = new URLSearchParams({
        lp: "1",
        streamId: LINE_CHECK_STREAM_ID,
        ...(connection && { [LINE_CHECK_CONNECTION_PARAM]: connection }),
      });
      const response = await originalFetch(
        `http://127.0.0.1:${port}${EVENT_STREAM_PATH}?${query.toString()}`,
      );
      expect(response.status).toBe(200);
      return (
        lineCheckAnswerSchema.parse(await response.json()).heardMsAgo ?? null
      );
    };
    const stream = await openRawStream(port);
    await delay(400);
    // Nothing arrived since it opened.
    expect(await heardMsAgo("raw-stream-test-0001")).toBeGreaterThanOrEqual(
      390,
    );
    await stream.post([subscribeFrame(`user/${LEAD_ID}/ws-line-check`)]);
    expect(await heardMsAgo("raw-stream-test-0001")).toBeLessThan(390);
    // Not on this node, malformed, or not asked: the hub does not guess.
    expect(await heardMsAgo("raw-stream-test-0002")).toBeNull();
    expect(await heardMsAgo("*")).toBeNull();
    expect(await heardMsAgo()).toBeNull();

    // The same question over a socket: answered, never a client. The hub
    // leaves the close to the page: its own could overtake the answer.
    const askOverSocket = (): Promise<string | null> =>
      new Promise((resolve) => {
        const query = new URLSearchParams({
          lp: "1",
          streamId: LINE_CHECK_STREAM_ID,
          [LINE_CHECK_CONNECTION_PARAM]: "raw-stream-test-0001",
        });
        const socket = new originalWebSocket(
          `ws://127.0.0.1:${port}${EVENT_STREAM_PATH}?${query.toString()}`,
        );
        socket.addEventListener("message", (event) => {
          setTimeout(() => {
            resolve(
              socket.readyState === WebSocket.OPEN ? String(event.data) : null,
            );
            socket.close();
          }, 100);
        });
        socket.addEventListener("close", () => resolve(null));
      });
    const answered = await askOverSocket();
    expect(
      lineCheckAnswerSchema.parse(JSON.parse(answered ?? "null")).heardMsAgo,
    ).toBeGreaterThanOrEqual(0);
    expect(server?.clientCount().clients).toBe(1);
    const foreign = await new Promise<string>((resolve) => {
      const socket = connect(port, "127.0.0.1", () => {
        socket.write(
          [
            `GET ${EVENT_STREAM_PATH}?lp=1&streamId=${LINE_CHECK_STREAM_ID} HTTP/1.1`,
            `Host: 127.0.0.1:${port}`,
            "Upgrade: websocket",
            "Connection: Upgrade",
            "Sec-WebSocket-Version: 13",
            "Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==",
            "Origin: https://elsewhere.example",
            "",
            "",
          ].join("\r\n"),
        );
      });
      socket.once("data", (data) => {
        resolve(data.toString().split("\r\n")[0] ?? "");
        socket.destroy();
      });
    });
    expect(foreign).toContain("403");
    stream.abort();
    await stream.ended;
    await waitFor(() => (server?.clientCount().clients ?? 1) === 0, 2_000);
  }, 20_000);

  it("SSE-2: falls back after blocked handshakes and moves back without losing an event", async () => {
    const channel = `user/${LEAD_ID}/ws-event-stream-client`;
    const client = await import("../client/client");
    const { createEventStreamSocket } =
      await import("../client/event-stream-socket");
    const unregister = client.registerEventStreamTransport(
      createEventStreamSocket,
    );
    const received: number[] = [];
    const unsubscribe = client.subscribeToChannel<AnyEndpointEventEnvelope>(
      channel,
      "__event__",
      (data) => {
        received.push(tokenOf(data));
      },
      () => undefined,
      defaultLocale,
      logger,
    );
    let next = 0;
    const publish = (count: number): void => {
      for (let i = 0; i < count; i++) {
        getLocalBroadcast()?.broadcastToAll(
          channel,
          "__event__",
          tokenEnvelope(channel, next),
        );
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
      await waitFor(
        () => client.describeChannelDelivery(channel).channelAcked === true,
        10_000,
      );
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
      const opensBeforeRecovery = allowedWsOpens;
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
      expect(allowedWsOpens - opensBeforeRecovery).toBe(1);
      expect(
        outcomes.some(
          (o) => o.message === OperationalOutcome.WS_EVENT_STREAM_UPGRADED,
        ),
      ).toBe(true);
      await waitFor(
        () => client.describeChannelDelivery(channel).channelAcked === true,
        10_000,
      );
      publish(30);
      await waitFor(() => received.length >= next, 10_000);
      await delay(100);
      expect(received).toEqual([...Array.from({ length: next }).keys()]);
    } finally {
      unsubscribe();
      unregister();
    }
  }, 40_000);

  it("LP-1: long-poll mode delivers every event in order, resends a lost answer, closes 1012 on drain", async () => {
    const channel = `user/${LEAD_ID}/ws-event-stream-long-poll`;
    const { LongPollEventStreamSocket } =
      await import("../client/event-stream-socket");
    const base = `http://127.0.0.1:${port}${EVENT_STREAM_PATH}?requestId=long-poll-test-0001&rf=1&hb=1`;

    // Raw: the first answer opens the stream with the heartbeat; an unknown
    // stream answers 404; a poll that did not acknowledge gets the frame again.
    const opened = await withLeadCookie(`${base}&lp=1`, {
      headers: { "sec-fetch-site": "same-origin" },
    });
    expect(opened.status).toBe(200);
    const first = longPollResponseSchema.parse(await opened.json());
    expect(first.frames).toEqual([{ seq: 1, data: '{"type":"heartbeat"}' }]);
    const again = await withLeadCookie(
      `http://127.0.0.1:${port}${EVENT_STREAM_PATH}?lp=1&streamId=${first.streamId}&ack=0`,
    );
    expect(
      longPollResponseSchema.parse(await again.json()).frames[0]?.seq,
    ).toBe(1);
    const unknown = await withLeadCookie(
      `http://127.0.0.1:${port}${EVENT_STREAM_PATH}?lp=1&streamId=nope-nope-nope-nope&ack=0`,
    );
    expect(unknown.status).toBe(404);
    server?.closeClients();
    await waitFor(() => (server?.clientCount().clients ?? 1) === 0, 2_000);

    const socket = new LongPollEventStreamSocket(base);
    const frames: string[] = [];
    const closes: { code: number; reason: string }[] = [];
    let opens = 0;
    socket.addEventListener("open", () => {
      opens++;
      socket.send(subscribeFrame(channel));
    });
    socket.addEventListener("message", (event) => {
      frames.push(String(event.data));
    });
    socket.addEventListener("close", (event) => {
      closes.push({ code: event.code, reason: event.reason });
    });
    await waitFor(
      () => frames.some((f) => f.startsWith('{"type":"subscribed"')),
      5_000,
    );
    expect(opens).toBe(1);
    expect(frames[0]).toBe('{"type":"heartbeat"}');
    for (let token = 0; token < 40; token++) {
      getLocalBroadcast()?.broadcastToAll(
        channel,
        "__event__",
        tokenEnvelope(channel, token),
      );
      if (token % 10 === 0) {
        await delay(30);
      }
    }
    const tokens = (): number[] =>
      frames
        .filter((f) => f.includes('"token"'))
        .map((f) => Number(/"token":(\d+)/.exec(f)?.[1] ?? -1));
    await waitFor(() => tokens().length >= 40, 5_000);
    expect(tokens()).toEqual([...Array.from({ length: 40 }).keys()]);

    expect(server?.closeClients()).toBe(1);
    await waitFor(() => closes.length > 0, 5_000);
    expect(frames.at(-1)).toBe(
      '{"type":"server-restart","reason":"server-draining"}',
    );
    expect(closes).toEqual([{ code: 1012, reason: "server-draining" }]);
  }, 20_000);

  it("keeps the hub sequence of a finish written to an incognito event stream", async () => {
    const stream = await openRawStream(port);
    try {
      const { GET } = messagesDefinitions;
      const threadId = crypto.randomUUID();
      const rootFolderId = DefaultFolderId.INCOGNITO;
      const channel = buildUserWsChannel(
        GET,
        LEAD_ID,
        { threadId },
        { rootFolderId },
        logger,
      );
      expect(await stream.post([subscribeFrame(channel)])).toBe(204);
      await waitFor(
        () =>
          stream.frames.some((frame) => frame.includes('"type":"subscribed"')),
        3_000,
      );
      getLocalBroadcast()?.broadcastToAll(channel, "__event__", {
        endpointPath: GET.path,
        endpointMethod: GET.method,
        eventName: "stream-finished",
        urlPathParams: { threadId },
        requestData: undefined,
        responseData: { streamingState: "idle" },
        payload: undefined,
        channel,
      });
      await waitFor(
        () =>
          stream.frames.some((frame) =>
            frame.includes('"eventName":"stream-finished"'),
          ),
        2_000,
      );
      const finish = parseWsFrame(
        stream.frames.find((frame) =>
          frame.includes('"eventName":"stream-finished"'),
        ) ?? "",
      );
      expect(finish && "seq" in finish && finish.seq > 0).toBe(true);
      expect(
        await readThreadFinishDelivery(threadId, rootFolderId),
      ).toMatchObject({
        sequence: finish && "seq" in finish ? finish.seq : null,
        accepted: 1,
        queued: 0,
        dropped: 0,
      });
    } finally {
      stream.abort();
      await stream.ended;
    }
  });

  // Last: it stops the hub.
  it("leaves one row of counts for this hour when it stops", async () => {
    const stoppedFrom = new Date(Math.floor(Date.now() / 3_600_000) * 3_600_000);
    server?.stop();
    server = null;
    expect(await drainBackgroundWork(5_000)).toBe(true);
    const rows = await db
      .select({ counts: realtimeConnectionHourly.counts })
      .from(realtimeConnectionHourly)
      .where(gte(realtimeConnectionHourly.hour, stoppedFrom));
    const names = rows.flatMap(({ counts }) =>
      Object.keys(counts).map((key) => key.split("/").slice(2).join("/")),
    );
    // SSE-2's page: on the stream first, then on the socket.
    expect(names.some((n) => /^event-stream\.(first|steady)\.opened$/.test(n))).toBe(true);
    expect(names.some((n) => /^websocket\.(first|steady)\.opened$/.test(n))).toBe(true);
    expect(names.some((n) => /^(event-stream|long-poll)\.\w+\.moved/.test(n))).toBe(true);
  }, 15_000);
});
