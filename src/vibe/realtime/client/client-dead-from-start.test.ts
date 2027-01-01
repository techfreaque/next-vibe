import { afterAll, expect, it, jest, spyOn } from "bun:test";

import type { EndpointLogger } from "../../logger/types";
import { EVENT_STREAM_UNKNOWN } from "../core/event-stream";

/**
 * A connection that opens and dies before the hub's first word: no heartbeat
 * and no confirmation ever came, so no silence was measured and the page
 * waited on it for good.
 */

class TestSocket extends EventTarget {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSING = 2;
  static readonly CLOSED = 3;
  static readonly sockets: TestSocket[] = [];

  readyState = TestSocket.CONNECTING;
  closeReason: string | null = null;
  readonly sent: string[] = [];

  constructor(readonly url: string) {
    super();
    TestSocket.sockets.push(this);
  }

  send(data: string): void {
    this.sent.push(data);
  }

  close(code = 1000, reason = ""): void {
    this.closeReason ??= reason;
    this.readyState = TestSocket.CLOSED;
    this.dispatchEvent(new CloseEvent("close", { code, reason }));
  }

  openSilently(): void {
    this.readyState = TestSocket.OPEN;
    this.dispatchEvent(new Event("open"));
  }
}

/** What the hub says about the page's connection. */
let heardMsAgo = 60_000;
const hubAnswer = spyOn(globalThis, "fetch").mockImplementation(
  Object.assign(
    () =>
      Promise.resolve(
        Response.json({ error: EVENT_STREAM_UNKNOWN, heardMsAgo }),
      ),
    { preconnect: () => undefined },
  ),
);
afterAll(() => hubAnswer.mockRestore());

const fakeDocument = Object.assign(new EventTarget(), {
  visibilityState: "visible",
});
const fakeWindow = Object.assign(new EventTarget(), {
  location: { protocol: "https:", host: "example.com" },
});
for (const [name, value] of [
  ["window", fakeWindow],
  ["document", fakeDocument],
  ["WebSocket", TestSocket],
] as const) {
  Object.defineProperty(globalThis, name, { configurable: true, value });
}
Object.defineProperty(navigator, "onLine", { configurable: true, value: true });

const logger: EndpointLogger = {
  isDebugEnabled: false,
  debug: () => undefined,
  info: () => undefined,
  warn: () => undefined,
  vibe: () => undefined,
  error: () => undefined,
};

it("replaces a connection that died before the hub's first word", async () => {
  jest.useFakeTimers();
  // Both clocks move together, or the page reads the test as a device sleep.
  const startedAt = Date.now();
  const performanceNow = spyOn(performance, "now").mockImplementation(
    () => Date.now() - startedAt,
  );
  const silentFor = async (
    socket: TestSocket,
    limitMs: number,
  ): Promise<number> => {
    const from = Date.now();
    while (Date.now() - from < limitMs && socket.closeReason === null) {
      jest.advanceTimersByTime(100);
      for (let i = 0; i < 20; i++) {
        await Promise.resolve();
      }
    }
    return Date.now() - from;
  };
  const latest = (): TestSocket => {
    const socket = TestSocket.sockets.at(-1);
    if (!socket) {
      expect.unreachable("no connection");
    }
    return socket;
  };
  try {
    const { awaitChannelEvents, subscribeToChannel } = await import("./client");
    const channel = "user/u1/ws-thread-first";
    const release = awaitChannelEvents(channel);
    const unsubscribe = subscribeToChannel(
      channel,
      "__event__",
      () => undefined,
      () => undefined,
      "en-US",
      logger,
    );

    // The question never reached the hub: dead, replaced within seconds.
    const dead = latest();
    dead.openSilently();
    expect(await silentFor(dead, 90_000)).toBeLessThan(20_000);
    expect(dead.closeReason).toBe("resume-probe-silent");

    // The hub heard the question: a large first answer on a slow line. It is
    // not cut early; only the whole deadline without a word ends it.
    heardMsAgo = 0;
    jest.advanceTimersByTime(1_000);
    const slow = latest();
    expect(slow).not.toBe(dead);
    slow.openSilently();
    const waited = await silentFor(slow, 90_000);
    expect(slow.closeReason).toBe("browser-heartbeat-silent");
    expect(waited).toBeGreaterThan(60_000);
    expect(waited).toBeLessThan(76_000);
    release();
    unsubscribe();
  } finally {
    performanceNow.mockRestore();
    jest.useRealTimers();
  }
});
