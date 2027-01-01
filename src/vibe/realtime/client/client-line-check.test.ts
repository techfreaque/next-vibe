import { afterEach, beforeEach, expect, it, jest, spyOn } from "bun:test";

import { pageLifecycle } from "../../logger/page-lifecycle";
import type { EndpointLogger } from "../../logger/types";
import { EVENT_STREAM_UNKNOWN } from "../core/event-stream";
import type {
  RealtimeCloseEvent,
  RealtimeMessageEvent,
  RealtimeSocket,
} from "./event-stream-socket";
import { askHub } from "./line-check";

/**
 * A page that lost its connection returns within seconds after the line works
 * again, not at the end of a fixed wait (T-167: 53 s until a finished video
 * showed). One small question to the hub decides that, and also whether a
 * silent connection is dead or only waits on a slow line.
 */

type FixtureEvent = RealtimeMessageEvent & RealtimeCloseEvent;

class TestSocket implements RealtimeSocket {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSING = 2;
  static readonly CLOSED = 3;
  static readonly sockets: TestSocket[] = [];

  readyState = TestSocket.CONNECTING;
  closeRequest: { code: number; reason: string } | null = null;
  readonly sent: string[] = [];
  private readonly listeners = new Map<
    string,
    Set<(event: FixtureEvent) => void>
  >();

  constructor(readonly url: string) {
    TestSocket.sockets.push(this);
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

  send(data: string): void {
    this.sent.push(data);
  }

  close(code = 1000, reason = ""): void {
    this.closeRequest = { code, reason };
    this.drop();
  }

  /** Opens, but nothing more arrives: the line died right after. */
  openSilently(): void {
    this.readyState = TestSocket.OPEN;
    this.emit("open");
  }

  open(): void {
    this.openSilently();
    this.receive({ type: "heartbeat" });
    this.receive({ type: "subscribed", channel, cursor: 5, complete: true });
  }

  drop(reason = ""): void {
    if (this.readyState === TestSocket.CLOSED) {
      return;
    }
    this.readyState = TestSocket.CLOSED;
    this.emit("close", { code: 1006, reason });
  }

  receive(frame: object): void {
    this.emit("message", { data: JSON.stringify(frame) });
  }
}

const channel = "user/u1/ws-line";
const logger: EndpointLogger = {
  isDebugEnabled: false,
  debug: () => undefined,
  info: () => undefined,
  warn: () => undefined,
  vibe: () => undefined,
  error: () => undefined,
};

const fakeDocument = Object.assign(new EventTarget(), {
  visibilityState: "visible",
  cookie: "",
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

let lineWorks = true;
let questions = 0;
/** When the hub last heard from the connection, in its answer; null: unsaid. */
let heardAt: number | null = null;
const restore: Array<() => void> = [];
/** The client keeps its times between tests: the clock never goes back. */
let clock = Date.now();

beforeEach(() => {
  jest.useFakeTimers();
  jest.setSystemTime(clock);
  // Both clocks move together, or the page reads the test as a device sleep.
  const startedAt = Date.now();
  const performanceNow = spyOn(performance, "now").mockImplementation(
    () => Date.now() - startedAt,
  );
  const hub = spyOn(globalThis, "fetch").mockImplementation(
    Object.assign(
      () => {
        questions++;
        return lineWorks
          ? Promise.resolve(
              Response.json({
                error: EVENT_STREAM_UNKNOWN,
                ...(heardAt !== null && { heardMsAgo: Date.now() - heardAt }),
              }),
            )
          : Promise.reject(new TypeError("Failed to fetch"));
      },
      { preconnect: () => undefined },
    ),
  );
  restore.push(
    () => performanceNow.mockRestore(),
    () => hub.mockRestore(),
  );
  lineWorks = true;
  questions = 0;
  heardAt = null;
  fakeDocument.visibilityState = "visible";
});

afterEach(() => {
  // Timers of the shared client end here, not with the fake clock.
  jest.advanceTimersByTime(10_000);
  clock = Date.now() + 1_000;
  for (const undo of restore.splice(0)) {
    undo();
  }
  jest.useRealTimers();
});

it("asks over a socket of its own when HTTP leaves the question waiting", async () => {
  // Firefox: every request waits on an HTTP/2 connection that died unnoticed.
  spyOn(globalThis, "fetch").mockReturnValueOnce(new Promise(() => undefined));
  const before = TestSocket.sockets.length;
  const answer = askHub(4_000, "a-connection");
  await pass(900);
  expect(TestSocket.sockets.length).toBe(before);
  await pass(200);
  const socket = latest();
  expect(TestSocket.sockets.length).toBe(before + 1);
  expect(socket.url).toContain(
    "/ws/events?lp=1&streamId=line-check&connection=a-connection",
  );
  socket.open();
  socket.receive({ error: EVENT_STREAM_UNKNOWN, heardMsAgo: 11_000 });
  expect(await answer).toEqual({
    answered: true,
    heardMsAgo: 11_000,
    requestArrived: null,
  });
  expect(socket.closeRequest).not.toBeNull();
});

it("asks no second time when HTTP fails at once", async () => {
  lineWorks = false;
  const before = TestSocket.sockets.length;
  expect(await askHub(4_000)).toEqual({
    answered: false,
    heardMsAgo: null,
    requestArrived: null,
  });
  await pass(4_000);
  expect(TestSocket.sockets.length).toBe(before);
});

it("rejects a hub-shaped answer carried by a failed HTTP response", async () => {
  spyOn(globalThis, "fetch").mockResolvedValueOnce(
    Response.json(
      { error: EVENT_STREAM_UNKNOWN, heardMsAgo: 0 },
      { status: 503 },
    ),
  );
  expect(await askHub(1_000)).toEqual({
    answered: false,
    heardMsAgo: null,
    requestArrived: null,
  });
});

it("leaves a failed question as evidence that HTTP was down too", async () => {
  const { browserHttpPathSince, resetBrowserTransportEvidenceForTests } =
    await import("../../logger/browser-transport-evidence");
  resetBrowserTransportEvidenceForTests();
  const since = Date.now();
  lineWorks = false;
  expect((await askHub(1_000)).answered).toBe(false);
  expect(browserHttpPathSince(since)).toMatchObject({
    edgeAnswered: false,
    lastFailure: { afterMs: 0 },
  });
});

/** Moves the clock in small steps so that answers arrive in between. */
async function pass(ms: number, step?: () => void): Promise<void> {
  for (let at = 0; at < ms; at += 100) {
    jest.advanceTimersByTime(100);
    // The page's own tick, which the fake timers of a later test no longer run.
    pageLifecycle().checkDeviceSleep();
    for (let i = 0; i < 20; i++) {
      await Promise.resolve();
    }
    step?.();
  }
}

const latest = (): TestSocket => {
  const socket = TestSocket.sockets.at(-1);
  if (!socket) {
    // oxlint-disable-next-line restricted/restricted-syntax -- a test without a socket cannot continue
    throw new Error("the client opened no socket");
  }
  return socket;
};

async function openPage(): Promise<{ socket: TestSocket; leave: () => void }> {
  const { subscribeToChannel } = await import("./client");
  const leave = subscribeToChannel(
    channel,
    "__event__",
    () => undefined,
    () => undefined,
    "en-US",
    logger,
  );
  // A failed test must not leave its subscription to the next one.
  restore.push(leave);
  await pass(500);
  const socket = latest();
  socket.open();
  await pass(200);
  return { socket, leave };
}

/** The line is cut: every attempt fails until it is back. */
async function cutFor(ms: number, socket: TestSocket): Promise<void> {
  lineWorks = false;
  socket.drop();
  await pass(ms, () => latest().drop());
}

it("returns within seconds after a long outage, and asks nothing while hidden", async () => {
  const { socket, leave } = await openPage();
  expect(questions).toBe(0);
  await cutFor(120_000, socket);
  const attempts = TestSocket.sockets.length;
  // Every 3 to 6 s, not more.
  expect(questions).toBeGreaterThanOrEqual(18);
  expect(questions).toBeLessThanOrEqual(40);

  fakeDocument.visibilityState = "hidden";
  await pass(6_000, () => latest().drop());
  questions = 0;
  await pass(60_000, () => latest().drop());
  expect(questions).toBe(0);
  fakeDocument.visibilityState = "visible";
  fakeDocument.dispatchEvent(new Event("visibilitychange"));
  await pass(20_000, () => latest().drop());

  lineWorks = true;
  const before = TestSocket.sockets.length;
  expect(before).toBeGreaterThanOrEqual(attempts);
  await pass(6_500);
  expect(TestSocket.sockets.length).toBe(before + 1);
  latest().open();
  questions = 0;
  await pass(15_000);
  expect(questions).toBe(0);
  leave();
});

it("slows down when the hub answers but no connection opens", async () => {
  const { socket, leave } = await openPage();
  socket.drop();
  await pass(120_000, () => latest().drop());
  const before = TestSocket.sockets.length;
  await pass(120_000, () => latest().drop());
  // Not one attempt for each of the roughly 27 answers.
  expect(TestSocket.sockets.length - before).toBeLessThanOrEqual(6);
  fakeWindow.dispatchEvent(new Event("pointerdown"));
  latest().open();
  await pass(500);
  leave();
});

it("gives a retry as long as this line just needed to connect", async () => {
  // Prod 76VcMk1v9iafeBT3: opened after 10.9 s, retries cut at 5 and 10.3 s.
  const { socket, leave } = await openPage();
  const openAfter = async (ms: number, previous: TestSocket): Promise<void> => {
    await pass(1_500);
    const retry = latest();
    expect(retry).not.toBe(previous);
    await pass(ms);
    expect(retry.closeRequest).toBeNull();
    retry.open();
    await pass(200);
  };
  socket.drop();
  await openAfter(3_000, socket);
  const slow = latest();
  slow.drop();
  // Longer than the 5 s a first retry gets on a line that connects quickly.
  await openAfter(6_000, slow);
  const slower = latest();
  slower.drop();
  // The hub answers all the while, which cuts an upgrade at 8 s elsewhere.
  await openAfter(11_000, slower);

  // Connects quickly again: a stuck first retry is renewed after 5 s again.
  const quick = latest();
  quick.drop();
  await openAfter(0, quick);
  const last = latest();
  last.drop();
  await pass(1_500);
  const stuck = latest();
  await pass(5_000);
  expect(stuck.closeRequest?.code).toBe(4003);
  latest().open();
  await pass(500);
  leave();
});

it("a click or key press tries at once, at most every 2 s", async () => {
  const { socket, leave } = await openPage();
  await cutFor(90_000, socket);
  const before = TestSocket.sockets.length;
  fakeWindow.dispatchEvent(new Event("keydown"));
  expect(TestSocket.sockets.length).toBe(before + 1);
  latest().drop();
  fakeWindow.dispatchEvent(new Event("keydown"));
  expect(TestSocket.sockets.length).toBe(before + 1);
  await pass(2_000, () => latest().drop());
  fakeWindow.dispatchEvent(new Event("pointerdown"));
  latest().open();
  await pass(500);
  // Connected: input costs nothing.
  const connected = TestSocket.sockets.length;
  fakeWindow.dispatchEvent(new Event("keydown"));
  expect(TestSocket.sockets.length).toBe(connected);
  leave();
});

it("keeps a silent connection while the line itself is silent, and after a late answer", async () => {
  const { socket, leave } = await openPage();
  // The line stalls: neither the socket nor the hub answers.
  lineWorks = false;
  fakeDocument.dispatchEvent(new Event("resume"));
  await pass(15_000);
  expect(questions).toBeGreaterThan(0);
  expect(socket.closeRequest).toBeNull();
  // The stall ends: the held-back frames arrive right behind the answer.
  lineWorks = true;
  await pass(500);
  socket.receive({ type: "subscribed", channel, cursor: 5, complete: true });
  await pass(8_000);
  expect(socket.closeRequest).toBeNull();
  leave();
});

it.each([
  { heard: "before the question", closedAfter3s: true },
  { heard: "after the question", closedAfter3s: false },
])(
  "a woken page replaces a silent socket early only when the hub never got its question: heard $heard",
  async ({ closedAfter3s }) => {
    // An earlier test may have used up the one replacement on proof.
    await pass(70_000);
    const { socket: first, leave } = await openPage();
    // A fresh connection whose quick ack is measured: the question is due in 2 s.
    first.drop();
    await pass(600);
    const socket = latest();
    socket.open();
    const before = Date.now();
    await pass(300);
    fakeDocument.dispatchEvent(new Event("resume"));
    heardAt = closedAfter3s ? before : Date.now() + 1;
    // Once it is closed the page has no connection and asks at a random moment
    // whether the line is back: only questions about this socket count.
    let askedAboutSocket = 0;
    await pass(3_500, () => {
      if (socket.closeRequest === null) {
        askedAboutSocket = questions;
      }
    });
    expect(askedAboutSocket).toBe(1);
    expect(socket.closeRequest !== null).toBe(closedAfter3s);
    if (!closedAfter3s) {
      // The slow phone line delivers the answer after all: nothing reconnects.
      socket.receive({
        type: "subscribed",
        channel,
        cursor: 5,
        complete: true,
      });
      await pass(8_000);
      expect(socket.closeRequest).toBeNull();
    }
    leave();
  },
);

it("a busy page hears the answer that waited behind its own timer", async () => {
  const { socket: first, leave } = await openPage();
  // A fresh connection: nothing measured yet, the question may take 5 s.
  first.drop();
  await pass(600);
  const socket = latest();
  socket.open();
  await pass(200);
  fakeDocument.dispatchEvent(new Event("resume"));
  await pass(5_200);
  // Unanswered, but the hub answers over HTTP.
  expect(questions).toBe(1);
  expect(socket.closeRequest).toBeNull();
  // The page is busy for 3 s: its overdue timer runs before the message that
  // arrived meanwhile.
  jest.setSystemTime(Date.now() + 3_000);
  await pass(1_000);
  expect(socket.closeRequest).toBeNull();
  socket.receive({ type: "subscribed", channel, cursor: 5, complete: true });
  await pass(8_000);
  expect(socket.closeRequest).toBeNull();
  leave();
});

it.each([
  { reason: "", waitMs: 6_500 },
  { reason: "event-stream-read-failed:TypeError", waitMs: 500 },
  { reason: "long-poll-network:response-body", waitMs: 500 },
])(
  "races a stalled HTTP recovery with a WebSocket: $reason",
  async ({ reason, waitMs }) => {
    const reconnectJitter = spyOn(Math, "random").mockReturnValue(0);
    restore.push(() => reconnectJitter.mockRestore());
    const { describeRealtimeTransport, registerEventStreamTransport } =
      await import("./client");
    const streams: TestSocket[] = [];
    const unregister = registerEventStreamTransport((url) => {
      const stream = new TestSocket(url);
      streams.push(stream);
      return stream;
    });
    const { socket, leave } = await openPage();
    // Upgrades fail until the page uses the stream.
    socket.drop();
    for (
      let elapsed = 0;
      elapsed < 30_000 && streams.length === 0;
      elapsed += 100
    ) {
      await pass(100, () => {
        if (latest().url.startsWith("wss:")) {
          latest().drop();
        }
      });
    }
    expect(describeRealtimeTransport().transport).toBe("event-stream");
    streams.at(-1)?.open();
    await pass(1_000);

    // Neither replacement HTTP requests nor the line check get an answer.
    // When the original close identified a failed body, that is enough to race.
    lineWorks = reason === "";
    streams.at(-1)?.drop(reason);
    const before = TestSocket.sockets.length;
    const upgrades = (): TestSocket[] =>
      TestSocket.sockets.slice(before).filter((s) => s.url.startsWith("wss:"));
    await pass(waitMs);
    expect(upgrades()).toHaveLength(1);
    upgrades()[0]?.open();
    await pass(500);
    expect(describeRealtimeTransport().transport).toBe("websocket");
    leave();
    upgrades()[0]?.drop();
    unregister();
  },
);

/** The page runs on the event stream; returns the streams it opened. */
async function openStreamPage(): Promise<{
  streams: TestSocket[];
  leave: () => void;
}> {
  const reconnectJitter = spyOn(Math, "random").mockReturnValue(0);
  restore.push(() => reconnectJitter.mockRestore());
  const { describeRealtimeTransport, registerEventStreamTransport } =
    await import("./client");
  const streams: TestSocket[] = [];
  const unregister = registerEventStreamTransport((url) => {
    const stream = new TestSocket(url);
    streams.push(stream);
    return stream;
  });
  restore.push(unregister);
  const { socket, leave } = await openPage();
  socket.drop();
  for (let i = 0; i < 300 && streams.length === 0; i++) {
    await pass(100, () => {
      if (latest().url.startsWith("wss:")) {
        latest().drop();
      }
    });
  }
  expect(describeRealtimeTransport().transport).toBe("event-stream");
  streams.at(-1)?.open();
  await pass(1_000);
  return {
    streams,
    leave: (): void => {
      leave();
      unregister();
    },
  };
}

it("opens a WebSocket when a reopened stream never answers its subscriptions", async () => {
  const { streams, leave } = await openStreamPage();
  const { describeRealtimeTransport } = await import("./client");
  streams.at(-1)?.drop("event-stream-ended");
  const known = streams.length;
  for (let i = 0; i < 100 && streams.length === known; i++) {
    await pass(100);
  }
  streams.at(-1)?.openSilently();
  const before = TestSocket.sockets.length;
  const upgrades = (): TestSocket[] =>
    TestSocket.sockets.slice(before).filter((s) => s.url.startsWith("wss:"));
  await pass(4_000);
  expect(upgrades()).toHaveLength(0);
  await pass(1_500);
  expect(upgrades()).toHaveLength(1);
  upgrades()[0]?.open();
  await pass(500);
  expect(describeRealtimeTransport().transport).toBe("websocket");
  leave();
  upgrades()[0]?.drop();
});

it.each(["websocket", "event-stream"])(
  "probes WebSocket on return and keeps the first connection to open: %s",
  async (winner) => {
  const { streams, leave } = await openStreamPage();
  const { describeChannelDelivery, preWarmChannel, probeWebSocketNow } =
    await import("./client");
  lineWorks = false;
  preWarmChannel(channel, "en-US", logger);
  const opening = streams.length;
  const before = TestSocket.sockets.length;
  const upgrades = (): TestSocket[] =>
    TestSocket.sockets
      .slice(before)
      .filter((socket) => socket.url.startsWith("wss:"));

  fakeDocument.visibilityState = "hidden";
  fakeDocument.dispatchEvent(new Event("visibilitychange"));
  streams.at(-1)?.drop("event-stream-read-failed:TypeError");
  await pass(500);
  expect(streams).toHaveLength(opening + 1);
  const retry = streams.at(-1);
  expect(retry?.readyState).toBe(TestSocket.CONNECTING);
  expect(upgrades()).toHaveLength(0);

  fakeDocument.visibilityState = "visible";
  fakeDocument.dispatchEvent(new Event("visibilitychange"));
  fakeDocument.dispatchEvent(new Event("resume"));
  expect(upgrades()).toHaveLength(1);
  expect(retry?.readyState).toBe(TestSocket.CONNECTING);
  expect(upgrades()[0]?.url).toContain("probe=1");
  if (winner === "event-stream") {
    retry?.open();
    expect(upgrades()[0]?.closeRequest?.reason).toBe("transport-probe");
    upgrades()[0]?.openSilently();
    expect(upgrades()).toHaveLength(1);
    expect(retry?.closeRequest).toBeNull();
    expect(describeChannelDelivery(channel)).toMatchObject({
      transport: "event-stream",
      channelAcked: true,
    });
    // Restore the shared client's preferred transport for subsequent tests.
    probeWebSocketNow(logger);
    latest().open();
    leave();
    return;
  }
  const replacement = latest();
  replacement.openSilently();
  // Open alone proves nothing: the page waits for the hub's greeting.
  expect(replacement.sent).toEqual([]);
  replacement.receive({ type: "heartbeat" });
  expect(upgrades()).toHaveLength(1);
  expect(replacement.closeRequest).toBeNull();
  expect(replacement.sent).toContainEqual(
    expect.stringContaining('"since":5'),
  );
  expect(describeChannelDelivery(channel).channelAcked).toBe(false);
  replacement.receive({ type: "subscribed", channel, cursor: 6, complete: true });
  expect(describeChannelDelivery(channel)).toMatchObject({
    transport: "websocket",
    channelAcked: true,
    channelCursor: 6,
  });
  expect(retry?.closeRequest?.reason).toBe("transport-switch");
  leave();
  },
);

it("asks over the HTTP path that just answered, beside the upgrade that answer started", async () => {
  const { registerEventStreamTransport } = await import("./client");
  const { recordBrowserEdgeResponse } =
    await import("../../logger/browser-transport-evidence");
  const streams: TestSocket[] = [];
  const unregister = registerEventStreamTransport((url) => {
    const stream = new TestSocket(url);
    streams.push(stream);
    return stream;
  });
  const { socket, leave } = await openPage();
  lineWorks = false;
  socket.drop();
  // The first retry fails, the next one waits out its backoff.
  const before = TestSocket.sockets.length;
  for (let i = 0; i < 50 && TestSocket.sockets.length === before; i++) {
    await pass(100);
  }
  latest().drop();
  expect(streams).toHaveLength(0);
  recordBrowserEdgeResponse({
    at: Date.now(),
    requestId: crypto.randomUUID(),
    edgeRequestId: null,
    node: "s1",
    status: 200,
  });
  const upgrade = TestSocket.sockets.findLast((s) => s.url.startsWith("wss:"));
  expect(upgrade?.readyState).toBe(TestSocket.CONNECTING);
  expect(streams).toHaveLength(1);
  streams[0]?.open();
  await pass(500);
  expect(upgrade?.closeRequest?.reason).toBe("transport-race");
  leave();
  unregister();
});

it.each([
  ["heard the subscribes, its text is still on the way", "heard", false],
  ["never heard the subscribes", "never", true],
  ["cannot be asked, the line is busy or dead", "unreachable", false],
  ["passed the subscribes over", "passed-over", true],
])(
  "20 s after a reconnect without acknowledgement: the hub %s",
  async (_, hub, replaced) => {
    const { socket, leave } = await openPage();
    try {
      socket.drop();
      const before = TestSocket.sockets.length;
      for (let i = 0; i < 100 && TestSocket.sockets.length === before; i++) {
        await pass(100);
      }
      const reopened = latest();
      expect(reopened).not.toBe(socket);
      const openedAt = Date.now();
      reopened.openSilently();
      reopened.receive({ type: "heartbeat" });
      await pass(19_000);
      expect(reopened.sent.length).toBeGreaterThan(1);
      lineWorks = hub !== "unreachable";
      heardAt = hub === "never" ? openedAt - 1_000 : Date.now() - 14_000;
      await pass(1_500);
      if (hub === "passed-over") {
        expect(reopened.closeRequest).toBeNull();
        reopened.receive({ type: "heartbeat" });
      }
      await pass(8_000);
      expect(reopened.closeRequest?.reason ?? null).toBe(
        replaced
          ? hub === "never"
            ? "subscriptions-not-arrived"
            : "subscriptions-unrestored"
          : null,
      );
      if (!replaced) {
        reopened.receive({
          type: "subscribed",
          channel,
          cursor: 9,
          complete: true,
        });
        // Confirmed: the next heartbeat finds nothing left to replace.
        reopened.receive({ type: "heartbeat" });
        expect(reopened.closeRequest).toBeNull();
      }
    } finally {
      leave();
    }
  },
);

it("keeps the connection when the hub refuses the only channel", async () => {
  const { socket, leave } = await openPage();
  try {
    socket.drop();
    const before = TestSocket.sockets.length;
    for (let i = 0; i < 100 && TestSocket.sockets.length === before; i++) {
      await pass(100);
    }
    const reopened = latest();
    reopened.openSilently();
    reopened.receive({ type: "heartbeat" });
    reopened.receive({ type: "subscribe-refused", channel });
    for (let waited = 0; waited < 60_000; waited += 8_000) {
      await pass(8_000);
      reopened.receive({ type: "heartbeat" });
    }
    expect(reopened.closeRequest).toBeNull();
    expect(latest()).toBe(reopened);
  } finally {
    leave();
  }
});

it("moves to the event stream when a reopened WebSocket stays mute", async () => {
  const {
    describeRealtimeTransport,
    probeWebSocketNow,
    registerEventStreamTransport,
  } = await import("./client");
  const { socket, leave } = await openPage();
  const streams: TestSocket[] = [];
  const unregister = registerEventStreamTransport((url) => {
    const stream = new TestSocket(url);
    streams.push(stream);
    return stream;
  });
  try {
    // An earlier test can have left the page on the stream.
    if (describeRealtimeTransport().transport === "event-stream") {
      probeWebSocketNow(logger);
      latest().open();
    } else {
      expect(latest()).toBe(socket);
    }
    latest().drop();
    const before = TestSocket.sockets.length;
    for (let i = 0; i < 100 && TestSocket.sockets.length === before; i++) {
      await pass(100);
    }
    const mute = latest();
    expect(mute.url).toStartWith("wss:");
    mute.openSilently();
    await pass(22_000);
    expect(mute.closeRequest?.reason).toBe("subscriptions-not-arrived");
    expect(describeRealtimeTransport().transport).toBe("event-stream");
    expect(streams).toHaveLength(1);
    streams[0]?.open();
    await pass(1_000);
    expect(streams[0]?.closeRequest).toBeNull();
  } finally {
    leave();
    unregister();
  }
});

it("gives a channel that joins after that report its own time", async () => {
  const { socket, leave } = await openPage();
  const { subscribeToChannel } = await import("./client");
  try {
    socket.drop();
    const before = TestSocket.sockets.length;
    for (let i = 0; i < 100 && TestSocket.sockets.length === before; i++) {
      await pass(100);
    }
    const reopened = latest();
    reopened.openSilently();
    reopened.receive({ type: "heartbeat" });
    lineWorks = false;
    await pass(20_500);
    const late = "user/u1/ws-late";
    restore.push(
      subscribeToChannel(
        late,
        "__event__",
        () => undefined,
        () => undefined,
        "en-US",
        logger,
      ),
    );
    reopened.receive({ type: "subscribed", channel, cursor: 9, complete: true });
    reopened.receive({ type: "heartbeat" });
    expect(reopened.closeRequest).toBeNull();
    await pass(20_500);
    reopened.receive({ type: "heartbeat" });
    expect(reopened.closeRequest?.reason).toBe("subscriptions-unrestored");
  } finally {
    leave();
  }
});

it("replaces a long poll that delivered a heartbeat but never confirmed subscriptions", async () => {
  const { streams, leave } = await openStreamPage();
  const { recordBrowserEdgeResponse, recordBrowserTransportFailure } =
    await import("../../logger/browser-transport-evidence");
  try {
    streams.at(-1)?.drop("event-stream-ended");
    const previousCount = streams.length;
    for (let i = 0; i < 100 && streams.length === previousCount; i++) {
      await pass(100);
    }
    const reopened = streams.at(-1);
    expect(reopened).toBeDefined();
    if (!reopened) {
      return;
    }
    Object.assign(reopened, {
      sendEvidence: () => ({
        queuedFrames: 1,
        answeredPosts: 0,
        pendingPostMs: 14_994,
        repeatedPosts: 1,
        lastPostStatus: null,
        startupPostRequestIds: [],
      }),
    });
    reopened.openSilently();
    reopened.receive({ type: "heartbeat" });
    await pass(90);
    recordBrowserEdgeResponse({
      at: Date.now(),
      requestId: crypto.randomUUID(),
      edgeRequestId: null,
      node: "s1",
      status: 200,
    });
    await pass(14_021);
    recordBrowserTransportFailure("http", crypto.randomUUID(), Date.now());
    await pass(5_889);
    expect(reopened.closeRequest?.reason).toBe("subscriptions-unrestored");
  } finally {
    leave();
  }
});
