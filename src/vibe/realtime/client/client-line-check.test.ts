import { afterEach, beforeEach, expect, it, jest, spyOn } from "bun:test";

import type { EndpointLogger } from "../../logger/types";
import { EVENT_STREAM_UNKNOWN } from "../core/event-stream";

/**
 * A page that lost its connection returns within seconds after the line works
 * again, not at the end of a fixed wait (T-167: 53 s until a finished video
 * showed). One small question to the hub decides that, and also whether a
 * silent connection is dead or only waits on a slow line.
 */

class TestSocket extends EventTarget {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSING = 2;
  static readonly CLOSED = 3;
  static readonly sockets: TestSocket[] = [];

  readyState = TestSocket.CONNECTING;
  closeRequest: { code: number; reason: string } | null = null;

  constructor(readonly url: string) {
    super();
    TestSocket.sockets.push(this);
  }

  send(): void {
    // The tests answer by themselves.
  }

  close(code: number, reason: string): void {
    this.closeRequest = { code, reason };
    this.drop();
  }

  open(): void {
    this.readyState = TestSocket.OPEN;
    this.dispatchEvent(new Event("open"));
    this.receive({ type: "heartbeat" });
    this.receive({ type: "subscribed", channel, cursor: 5, complete: true });
  }

  drop(): void {
    if (this.readyState === TestSocket.CLOSED) {
      return;
    }
    this.readyState = TestSocket.CLOSED;
    this.dispatchEvent(
      Object.assign(new Event("close"), {
        code: 1006,
        reason: "",
        wasClean: false,
      }),
    );
  }

  receive(frame: object): void {
    this.dispatchEvent(
      Object.assign(new Event("message"), { data: JSON.stringify(frame) }),
    );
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
          ? Promise.resolve(Response.json({ error: EVENT_STREAM_UNKNOWN }))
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
  fakeDocument.visibilityState = "visible";
});

afterEach(() => {
  clock = Date.now() + 1_000;
  for (const undo of restore.splice(0)) {
    undo();
  }
  jest.useRealTimers();
});

/** Moves the clock in small steps so that answers arrive in between. */
async function pass(ms: number, step?: () => void): Promise<void> {
  for (let at = 0; at < ms; at += 100) {
    jest.advanceTimersByTime(100);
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
    "en-US",
    logger,
  );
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
