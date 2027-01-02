import { afterEach, beforeEach, expect, it, jest } from "bun:test";

import { resetBrowserTransportEvidenceForTests } from "../../logger/browser-transport-evidence";
import { OperationalOutcome } from "../../logger/operational-outcomes";
import type { EndpointLogger } from "../../logger/types";
import {
  type RealtimeCloseEvent,
  type RealtimeMessageEvent,
  type RealtimeSocket,
  resetEventStreamModeForTests,
} from "./event-stream-socket";
import { collectPageSocket } from "./page-socket.test-helpers";

/**
 * A deadline starts the next attempt and ends nothing: the first attempt to
 * open carries the channels, once, and the others leave quietly.
 */

type FixtureEvent = RealtimeMessageEvent & RealtimeCloseEvent;

class FakeSocket implements RealtimeSocket {
  static readonly sockets: FakeSocket[] = [];

  readyState = 0;
  closedWith: { code: number; reason: string } | null = null;
  readonly sent: string[] = [];
  private readonly listeners = new Map<
    string,
    Set<(event: FixtureEvent) => void>
  >();

  constructor(readonly url: string) {
    collectPageSocket(FakeSocket.sockets, this);
  }

  addEventListener(type: "open" | "error", listener: () => void): void;
  addEventListener(
    type: "message",
    listener: (event: RealtimeMessageEvent) => void,
  ): void;
  addEventListener(
    type: "close",
    listener: (event: RealtimeCloseEvent) => void,
  ): void;
  addEventListener(
    type: string,
    listener: (event: FixtureEvent) => void,
  ): void {
    const listeners = this.listeners.get(type) ?? new Set();
    listeners.add(listener);
    this.listeners.set(type, listeners);
  }

  private emit(type: string, event: Partial<FixtureEvent> = {}): void {
    for (const listener of this.listeners.get(type) ?? []) {
      listener({ code: 0, reason: "", wasClean: false, data: "", ...event });
    }
  }

  send(frame: string): void {
    this.sent.push(frame);
  }

  close(code = 1000, reason = ""): void {
    this.closedWith = { code, reason };
    this.readyState = 3;
    this.emit("close", { code, reason });
  }

  open(): void {
    this.readyState = 1;
    this.emit("open");
  }

  frame(data: string): void {
    this.emit("message", { data });
  }

  drop(code: number): void {
    this.readyState = 3;
    this.emit("close", { code });
  }

  get isStream(): boolean {
    return this.url.startsWith("https:");
  }

  get subscribes(): number {
    return this.sent.filter((frame) => frame.includes('"type":"subscribe"'))
      .length;
  }
}

const restored: string[] = [];
const logger: EndpointLogger = {
  isDebugEnabled: false,
  debug: () => undefined,
  info: (message, context) => {
    if (message === OperationalOutcome.WS_TRANSPORT_RESTORED) {
      restored.push(JSON.stringify(context));
    }
  },
  warn: () => undefined,
  vibe: () => undefined,
  error: () => undefined,
};

const fakeWindow = Object.assign(new EventTarget(), {
  location: { protocol: "https:", host: "example.com" },
});
for (const [name, value] of [
  ["window", fakeWindow],
  [
    "document",
    Object.assign(new EventTarget(), {
      visibilityState: "visible",
      cookie: "",
    }),
  ],
  ["WebSocket", FakeSocket],
] as const) {
  Object.defineProperty(globalThis, name, { configurable: true, value });
}
Object.defineProperty(navigator, "onLine", { configurable: true, value: true });

const CHANNEL = "user/u1/ws-overdue";
const RACE_LOST = { code: 1000, reason: "transport-race" };
const cleanups: Array<() => void> = [];
let received: string[] = [];
let client: typeof import("./client");

const event = (seq: number): string =>
  JSON.stringify({
    channel: CHANNEL,
    event: "__event__",
    seq,
    data: { payload: { reply: `text ${String(seq)}` } },
  });
const acknowledged = (cursor: number): string =>
  JSON.stringify({
    type: "subscribed",
    channel: CHANNEL,
    cursor,
    complete: true,
  });

function nextSocket(after: FakeSocket, ms: number): FakeSocket {
  for (let i = 0; i < ms / 100 && FakeSocket.sockets.at(-1) === after; i++) {
    jest.advanceTimersByTime(100);
  }
  const socket = FakeSocket.sockets.at(-1);
  if (!socket || socket === after) {
    expect.unreachable("no further attempt");
  }
  return socket;
}

/** A live page loses its connection; its first retry hangs past the deadline. */
async function openHungRetry(): Promise<{
  upgrade: FakeSocket;
  stream: FakeSocket;
}> {
  client = await import("./client");
  cleanups.push(
    client.registerEventStreamTransport((url) => new FakeSocket(url)),
    client.subscribeToChannel<{ payload: { reply?: string } }>(
      CHANNEL,
      "__event__",
      ({ payload }) => received.push(payload?.reply ?? ""),
      () => undefined,
      "en-US",
      logger,
    ),
  );
  let first = FakeSocket.sockets.at(-1);
  first?.open();
  if (first?.isStream) {
    // The case before ended on the stream: back to a WebSocket first.
    client.probeWebSocketNow(logger);
    first = FakeSocket.sockets.at(-1);
    first?.open();
    first?.frame('{"type":"heartbeat"}');
  }
  if (!first) {
    expect.unreachable("no connection");
  }
  first.frame(acknowledged(7));
  restored.length = 0;
  jest.advanceTimersByTime(60_000);
  first.drop(1006);
  const upgrade = nextSocket(first, 3_000);
  const stream = nextSocket(upgrade, 8_000);
  expect([upgrade.isStream, stream.isStream]).toEqual([false, true]);
  expect(upgrade.closedWith).toBeNull();
  return { upgrade, stream };
}

beforeEach(() => {
  jest.useFakeTimers();
  resetBrowserTransportEvidenceForTests();
  resetEventStreamModeForTests();
  FakeSocket.sockets.length = 0;
  received = [];
  restored.length = 0;
});

afterEach(() => {
  for (const cleanup of cleanups.splice(0).toReversed()) {
    cleanup();
  }
  fakeWindow.dispatchEvent(new Event("pagehide"));
  fakeWindow.dispatchEvent(new Event("pageshow"));
  jest.useRealTimers();
});

it("lets the attempt past its deadline win, subscribes once and ends the other quietly", async () => {
  const { upgrade, stream } = await openHungRetry();
  upgrade.open();
  expect(stream.closedWith).toEqual(RACE_LOST);
  expect(upgrade.closedWith).toBeNull();
  expect([upgrade.subscribes, stream.subscribes]).toEqual([1, 0]);
  expect(client.describeRealtimeTransport().transport).toBe("websocket");
  upgrade.frame(acknowledged(7));
  upgrade.frame(event(8));
  // What the loser still delivers, or its late open, changes nothing.
  stream.frame(event(8));
  stream.frame(event(9));
  stream.open();
  expect(received).toEqual(["text 8"]);
  expect([upgrade.subscribes, stream.subscribes]).toEqual([1, 0]);
  expect(restored).toHaveLength(1);
  expect(restored[0]).toContain('"openedPastDeadline":true');
  // No attempt is left over that would replace the connection.
  const count = FakeSocket.sockets.length;
  jest.advanceTimersByTime(20_000);
  expect(FakeSocket.sockets).toHaveLength(count);
  expect(upgrade.closedWith).toBeNull();
});

it("waits for the running upgrade again when the second attempt fails at once", async () => {
  const { upgrade, stream } = await openHungRetry();
  const count = FakeSocket.sockets.length;
  stream.drop(1006);
  jest.advanceTimersByTime(8_000);
  // A second upgrade would only queue behind this one in the browser.
  expect(FakeSocket.sockets).toHaveLength(count);
  expect(upgrade.closedWith).toBeNull();
  upgrade.open();
  upgrade.frame(acknowledged(7));
  upgrade.frame(event(8));
  expect(upgrade.subscribes).toBe(1);
  expect(received).toEqual(["text 8"]);
});

it("gives an upgrade up after 30 s, when a fresh one takes its place", async () => {
  const { upgrade } = await openHungRetry();
  const startedAt = Date.now();
  const earlier = new Set(FakeSocket.sockets);
  const isFresh = (socket: FakeSocket): boolean =>
    !socket.isStream && !earlier.has(socket);
  for (let i = 0; i < 600 && !FakeSocket.sockets.some(isFresh); i++) {
    jest.advanceTimersByTime(100);
  }
  expect(upgrade.closedWith).toEqual({
    code: 4003,
    reason: "reconnect-handshake-timeout",
  });
  expect(Date.now() - startedAt).toBeGreaterThan(20_000);
  const upgradesInFlight = FakeSocket.sockets.filter(
    (socket) => !socket.isStream && socket.readyState === 0,
  );
  expect(upgradesInFlight).toHaveLength(1);
});

it("leaves no attempt running behind a page that leaves", async () => {
  const { upgrade, stream } = await openHungRetry();
  fakeWindow.dispatchEvent(new Event("pagehide"));
  expect(upgrade.closedWith?.code).toBe(1000);
  expect(stream.closedWith?.code).toBe(1000);
});

it("ends the attempt past its deadline when the second one opens first", async () => {
  const { upgrade, stream } = await openHungRetry();
  stream.open();
  expect(upgrade.closedWith).toEqual(RACE_LOST);
  upgrade.open();
  upgrade.frame(event(8));
  expect([upgrade.subscribes, stream.subscribes]).toEqual([0, 1]);
  stream.frame(acknowledged(7));
  stream.frame(event(8));
  expect(received).toEqual(["text 8"]);
  expect(restored).toHaveLength(1);
});
