/**
 * Reconnect catch-up, end to end: the real browser WS client
 * (realtime/client/client.ts) against the real Bun WS server, local pub/sub.
 *
 * A token stream is published the way the emitter does it (presence gate,
 * then publish). Mid-stream the socket is cut (deploy drain 1012, and a hard
 * socket replacement); tokens keep flowing while the client is offline. The
 * client must end up with every token exactly once, in order.
 */

import { createServer } from "node:net";

import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { z } from "zod";

import { AUTH_TOKEN_COOKIE_NAME, LEAD_ID_COOKIE_NAME } from "@/env/constants";

import { coreEnv } from "../../core/env";
import { defaultLocale } from "../../core/i18n/core/config";
import { db, rawPool } from "../../database";
import { leads } from "../../identity/lead/db";
import { LeadSource, LeadStatus } from "../../identity/lead/enum";
import { OperationalOutcome } from "../../logger/operational-outcomes";
import { createEndpointLogger } from "../../logger/server";
import { createTestSessionToken } from "../../tooling/testing/e2e/auth";
import { resolveTestAdminUser } from "../../tooling/testing/testing-suite/resolve-test-user";
import { getLocalBroadcast } from "../core/local-broadcast";
import type { AnyEndpointEventEnvelope } from "../core/structured-events";
import { WS_DOCUMENT_BUILD_PARAM } from "../core/types";
import { DEFAULT_REPLAY_LIMITS } from "./replay-buffer";
import type { WebSocketServerHandle } from "./server";

const location = { host: "127.0.0.1:0" };
vi.mock("next-vibe/ui/lib/location", () => ({
  getCurrentHost: (): string => location.host,
  getCurrentProtocol: (): string => "http:",
  getCurrentOrigin: (): string => `http://${location.host}`,
  getCurrentPathname: (): string => "/",
}));

const LEAD_ID = "6c4d6f2e-1b7a-4c1e-9a55-2d1f6f0b9a11";
const STREAM_CHANNEL = `user/${LEAD_ID}/ws-replay-test-stream`;

function socketWithLead(
  url: string | URL,
  origin?: string,
  sessionCookie?: string,
): WebSocket {
  const options: Bun.WebSocketOptions = {
    headers: {
      Cookie: sessionCookie
        ? `${LEAD_ID_COOKIE_NAME}=${LEAD_ID}; ${AUTH_TOKEN_COOKIE_NAME}=${sessionCookie}`
        : `${LEAD_ID_COOKIE_NAME}=${LEAD_ID}`,
      ...(origin === undefined ? {} : { Origin: origin }),
    },
  };
  return Reflect.construct(originalWebSocket, [url, options]);
}

const originalWebSocket = globalThis.WebSocket;

// The DOM constructor type cannot supply cookies. Bun's test runtime accepts
// headers so the fixture can send the current HttpOnly lead cookie at upgrade.
let latestSocket: WebSocket | undefined;
let clientSession: string | undefined;
const LeadWebSocket = new Proxy(WebSocket, {
  construct(_target, [url]: [string | URL]): WebSocket {
    latestSocket = socketWithLead(url, undefined, clientSession);
    return latestSocket;
  },
});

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

function tokenEnvelope(token: number): AnyEndpointEventEnvelope {
  return {
    endpointPath: ["replay-test"],
    endpointMethod: "GET",
    eventName: "content-delta",
    responseData: undefined,
    requestData: undefined,
    urlPathParams: {},
    payload: { token },
    channel: STREAM_CHANNEL,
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

/** What the emitter does per event: presence gate, then publish. */
function emitToken(token: number): boolean {
  const local = getLocalBroadcast();
  if (!local || !local.isChannelLive(STREAM_CHANNEL)) {
    return false;
  }
  local.broadcastToAll(STREAM_CHANNEL, "__event__", tokenEnvelope(token));
  return true;
}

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

const delay = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

describe("WS reconnect catch-up (real client + real server)", () => {
  const logger = createEndpointLogger(false, defaultLocale);
  let server: WebSocketServerHandle | null = null;

  beforeAll(async () => {
    // A guest socket joins user/{leadId}/ channels only for a real lead row.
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
    const port = await freePort();
    location.host = `127.0.0.1:${port}`;
    globalThis.WebSocket = LeadWebSocket;
    const { startWebSocketServer } = await import("./server");
    server = startWebSocketServer({ port, logger, hostname: "127.0.0.1" });
  });

  afterAll(async () => {
    server?.stop();
    globalThis.WebSocket = originalWebSocket;
    await db.delete(leads).where(eq(leads.id, LEAD_ID));
  });

  it("subscribes after the database failed the handshake and then the channel check", async () => {
    const client = await import("../client/client");
    const wsAuth = await import("./ws-channel-auth");
    const channel = `user/${LEAD_ID}/ws-database-outage-GET`;
    const handshake = vi
      .spyOn(wsAuth, "authenticateWsRequest")
      .mockResolvedValueOnce("unavailable");
    // The second answer is given here too: a real one would remember the lead
    // as known, and the next test needs its lookup to run.
    const check = vi
      .spyOn(wsAuth, "authorizeWsChannel")
      .mockRejectedValueOnce(
        new Error("Failed query", {
          cause: new Error("Connection terminated unexpectedly"),
        }),
      )
      .mockResolvedValueOnce({ allowed: true });
    const error = vi.spyOn(logger, "error").mockImplementation(() => undefined);
    const unsubscribe = client.subscribeToChannel<AnyEndpointEventEnvelope>(
      channel,
      "__event__",
      () => undefined,
      () => undefined,
      defaultLocale,
      logger,
    );
    try {
      await waitFor(
        () => client.describeChannelDelivery(channel).channelAcked === true,
        10_000,
      );
      expect(client.describeChannelDelivery(channel).channelAcked).toBe(true);
      expect(handshake.mock.calls.length).toBeGreaterThanOrEqual(3);
      expect(check).toHaveBeenCalledTimes(2);
      expect(error).toHaveBeenCalledWith(
        "[WS] Failed to process client message",
        expect.objectContaining({ frameType: "subscribe" }),
      );
    } finally {
      unsubscribe();
      error.mockRestore();
      check.mockRestore();
      handshake.mockRestore();
    }
  }, 20_000);

  it("WS-REPLAY-1: recovers the first guest subscribe and replays across a drain and socket swap", async () => {
    const client = await import("../client/client");
    const lookupError = "Connection terminated unexpectedly";
    const runQuery = rawPool.query.bind(rawPool);
    const queryShape = z.object({ text: z.string() });
    let failed = false;
    const query = vi.spyOn(rawPool, "query").mockImplementation((...args) => {
      const statement = queryShape.safeParse(args[0]);
      if (
        !failed &&
        statement.success &&
        statement.data.text.startsWith('select "leads"."id" from "leads"')
      ) {
        failed = true;
        return Promise.reject(new Error(lookupError));
      }
      return runQuery(...args);
    });
    const warn = vi.spyOn(logger, "warn");
    const received: number[] = [];
    const resyncs: number[] = [];
    const unsubscribe = client.subscribeToChannel<AnyEndpointEventEnvelope>(
      STREAM_CHANNEL,
      "__event__",
      (data) => {
        received.push(tokenOf(data));
      },
      () => {
        resyncs.push(received.length);
      },
      defaultLocale,
      logger,
    );

    try {
      await waitFor(
        () => client.describeChannelDelivery(STREAM_CHANNEL).channelAcked === true,
        5_000,
      );
      expect(warn).toHaveBeenCalledWith(
        "[WS] Guest lead lookup failed - user channel denied",
        expect.objectContaining({
          error: expect.stringContaining(lookupError),
          requestId: expect.any(String),
        }),
      );
      expect(client.describeChannelDelivery(STREAM_CHANNEL).channelAcked).toBe(
        true,
      );
      expect(server?.clientCount().clients).toBe(1);

      const TOTAL = 300;
      let next = 0;
      const publishToken = (): void => {
        // Nothing may be dropped by the presence gate while offline: the
        // channel's replay state keeps it live.
        expect(emitToken(next)).toBe(true);
        next++;
      };
      const emitBurst = async (count: number): Promise<void> => {
        for (let i = 0; i < count; i++) {
          publishToken();
          await delay(2);
        }
      };

      await emitBurst(80);
      await waitFor(() => received.length >= 40, 5_000);
      expect(received.length).toBeGreaterThanOrEqual(40);

      const drainedSocket = latestSocket;
      expect(drainedSocket).toBeDefined();
      if (!drainedSocket) {
        return;
      }
      const closed = Promise.withResolvers<number>();
      drainedSocket.addEventListener(
        "close",
        (event) => closed.resolve(event.code),
        { once: true },
      );
      expect(server?.closeClients()).toBe(1);
      expect(await closed.promise).toBe(1012);

      // Publish during the close event's microtask checkpoint, before the
      // reconnect timer can run. The gap contains ten tokens at any CPU load.
      expect(latestSocket).toBe(drainedSocket);
      for (let i = 0; i < 10; i++) {
        publishToken();
      }
      await waitFor(() => received.length >= next, 5_000);
      expect(received.length).toBe(next);

      await emitBurst(40);
      // Hard swap mid-stream (what an identity change does): old socket closed,
      // new one opened at once, events in between must still arrive.
      client.reconnectForIdentityChange(logger);
      await emitBurst(TOTAL - next);

      await waitFor(() => received.length >= TOTAL, 10_000);
      await delay(100);

      expect(received.length).toBe(TOTAL);
      expect(received).toEqual([...Array.from({ length: TOTAL }).keys()]);
      // Every gap was inside the buffer: no refetch was needed.
      expect(resyncs).toEqual([]);
    } finally {
      unsubscribe();
      warn.mockRestore();
      query.mockRestore();
    }
  }, 30_000);

  it("confirms the account's channels again after a guest signs in and the server drains", async () => {
    const client = await import("../client/client");
    const account = await resolveTestAdminUser();
    const session = await createTestSessionToken(account);
    if (!session.success) {
      expect(session.success).toBe(true);
      return;
    }
    const subscribe = (channel: string): (() => void) =>
      client.subscribeToChannel(
        channel,
        "__event__",
        () => undefined,
        () => undefined,
        defaultLocale,
        logger,
      );
    const guest = `user/${LEAD_ID}/ws-replay-guest-sign-in`;
    const stopGuest = subscribe(guest);
    const stopAccount: Array<() => void> = [];
    const accountChannels = Array.from(
      { length: 9 },
      (_, index) => `user/${account.id}/ws-replay-account-${index}`,
    );
    const allConfirmed = (): boolean =>
      accountChannels.every((channel) => client.describeChannelDelivery(channel).channelAcked);
    try {
      const guestConfirmed = (): boolean =>
        client.describeChannelDelivery(guest).channelAcked === true;
      await waitFor(guestConfirmed, 5_000);
      expect(guestConfirmed()).toBe(true);
      clientSession = session.data;
      client.reconnectForIdentityChange(logger);
      stopGuest();
      stopAccount.push(...accountChannels.map(subscribe));
      await waitFor(allConfirmed, 5_000);
      expect(allConfirmed()).toBe(true);
      const signedInSocket = latestSocket;
      expect(server?.closeClients()).toBe(1);
      await waitFor(() => latestSocket !== signedInSocket && allConfirmed(), 5_000);
      expect(latestSocket).not.toBe(signedInSocket);
      expect(allConfirmed()).toBe(true);
    } finally {
      stopGuest();
      stopAccount.forEach((stop) => stop());
      clientSession = undefined;
      client.reconnectForIdentityChange(logger);
    }
  });

  it("WS-REPLAY-2: a gap older than the buffer answers complete:false (client refetches)", async () => {
    const channel = `user/${LEAD_ID}/ws-replay-test-gap`;
    // 1. A client subscribes (creating the channel's replay state), then drops.
    const first = await openRawSocket();
    first.send(subscribeFrame(channel, undefined));
    const firstAck = await first.nextAck(channel);
    first.ws.close();
    await delay(50);

    // 2. While it is away, more events happen than the buffer keeps.
    const local = getLocalBroadcast();
    for (let i = 0; i < DEFAULT_REPLAY_LIMITS.maxEvents + 100; i++) {
      expect(local?.isChannelLive(channel)).toBe(true);
      local?.broadcastToAll(channel, "__event__", tokenEnvelope(i));
    }

    // 3. It resumes from its cursor: part of the gap is gone for good.
    const second = await openRawSocket();
    second.send(subscribeFrame(channel, firstAck.cursor));
    const ack = await second.nextAck(channel);
    second.ws.close();
    expect(ack.complete).toBe(false);
    expect(ack.cursor).toBeGreaterThan(firstAck.cursor);
    // The buffered history is not replayed on an incomplete answer (the
    // client refetches). Only events still in flight while it resubscribed
    // may arrive live (Redis: the publishes are still being processed).
    let delivered = 0;
    for (const frame of second.frames) {
      if (frame.startsWith('{"type":"batch"')) {
        const batch: { events: AnyEndpointEventEnvelope[] } = JSON.parse(frame);
        delivered += batch.events.length;
      } else if (!frame.startsWith('{"type":"subscribed"')) {
        delivered++;
      }
    }
    expect(delivered).toBeLessThan(DEFAULT_REPLAY_LIMITS.maxEvents);
  });

  it("WS-REPLAY-5: a replay longer than the client's limit is answered with a read", async () => {
    const channel = `user/${LEAD_ID}/ws-replay-test-limit`;
    const first = await openRawSocket();
    first.send(subscribeFrame(channel, undefined));
    const firstAck = await first.nextAck(channel);
    first.ws.close();
    await delay(50);
    // A long stream's deltas while the page was on another thread: still
    // inside the buffer, so without a limit the whole gap is replayed.
    const local = getLocalBroadcast();
    for (let i = 0; i < 60; i++) {
      local?.broadcastToAll(channel, "__event__", tokenEnvelope(i));
    }
    const countReplayed = (frames: readonly string[]): number => {
      let replayed = 0;
      for (const frame of frames) {
        if (frame.startsWith('{"type":"batch"')) {
          const batch: { events: AnyEndpointEventEnvelope[] } =
            JSON.parse(frame);
          replayed += batch.events.length;
        } else if (!frame.startsWith('{"type":"subscribed"')) {
          replayed++;
        }
      }
      return replayed;
    };

    const readable = await openRawSocket();
    readable.send(subscribeFrame(channel, firstAck.cursor, 50));
    const readAck = await readable.nextAck(channel);
    readable.ws.close();
    expect(readAck.complete).toBe(false);
    expect(readAck.cursor).toBeGreaterThan(firstAck.cursor);
    expect(countReplayed(readable.frames)).toBe(0);

    // Within the limit (or no limit: incognito) the replay stays complete.
    const local100 = await openRawSocket();
    local100.send(subscribeFrame(channel, firstAck.cursor, 100));
    const fullAck = await local100.nextAck(channel);
    await waitFor(() => countReplayed(local100.frames) >= 60, 5_000);
    local100.ws.close();
    expect(fullAck.complete).toBe(true);
    expect(countReplayed(local100.frames)).toBe(60);
  });

  it("acknowledges an expired cursor on a presence-only channel from an older tab", async () => {
    const { incognitoPageContactChannel } =
      await import("../../agent/ai-stream/stream/incognito-page-contact");
    const channel = incognitoPageContactChannel(
      LEAD_ID,
      "548b2512-eec4-4a80-912c-d56083886212",
    );
    const dataChannel = `${STREAM_CHANNEL}-expired`;
    const raw = await openRawSocket(
      "",
      new URL(coreEnv.NEXT_PUBLIC_APP_URL).origin,
    );
    const info = vi.spyOn(logger, "info");
    try {
      raw.send(subscribeFrame(channel, 1));
      raw.send(subscribeFrame(dataChannel, 1));
      expect((await raw.nextAck(channel)).complete).toBe(true);
      expect(getLocalBroadcast()?.isChannelLive(channel)).toBe(true);
      expect((await raw.nextAck(dataChannel)).complete).toBe(false);
      expect(
        info.mock.calls.filter(
          ([message]) => message === OperationalOutcome.WS_LEGACY_PRESENCE_ACK_SENT,
        ),
      ).toEqual([[OperationalOutcome.WS_LEGACY_PRESENCE_ACK_SENT]]);
    } finally {
      info.mockRestore();
      raw.ws.close();
    }
  });

  it("WS-REPLAY-3: another user's channel is never replayed (auth runs first)", async () => {
    const foreign =
      "user/11111111-2222-3333-4444-555555555555/ws-replay-test-stream";
    // The foreign channel has replay state and history...
    const { getPubSubAdapter } = await import("./pubsub/index");
    const { cursor } = await getPubSubAdapter().prepareReplay(
      foreign,
      undefined,
    );
    getLocalBroadcast()?.broadcastToAll(foreign, "__event__", tokenEnvelope(1));
    // ...but this socket is a different identity: no replay, no ack.
    const raw = await openRawSocket();
    raw.send(subscribeFrame(foreign, cursor));
    await delay(300);
    raw.ws.close();
    expect(raw.frames).toEqual([]);
  });

  it("WS-REPLAY-4: a deploy drain keeps the process's own loopback hub socket", async () => {
    const selfHub = await openRawSocket(
      "?selfHub=1&requestId=self-hub-test-0001",
    );
    const browser = await openRawSocket();
    const browserClosed = Promise.withResolvers<number>();
    browser.ws.addEventListener(
      "close",
      (event) => browserClosed.resolve(event.code),
      {
        once: true,
      },
    );
    let selfHubClosed = false;
    selfHub.ws.addEventListener("close", () => {
      selfHubClosed = true;
    });
    // Other sockets of earlier cases may still be open; the self-hub one is
    // never among the closed ones.
    expect(server?.closeClients()).toBeGreaterThanOrEqual(1);
    expect(await browserClosed.promise).toBe(1012);
    await delay(100);
    expect(selfHubClosed).toBe(false);
    selfHub.ws.close();
  });

  it.each([
    ["without a session cookie", undefined],
    ["with a rejected session cookie", "invalid-test-session"],
  ])(
    "refreshes a stale same-origin signed-in document %s",
    async (_label, sessionCookie) => {
      const accountChannel =
        "user/7fb79c07-413d-4c0c-9f4b-15dbbc4cd795/ws-replay-test-account";
      const guestChannel = `user/${LEAD_ID}/ws-replay-test-guest`;
      const query = `?${WS_DOCUMENT_BUILD_PARAM}=signed-document`;
      const caller = await openRawSocket(
        query,
        new URL(coreEnv.NEXT_PUBLIC_APP_URL).origin,
        sessionCookie,
      );
      const foreign = await openRawSocket(
        query,
        "https://different.example.test",
        sessionCookie,
      );
      const notice = JSON.stringify({ type: "guest-identity-changed" });
      const subscribeAsListener = JSON.stringify({
        type: "subscribe",
        channel: accountChannel,
        locale: defaultLocale,
        replay: true,
        browserSubscribeSource: "listener",
      });
      try {
        foreign.send(subscribeAsListener);
        foreign.send(subscribeFrame(guestChannel, undefined));
        expect((await foreign.nextAck(guestChannel)).channel).toBe(
          guestChannel,
        );
        expect(foreign.frames).not.toContain(notice);

        caller.send(subscribeAsListener);
        await waitFor(() => caller.frames.includes(notice), 1_000);
        expect(caller.frames).toEqual([notice]);

        caller.send(subscribeAsListener);
        caller.send(subscribeFrame(guestChannel, undefined));
        expect((await caller.nextAck(guestChannel)).channel).toBe(guestChannel);
        expect(caller.frames.filter((frame) => frame === notice)).toHaveLength(
          1,
        );
        expect(getLocalBroadcast()?.isChannelLive(accountChannel)).toBe(false);
      } finally {
        caller.ws.close();
        foreign.ws.close();
      }
    },
  );

  it("refreshes stale guest subscriptions once and binds the new lead on the same socket", async () => {
    const client = await import("../client/client");
    const staleLead = "2a694531-5f2a-41bc-b5e1-7acb04e05486";
    const staleCredits = `user/${staleLead}/ws-replay-test-credits`;
    const staleChat = `user/${staleLead}/ws-replay-test-chat`;
    const current = `user/${LEAD_ID}/ws-replay-test-credits`;
    const hooks: Array<() => void> = [];
    const subscribe = (
      channel: string,
      handle: (data: AnyEndpointEventEnvelope) => void,
    ): (() => void) =>
      client.subscribeToChannel(
        channel,
        "__event__",
        handle,
        () => undefined,
        defaultLocale,
        logger,
        undefined,
        true,
      );
    const received: number[] = [];
    let refreshes = 0;
    const stopRefresh = client.onGuestSocketIdentityChange(() => {
      refreshes++;
      // Commit of the reloaded page: the old effects clean up and the new
      // guest lead, resolved from the cookie by the page loader, subscribes.
      for (const stop of hooks.splice(0)) {
        stop();
      }
      hooks.push(subscribe(current, (data) => received.push(tokenOf(data))));
    });
    try {
      hooks.push(subscribe(staleCredits, () => received.push(-1)));
      hooks.push(subscribe(staleChat, () => received.push(-1)));
      const connected = (): boolean =>
        getLocalBroadcast()?.isChannelLive(current) === true;
      await waitFor(connected, 1_000);
      expect(connected()).toBe(true);
      expect(getLocalBroadcast()?.isChannelLive(staleCredits)).toBe(false);
      expect(getLocalBroadcast()?.isChannelLive(staleChat)).toBe(false);
      expect(server?.clientCount().clients).toBe(1);
      getLocalBroadcast()?.broadcastToAll(
        current,
        "__event__",
        tokenEnvelope(73),
      );
      await waitFor(() => received.length > 0, 1_000);
      expect(received).toEqual([73]);
      expect(refreshes).toBe(1);
    } finally {
      stopRefresh();
      for (const stop of hooks) {
        stop();
      }
    }
  });
});

interface SubscribedAck {
  readonly channel: string;
  readonly cursor: number;
  readonly complete: boolean;
}

function subscribeFrame(
  channel: string,
  since: number | undefined,
  replayLimit?: number,
): string {
  return JSON.stringify({
    type: "subscribe",
    channel,
    locale: defaultLocale,
    replay: true,
    since,
    replayLimit,
  });
}

async function openRawSocket(
  query = "",
  origin?: string,
  sessionCookie?: string,
): Promise<{
  ws: WebSocket;
  frames: string[];
  send: (frame: string) => void;
  nextAck: (channel: string) => Promise<SubscribedAck>;
}> {
  const ws = socketWithLead(
    `ws://${location.host}/ws${query}`,
    origin,
    sessionCookie,
  );
  const frames: string[] = [];
  ws.addEventListener("message", (event) => {
    if (typeof event.data === "string") {
      frames.push(event.data);
    }
  });
  await new Promise<void>((resolve) => {
    ws.addEventListener("open", () => resolve());
  });
  return {
    ws,
    frames,
    send: (frame): void => ws.send(frame),
    nextAck: async (channel): Promise<SubscribedAck> => {
      const isAck = (f: string): boolean =>
        f.startsWith('{"type":"subscribed"') && f.includes(channel);
      await waitFor(() => frames.some(isAck), 5_000);
      const ack: SubscribedAck = JSON.parse(frames.find(isAck) ?? "{}");
      return ack;
    },
  };
}
