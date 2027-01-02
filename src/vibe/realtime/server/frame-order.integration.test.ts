/**
 * A socket ends in the state its last frame asked for, however long the checks
 * of earlier frames take. A page that closes a list and opens it again sends
 * subscribe, unsubscribe, subscribe and has to end up subscribed (T-212).
 */

import { createServer } from "node:net";

import { spyOn } from "bun:test";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { z } from "zod";

import { AUTH_TOKEN_COOKIE_NAME, LEAD_ID_COOKIE_NAME } from "@/env/constants";

import { defaultLocale } from "../../core/i18n/core/config";
import { db } from "../../database";
import * as wsAuth from "../../identity/auth/ws-auth";
import { sessions } from "../../identity/session/db";
import { createEndpointLogger } from "../../logger/server";
import { createTestSessionToken } from "../../tooling/testing/e2e/auth";
import { resolveTestAdminUser } from "../../tooling/testing/testing-suite/resolve-test-user";
import { getLocalBroadcast } from "../core/local-broadcast";
import type { WaitingSubscribe } from "./pending-subscribes";
import { getPubSubAdapter } from "./pubsub/index";
import { readWebsocketProgress } from "./request-receipts";
import type { WebSocketServerHandle } from "./server";
import * as channelAuth from "./ws-channel-auth";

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

async function waitFor(condition: () => boolean): Promise<void> {
  const start = Date.now();
  while (!condition() && Date.now() - start < 5_000) {
    await delay(10);
  }
}

interface TestSocket {
  ws: WebSocket;
  frames: string[];
  acks: (channel: string) => number;
}

const subscribe = (channel: string): string =>
  JSON.stringify({
    type: "subscribe",
    channel,
    locale: defaultLocale,
    replay: true,
  });
const unsubscribe = (channel: string): string =>
  JSON.stringify({ type: "unsubscribe", channel });

function publish(channel: string, marker: string): void {
  getLocalBroadcast()?.broadcastToAll(channel, "__event__", {
    endpointPath: ["frame-order-test"],
    endpointMethod: "GET",
    eventName: "thread-created",
    responseData: undefined,
    requestData: undefined,
    urlPathParams: {},
    payload: { marker },
    channel,
  });
}

describe("WS frame order", () => {
  const logger = createEndpointLogger(false, defaultLocale);
  let server: WebSocketServerHandle | null = null;
  let port = 0;
  let userId = "";
  let leadId = "";
  let sessionToken = "";

  beforeAll(async () => {
    const user = await resolveTestAdminUser();
    userId = user.id;
    leadId = user.leadId;
    const token = await createTestSessionToken(user);
    expect(token.success).toBe(true);
    sessionToken = token.success ? token.data : "";

    port = await freePort();
    const { startWebSocketServer } = await import("./server");
    server = startWebSocketServer({ port, logger, hostname: "127.0.0.1" });
  }, 90_000);

  afterAll(() => {
    server?.stop();
  });

  async function connect(
    signedIn: boolean,
    token = sessionToken,
    query = "",
  ): Promise<TestSocket> {
    const session = signedIn ? `; ${AUTH_TOKEN_COOKIE_NAME}=${token}` : "";
    const options: Bun.WebSocketOptions = {
      headers: { Cookie: `${LEAD_ID_COOKIE_NAME}=${leadId}${session}` },
    };
    const ws: WebSocket = Reflect.construct(WebSocket, [
      `ws://127.0.0.1:${port}/ws${query}`,
      options,
    ]);
    const frames: string[] = [];
    ws.addEventListener("message", (event) => {
      if (typeof event.data === "string") {
        frames.push(event.data);
      }
    });
    await waitFor(() => ws.readyState === WebSocket.OPEN);
    expect(ws.readyState).toBe(WebSocket.OPEN);
    return {
      ws,
      frames,
      acks: (channel) =>
        frames.filter(
          (frame) =>
            frame.startsWith('{"type":"subscribed"') && frame.includes(channel),
        ).length,
    };
  }

  /** Channel checks pass; the first one of `slowChannel` waits for release. */
  function slowFirstCheck(slowChannel: string): {
    release: () => void;
    restore: () => void;
  } {
    const gate = Promise.withResolvers<void>();
    let first = true;
    const spy = spyOn(channelAuth, "authorizeWsChannel").mockImplementation(
      async (...[, channel]) => {
        if (channel === slowChannel && first) {
          first = false;
          await gate.promise;
        }
        return { allowed: true };
      },
    );
    return {
      release: (): void => gate.resolve(),
      restore: (): void => {
        gate.resolve();
        spy.mockRestore();
      },
    };
  }

  it("keeps a reopened list subscribed when the unsubscribe's account lookup would be slow", async () => {
    const channel = `user/${userId}/ws-frame-order-reopen`;
    const other = `user/${userId}/ws-frame-order-other`;
    const socket = await connect(true);
    const slow = Promise.withResolvers<void>();
    let lookups = 0;
    const lookup = spyOn(wsAuth, "checkWsAccountAccess").mockImplementation(
      async () => {
        lookups += 1;
        if (lookups === 2) {
          await slow.promise;
        }
        return "active";
      },
    );
    try {
      socket.ws.send(subscribe(channel));
      socket.ws.send(unsubscribe(channel));
      socket.ws.send(subscribe(channel));
      socket.ws.send(subscribe(other));
      await waitFor(() => socket.acks(other) > 0 && socket.acks(channel) > 0);
      slow.resolve();
      await delay(100);

      publish(channel, "after-reopen");
      await waitFor(() =>
        socket.frames.some((f) => f.includes("after-reopen")),
      );
      expect(socket.frames.some((f) => f.includes("after-reopen"))).toBe(true);
      // The open connection was checked when it connected.
      expect(lookups).toBe(0);
    } finally {
      slow.resolve();
      lookup.mockRestore();
      socket.ws.close();
    }
  }, 90_000);

  it.each([
    ["a signed-in user", true],
    ["a guest", false],
  ])(
    "ends unsubscribed for %s when the list closes during a slow channel check",
    async (_label, signedIn) => {
      const channel = `user/${signedIn ? userId : leadId}/ws-frame-order-close`;
      const other = `user/${signedIn ? userId : leadId}/ws-frame-order-parallel`;
      const socket = await connect(signedIn);
      const check = slowFirstCheck(channel);
      try {
        socket.ws.send(subscribe(channel));
        socket.ws.send(unsubscribe(channel));
        socket.ws.send(subscribe(other));
        // Another channel does not wait for the slow one.
        await waitFor(() => socket.acks(other) === 1);
        expect(socket.acks(other)).toBe(1);
        expect(socket.acks(channel)).toBe(0);

        check.release();
        await delay(100);
        expect(socket.acks(channel)).toBe(0);
        publish(channel, "after-close");
        publish(other, "other-event");
        await waitFor(() =>
          socket.frames.some((f) => f.includes("other-event")),
        );
        expect(socket.frames.some((f) => f.includes("other-event"))).toBe(true);
        expect(socket.frames.some((f) => f.includes("after-close"))).toBe(
          false,
        );
      } finally {
        check.restore();
        socket.ws.close();
      }
    },
    90_000,
  );

  it("subscribes a reopened list while the first subscribe's check still hangs", async () => {
    const channel = `user/${userId}/ws-frame-order-hang`;
    const socket = await connect(true);
    const check = slowFirstCheck(channel);
    try {
      socket.ws.send(subscribe(channel));
      socket.ws.send(unsubscribe(channel));
      socket.ws.send(subscribe(channel));
      await waitFor(() => socket.acks(channel) === 1);
      expect(socket.acks(channel)).toBe(1);

      check.release();
      await delay(100);
      publish(channel, "after-hang");
      await waitFor(() => socket.frames.some((f) => f.includes("after-hang")));
      expect(
        socket.frames.filter((f) => f.includes("after-hang")),
      ).toHaveLength(1);
      expect(socket.acks(channel)).toBe(1);
    } finally {
      check.restore();
      socket.ws.close();
    }
  }, 90_000);

  it.each([
    ["a retried socket", "&retry=1"],
    ["a socket that connected at once", ""],
  ])("names what a repeated subscribe waits for on %s", async (_label, retry) => {
    const channel = `user/${userId}/ws-frame-order-repeat${retry ? "-retry" : ""}`;
    const requestId = crypto.randomUUID();
    const socket = await connect(
      true,
      sessionToken,
      `?requestId=${requestId}${retry}`,
    );
    const check = slowFirstCheck(channel);
    const waiting = async (): Promise<WaitingSubscribe[] | undefined> =>
      (await readWebsocketProgress(requestId))?.waitingSubscribes;
    try {
      socket.ws.send(subscribe(channel));
      await delay(50);
      expect(await waiting()).toBeUndefined();

      socket.ws.send(subscribe(channel));
      await waitFor(() => socket.acks(channel) === 1);
      expect(await waiting()).toEqual([
        { stage: "authorize", waitedMs: expect.any(Number) },
      ]);

      check.release();
      await delay(100);
      // Answered here: a third subscribe means the page did not get the answer.
      socket.ws.send(subscribe(channel));
      await delay(100);
      expect(await waiting()).toEqual([]);
    } finally {
      check.restore();
      socket.ws.close();
    }
  }, 90_000);

  it("leaves a reopened list's replay alone when the closed one's replay ends late", async () => {
    const channel = `user/${userId}/ws-frame-order-replay`;
    const socket = await connect(true);
    const gates = [
      Promise.withResolvers<void>(),
      Promise.withResolvers<void>(),
    ];
    let reads = 0;
    const read = spyOn(getPubSubAdapter(), "prepareReplay").mockImplementation(
      async () => {
        const gate = gates[reads];
        reads += 1;
        await gate?.promise;
        return { cursor: 0, complete: true, events: [] };
      },
    );
    try {
      socket.ws.send(subscribe(channel));
      await waitFor(() => reads === 1);
      socket.ws.send(unsubscribe(channel));
      socket.ws.send(subscribe(channel));
      await waitFor(() => reads === 2);

      gates[0]?.resolve();
      await delay(100);
      publish(channel, "during-replay");
      await delay(100);
      // Only the reopened list's own replay may answer or let events through.
      expect(socket.acks(channel)).toBe(0);
      expect(socket.frames.some((f) => f.includes("during-replay"))).toBe(
        false,
      );

      gates[1]?.resolve();
      await waitFor(() => socket.acks(channel) === 1);
      expect(socket.acks(channel)).toBe(1);
      expect(
        socket.frames.filter((f) => f.includes("during-replay")),
      ).toHaveLength(1);
    } finally {
      for (const gate of gates) {
        gate.resolve();
      }
      read.mockRestore();
      socket.ws.close();
    }
  }, 90_000);

  it("asks the first subscriber to refetch when its page-read replay fails", async () => {
    const channel = `user/${userId}/ws-frame-order-read-failed`;
    const socket = await connect(true);
    const read = spyOn(getPubSubAdapter(), "prepareReplay").mockRejectedValueOnce(
      new Error("fixture replay unavailable"),
    );
    try {
      socket.ws.send(JSON.stringify({
        type: "subscribe",
        channel,
        locale: defaultLocale,
        replay: true,
        readAgeMs: 200,
      }));
      await waitFor(() => socket.acks(channel) === 1);
      expect(socket.frames.find((frame) => frame.includes(channel))).toContain(
        '"complete":false',
      );
    } finally {
      read.mockRestore();
      socket.ws.close();
    }
  }, 90_000);

  it("identifies which page snapshot a replay gap belongs to and bounds its age", async () => {
    const channel = `user/${userId}/ws-frame-order-read-check`;
    const socket = await connect(true);
    const cursor = (Date.now() - 3_000) * 1000;
    const read = spyOn(getPubSubAdapter(), "prepareReplay").mockResolvedValueOnce({
      cursor,
      complete: false,
      events: [],
    });
    try {
      socket.ws.send(JSON.stringify({
        type: "subscribe",
        channel,
        locale: defaultLocale,
        replay: true,
        readAt: Date.now() - 5_000,
        readCheckId: 27,
      }));
      await waitFor(() => socket.acks(channel) === 1);
      const ack = z.object({
        complete: z.literal(false),
        cursor: z.literal(cursor),
        readCheckId: z.literal(27),
        readGapAgeMs: z.number().int().min(2_000),
      }).safeParse(JSON.parse(socket.frames.at(-1) ?? "{}"));
      expect(ack.success).toBe(true);
    } finally {
      read.mockRestore();
      socket.ws.close();
    }
  }, 90_000);

  it("acks a repeated subscribe of an open channel and delivers each event once", async () => {
    const channel = `user/${userId}/ws-frame-order-repeat`;
    const socket = await connect(true);
    try {
      socket.ws.send(subscribe(channel));
      await waitFor(() => socket.acks(channel) === 1);
      const ack = z
        .object({ cursor: z.number() })
        .parse(JSON.parse(socket.frames.at(-1) ?? "{}"));

      // What the page sends to confirm delivery while it stays subscribed.
      const confirm = JSON.stringify({
        type: "subscribe",
        channel,
        locale: defaultLocale,
        replay: true,
        since: ack.cursor,
        resumeProbe: true,
      });
      socket.ws.send(confirm);
      publish(channel, "during-confirm");
      await waitFor(() => socket.acks(channel) === 2);
      publish(channel, "after-confirm");
      await waitFor(() =>
        socket.frames.some((f) => f.includes("after-confirm")),
      );

      expect(socket.acks(channel)).toBe(2);
      // A replayed event repeats its seq; the client applies each seq once.
      const seqs = (marker: string): number => {
        const found = socket.frames
          .filter((f) => f.includes(marker))
          .flatMap((f) => [...f.matchAll(/"seq":(\d+)/g)].map((m) => m[1]));
        return new Set(found).size;
      };
      expect(seqs("during-confirm")).toBe(1);
      expect(seqs("after-confirm")).toBe(1);
    } finally {
      socket.ws.close();
    }
  }, 90_000);

  it("closes the open connection of an account that lost access on the next tick", async () => {
    const socket = await connect(true);
    const closed = Promise.withResolvers<number>();
    socket.ws.addEventListener("close", (event) => closed.resolve(event.code));
    const active = spyOn(wsAuth, "activeWsAccounts").mockResolvedValue(
      new Set(),
    );
    try {
      // Closes on the server's next heartbeat tick.
      expect(await closed.promise).toBe(1008);
    } finally {
      active.mockRestore();
    }
  }, 90_000);

  it("closes only the connections of a session that ended elsewhere", async () => {
    const kept = await connect(true);
    const otherSession = await createTestSessionToken(
      await resolveTestAdminUser(),
    );
    expect(otherSession.success).toBe(true);
    if (!otherSession.success) {
      return;
    }
    const ended = await connect(true, otherSession.data);
    const closed = Promise.withResolvers<number>();
    ended.ws.addEventListener("close", (event) => closed.resolve(event.code));
    let keptClosed = false;
    kept.ws.addEventListener("close", () => {
      keptClosed = true;
    });
    try {
      expect(ended.ws.readyState).toBe(WebSocket.OPEN);
      await db.delete(sessions).where(eq(sessions.token, otherSession.data));
      expect(await closed.promise).toBe(1008);
      await delay(100);
      expect(keptClosed).toBe(false);
    } finally {
      kept.ws.close();
      ended.ws.close();
    }
  }, 90_000);
});
