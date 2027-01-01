import { afterEach, beforeEach, expect, it, jest } from "bun:test";

import {
  recordBrowserEdgeResponse,
  resetBrowserTransportEvidenceForTests,
} from "../../logger/browser-transport-evidence";
import { OperationalOutcome } from "../../logger/operational-outcomes";
import type { EndpointLogger } from "../../logger/types";
import type { ChannelResyncRequest } from "./client";
import {
  EventStreamSocket,
  HELD_STREAM_CLOSE_REASON,
  type RealtimeCloseEvent,
  type RealtimeMessageEvent,
  type RealtimeSocket,
  resetEventStreamModeForTests,
} from "./event-stream-socket";
import { collectPageSocket } from "./page-socket.test-helpers";

/**
 * A visitor's path that never answers a WebSocket upgrade: how fast the page
 * goes live another way, and that nothing published before it was live is
 * lost (T-167; prod 3thVegwKB6zS4A8T, 8YJqDpD3i5wDO2Mv, NhUReZgdh_PnN18B).
 */

type FixtureEvent = RealtimeMessageEvent & RealtimeCloseEvent;

class FakeSocket implements RealtimeSocket {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSING = 2;
  static readonly CLOSED = 3;
  static readonly sockets: FakeSocket[] = [];

  readyState = 0;
  closeReason: string | null = null;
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

  send(): void {}

  close(code = 1000, reason = ""): void {
    this.closeReason = reason;
    if (reason === HELD_STREAM_CLOSE_REASON) {
      // What the real socket does: the page polls from now on.
      new EventStreamSocket(this.url).close(code, reason);
    }
    this.readyState = 3;
    this.emit("close", { code, reason });
  }

  open(): void {
    this.readyState = 1;
    this.emit("open");
    // The hub greets every connection.
    this.emit("message", { data: '{"type":"heartbeat"}' });
  }

  ack(channel: string): void {
    this.emit("message", {
      data: JSON.stringify({
        type: "subscribed",
        channel,
        cursor: 7,
        complete: true,
      }),
    });
  }

  drop(code: number, reason = ""): void {
    this.readyState = 3;
    this.emit("close", { code, reason });
  }

  get isStream(): boolean {
    return this.url.startsWith("https:");
  }
}

const fallbacks: string[] = [];
const logger: EndpointLogger = {
  isDebugEnabled: false,
  debug: () => undefined,
  info: (message, context) => {
    if (
      message === OperationalOutcome.WS_EVENT_STREAM_FALLBACK &&
      context &&
      typeof context === "object" &&
      "reason" in context
    ) {
      fallbacks.push(String(context.reason));
    }
  },
  warn: () => undefined,
  vibe: () => undefined,
  error: () => undefined,
};

for (const [name, value] of [
  [
    "window",
    Object.assign(new EventTarget(), {
      location: { protocol: "https:", host: "example.com" },
    }),
  ],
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

const cleanups: Array<() => void> = [];

async function openPage(
  channel: string,
  streams = true,
): Promise<{
  client: typeof import("./client");
  resyncs: ChannelResyncRequest[];
}> {
  const client = await import("./client");
  if (streams) {
    cleanups.push(
      client.registerEventStreamTransport((url) => new FakeSocket(url)),
    );
  }
  const resyncs: ChannelResyncRequest[] = [];
  cleanups.push(
    client.onChannelResync(channel, (request) => resyncs.push(request)),
    client.subscribeToChannel(
      channel,
      "__event__",
      () => undefined,
      () => undefined,
      "en-US",
      logger,
    ),
  );
  return { client, resyncs };
}

/** Run timers until a new socket appears; it, or the last one after `ms`. */
function nextSocket(after: FakeSocket | undefined, ms: number): FakeSocket {
  for (let i = 0; i < ms / 100 && FakeSocket.sockets.at(-1) === after; i++) {
    jest.advanceTimersByTime(100);
  }
  const socket = FakeSocket.sockets.at(-1);
  expect(socket).toBeDefined();
  expect(socket).not.toBe(after);
  return socket ?? new FakeSocket("");
}

function edgeAnswers(status = 503): void {
  recordBrowserEdgeResponse({
    at: Date.now(),
    requestId: crypto.randomUUID(),
    edgeRequestId: crypto.randomUUID(),
    node: "s2",
    // The default is no success, so the transport race stays out.
    status,
    endpoint: "credits/GET",
  });
}

beforeEach(() => {
  jest.useFakeTimers();
  fallbacks.length = 0;
  resetBrowserTransportEvidenceForTests();
  resetEventStreamModeForTests();
});

afterEach(async () => {
  // The module keeps its transport and backoff: end every case on an open
  // WebSocket, so the next page starts clean.
  const client = await import("./client");
  const openLast = (): void => {
    const last = FakeSocket.sockets.at(-1);
    if (last?.readyState === 0) {
      last.open();
    }
  };
  if (FakeSocket.sockets.at(-1)?.readyState === 3) {
    nextSocket(FakeSocket.sockets.at(-1), 60_000);
  }
  openLast();
  if (client.describeRealtimeTransport().transport === "event-stream") {
    client.probeWebSocketNow(logger);
    openLast(); // the candidate becomes the page's WebSocket
  }
  for (const cleanup of cleanups.splice(0).toReversed()) {
    cleanup();
  }
  FakeSocket.sockets.at(-1)?.close();
  jest.useRealTimers();
});

it("does not read again when the first subscribe is acked on a normal page load", async () => {
  const { resyncs } = await openPage("quick");
  const socket = FakeSocket.sockets.at(-1);
  jest.advanceTimersByTime(800);
  socket?.open();
  socket?.ack("quick");
  expect(resyncs).toEqual([]);
});

it("reads the data again when the first subscribe is only acked after a failed attempt (T-167)", async () => {
  const { resyncs } = await openPage("late");
  const first = FakeSocket.sockets.at(-1);
  first?.drop(1006);
  const second = nextSocket(first, 3_000);
  second.open();
  second.ack("late");
  expect(resyncs).toEqual([{ freshReadRequired: true, beforeFirstAck: true }]);
  // Once: from here on the cursor closes every gap.
  second.drop(1006);
  const third = nextSocket(second, 3_000);
  third.open();
  third.ack("late");
  expect(resyncs).toHaveLength(1);
});

it("reads the data again when the first handshake took longer than a liveness tick", async () => {
  const { resyncs } = await openPage("slow");
  const socket = FakeSocket.sockets.at(-1);
  jest.advanceTimersByTime(9_000);
  socket?.open();
  socket?.ack("slow");
  expect(resyncs).toHaveLength(1);
});

it("asks over the event stream after one hung retry when the page sends no HTTP (prod 8YJqDpD3i5wDO2Mv)", async () => {
  await openPage("reader");
  const first = FakeSocket.sockets.at(-1);
  first?.open();
  first?.ack("reader");
  jest.advanceTimersByTime(60_000);
  first?.drop(1006);
  const droppedAt = Date.now();
  const retry = nextSocket(first, 3_000);
  expect(retry.isStream).toBe(false);
  const stream = nextSocket(retry, 8_000);
  expect(stream.isStream).toBe(true);
  expect(Date.now() - droppedAt).toBeLessThan(7_000);
  expect(fallbacks).toEqual(["handshake-timeout-during-outage"]);
});

it("ends a held stream early and stays on HTTP for the poll (prod 3thVegwKB6zS4A8T)", async () => {
  await openPage("held");
  const upgrade = FakeSocket.sockets.at(-1);
  jest.advanceTimersByTime(2_000);
  edgeAnswers();
  const stream = nextSocket(upgrade, 20_000);
  expect(stream.isStream).toBe(true);
  const askedAt = Date.now();
  jest.advanceTimersByTime(1_000);
  edgeAnswers();
  const poll = nextSocket(stream, 8_000);
  expect(stream.closeReason).toBe(HELD_STREAM_CLOSE_REASON);
  expect(poll.isStream).toBe(true);
  expect(Date.now() - askedAt).toBeLessThan(5_000);
});

it("replaces a held stream that races a hung first upgrade by a poll", async () => {
  const { resyncs } = await openPage("race");
  const upgrade = FakeSocket.sockets.at(-1);
  const startedAt = Date.now();
  jest.advanceTimersByTime(100);
  edgeAnswers(200);
  expect(FakeSocket.sockets.at(-1)).toBe(upgrade);
  jest.advanceTimersByTime(900);
  const stream = nextSocket(upgrade, 100);
  expect(stream.isStream).toBe(true);
  jest.advanceTimersByTime(500);
  edgeAnswers(200);
  const poll = nextSocket(stream, 5_000);
  expect(stream.closeReason).toBe(HELD_STREAM_CLOSE_REASON);
  expect(poll.isStream).toBe(true);
  poll.open();
  poll.ack("race");
  expect(Date.now() - startedAt).toBeLessThan(6_000);
  expect(resyncs).toEqual([{ freshReadRequired: true, beforeFirstAck: true }]);
});

it("polls once after an unanswered stream, then goes back to a WebSocket", async () => {
  await openPage("dead");
  const upgrade = FakeSocket.sockets.at(-1);
  jest.advanceTimersByTime(2_000);
  edgeAnswers();
  const stream = nextSocket(upgrade, 20_000);
  expect(stream.isStream).toBe(true);
  const poll = nextSocket(stream, 20_000);
  expect(poll.isStream).toBe(true);
  expect(nextSocket(poll, 30_000).isStream).toBe(false);
});

it("does not wait behind a hung upgrade ticket call (prod NhUReZgdh_PnN18B)", async () => {
  const { client } = await openPage("ticket", false);
  const answers: Array<(ticket: string) => void> = [];
  cleanups.push(
    client.registerWsTicketProvider(
      () =>
        new Promise<string | null>((resolve) => {
          answers.push(resolve);
        }),
    ),
  );
  const first = FakeSocket.sockets.at(-1);
  first?.drop(1006);
  const second = nextSocket(first, 3_000);
  second.drop(1006);
  expect(client.describeWsTicketState().ticketMode).toBe(true);
  cleanups.push(
    client.registerEventStreamTransport((url) => new FakeSocket(url)),
  );
  const stream = nextSocket(second, 10_000);
  expect(stream.isStream).toBe(true);
  expect(fallbacks).toEqual(["ticket-unanswered"]);
  // The late answer opens nothing.
  const count = FakeSocket.sockets.length;
  for (const answer of answers) {
    answer("late");
  }
  for (let i = 0; i < 5; i++) {
    await Promise.resolve();
  }
  expect(FakeSocket.sockets).toHaveLength(count);

  stream.open();
  stream.ack("ticket");
  client.probeWebSocketNow(logger);
  expect(FakeSocket.sockets).toHaveLength(count);
  answers.at(-1)?.("fresh");
  for (let i = 0; i < 5; i++) {
    await Promise.resolve();
  }
  const candidate = FakeSocket.sockets.at(-1);
  expect(new URL(candidate?.url ?? "").searchParams.get("ticket")).toBe("fresh");
  candidate?.open();
  expect(FakeSocket.sockets).toHaveLength(count + 1);
  expect(candidate?.closeReason).toBeNull();
  expect(stream.closeReason).toBe("transport-switch");
});
