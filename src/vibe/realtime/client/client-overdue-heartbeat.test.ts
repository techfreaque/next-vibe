import { afterAll, expect, it, jest, spyOn } from "bun:test";

import { EVENT_STREAM_UNKNOWN } from "../core/event-stream";
import type { EndpointLogger } from "../../logger/types";
import { parseWsClientMessage } from "../core/types";

/**
 * A phone loses its connection in the middle of an answer and the user only
 * reads (prod 9iT62UC1tmxkRtmx): the page asks when the hub's next write is
 * overdue, and nothing is asked on a healthy or an idle page.
 */

class TestSocket extends EventTarget {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSED = 3;
  static readonly sockets: TestSocket[] = [];

  readyState = TestSocket.CONNECTING;
  closeRequest: { code: number; reason: string } | null = null;
  readonly sent: string[] = [];

  constructor(readonly url: string) {
    super();
    TestSocket.sockets.push(this);
  }

  send(frame: string): void {
    this.sent.push(frame);
  }

  close(code: number, reason: string): void {
    this.closeRequest = { code, reason };
    this.readyState = TestSocket.CLOSED;
  }

  open(): void {
    this.readyState = TestSocket.OPEN;
    this.dispatchEvent(new Event("open"));
  }

  receive(frame: object): void {
    this.dispatchEvent(
      Object.assign(new Event("message"), { data: JSON.stringify(frame) }),
    );
  }
}

const logger: EndpointLogger = {
  isDebugEnabled: false,
  debug: () => undefined,
  info: () => undefined,
  warn: () => undefined,
  vibe: () => undefined,
  error: () => undefined,
};

function subscribes(socket: TestSocket, channel: string): Array<{
  since?: number;
  resumeProbe?: true;
  browserSubscribeSource?: "listener" | "prewarm" | "identity-grace";
}> {
  return socket.sent
    .map((frame) => parseWsClientMessage(frame))
    .filter((frame) => frame?.type === "subscribe")
    .filter((frame) => frame.channel === channel);
}

/** The hub answers the line check. */
const hubAnswer = spyOn(globalThis, "fetch").mockImplementation(
  Object.assign(
    () => Promise.resolve(Response.json({ error: EVENT_STREAM_UNKNOWN })),
    { preconnect: () => undefined },
  ),
);

/** Lets the line check's answer reach the client while timers are faked. */
async function settle(): Promise<void> {
  for (let i = 0; i < 20; i++) {
    await Promise.resolve();
  }
}

afterAll(() => hubAnswer.mockRestore());

// The client registers its page listeners at import: the fake page must
// exist before the first import.
const fakeDocument = Object.assign(new EventTarget(), {
  visibilityState: "visible",
});
Object.defineProperty(globalThis, "window", {
  configurable: true,
  value: Object.assign(new EventTarget(), {
    location: { protocol: "https:", host: "example.com" },
  }),
});
Object.defineProperty(globalThis, "document", {
  configurable: true,
  value: fakeDocument,
});
Object.defineProperty(globalThis, "WebSocket", {
  configurable: true,
  value: TestSocket,
});
Object.defineProperty(navigator, "onLine", {
  configurable: true,
  value: true,
});

it("asks once when a heartbeat is overdue during an answer, and an idle page asks nothing", async () => {
  jest.useFakeTimers();
  // Both clocks move together, or the page reads the test as a device sleep.
  const startedAt = Date.now();
  const performanceNow = spyOn(performance, "now").mockImplementation(
    () => Date.now() - startedAt,
  );
  try {
    const { awaitChannelEvents, subscribeToChannel } =
      await import("./client");
    const heartbeat = { type: "heartbeat" };
    const channel = "user/u1/ws-thread-running";
    const received: number[] = [];
    const unsubscribe = subscribeToChannel(
      channel,
      "__event__",
      () => received.push(Date.now()),
      "en-US",
      logger,
    );
    const socket = TestSocket.sockets.at(-1);
    if (!socket) {
      expect(socket).toBeDefined();
      return;
    }
    socket.open();
    socket.receive({ type: "subscribed", channel, cursor: 7, complete: true });
    socket.receive(heartbeat);
    const asked = (): number => subscribes(socket, channel).length;
    const before = asked();

    // Healthy and running: an answer that thinks for minutes costs no frame.
    const release = awaitChannelEvents(channel);
    for (let beat = 0; beat < 6; beat++) {
      jest.advanceTimersByTime(20_000);
      socket.receive(heartbeat);
    }
    expect(asked()).toBe(before);

    // Idle: an overdue heartbeat changes nothing for the page.
    release();
    jest.advanceTimersByTime(40_000);
    expect(asked()).toBe(before);
    socket.receive(heartbeat);

    // Running and late, but alive: one question, answered, socket kept.
    const releaseAgain = awaitChannelEvents(channel);
    jest.advanceTimersByTime(26_000);
    expect(asked()).toBe(before + 1);
    expect(subscribes(socket, channel).at(-1)?.since).toBe(7);
    socket.receive({ type: "subscribed", channel, cursor: 9, complete: true });
    expect(socket.closeRequest).toBeNull();

    // Running and silent: replaced after the unanswered question, not at 65 s.
    // Small steps: promises settle between them, never at a point the runtime
    // picks within one long step.
    let askedAt: number | null = null;
    let closedAt: number | null = null;
    for (let ms = 0; ms < 40_000 && closedAt === null; ms += 100) {
      jest.advanceTimersByTime(100);
      await settle();
      if (askedAt === null && asked() === before + 2) {
        askedAt = Date.now();
      }
      if (socket.closeRequest !== null) {
        closedAt = Date.now();
      }
    }
    expect(asked()).toBe(before + 2);
    expect(socket.closeRequest?.reason).toBe("resume-probe-silent");
    // 5 s without an answer, then the hub answers over HTTP and the socket
    // stays silent one second more.
    const waited = (closedAt ?? 0) - (askedAt ?? 0);
    expect(waited).toBeGreaterThanOrEqual(5_900);
    expect(waited).toBeLessThanOrEqual(6_300);
    releaseAgain();
    unsubscribe();
  } finally {
    performanceNow.mockRestore();
    jest.useRealTimers();
  }
});
