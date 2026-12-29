import { afterAll, expect, it, jest, spyOn } from "bun:test";

import { EVENT_STREAM_UNKNOWN } from "../core/event-stream";
import type { EndpointLogger } from "../../logger/types";
import { parseWsClientMessage } from "../core/types";
import { collectPageSocket } from "./page-socket.test-helpers";

/**
 * A phone loses its connection in the middle of an answer and the user only
 * reads (prod 9iT62UC1tmxkRtmx): the page asks after 10.5 s of silence, and
 * again when the hub's next write is overdue. An idle page asks nothing.
 */

class TestSocket extends EventTarget {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSED = 3;
  static readonly sockets: TestSocket[] = [];

  readyState = TestSocket.CONNECTING;
  closeRequest: { code: number; reason: string } | null = null;
  /** Set: this connection is an event stream. */
  lastReadAt?: () => number;
  readonly sent: string[] = [];

  constructor(readonly url: string) {
    super();
    collectPageSocket(TestSocket.sockets, this);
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

function subscribes(
  socket: TestSocket,
  channel: string,
): Array<{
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
    () =>
      Promise.resolve(
        Response.json({
          error: EVENT_STREAM_UNKNOWN,
          ...(heardMsAgo !== null && { heardMsAgo }),
        }),
      ),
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

/** What the hub says about the page's connection; null: it does not know it. */
let heardMsAgo: number | null = null;

it("asks early during an answer, replaces early only on the hub's word, and an idle page asks nothing", async () => {
  jest.useFakeTimers();
  // Both clocks move together, or the page reads the test as a device sleep.
  const startedAt = Date.now();
  const performanceNow = spyOn(performance, "now").mockImplementation(
    () => Date.now() - startedAt,
  );
  try {
    const { awaitChannelEvents, confirmChannelDelivery, subscribeToChannel } =
      await import("./client");
    const channel = "user/u1/ws-thread-running";
    const unsubscribe = subscribeToChannel(
      channel,
      "__event__",
      () => undefined,
      () => undefined,
      "en-US",
      logger,
    );
    const live = (): TestSocket => {
      const socket = TestSocket.sockets.at(-1);
      if (!socket) {
        expect.unreachable("no connection");
      }
      return socket;
    };
    const answer = (cursor: number): void =>
      live().receive({ type: "subscribed", channel, cursor, complete: true });
    const beat = (): void => live().receive({ type: "heartbeat" });
    /** Questions on the connection, not its first subscribe. */
    const asked = (): number =>
      subscribes(live(), channel).filter((frame) => frame.resumeProbe).length;
    // Small steps: promises settle between them, never at a point the runtime
    // picks within one long step.
    const pass = async (
      ms: number,
      until: () => boolean = () => false,
    ): Promise<number> => {
      const from = Date.now();
      while (Date.now() - from < ms && !until()) {
        jest.advanceTimersByTime(100);
        await settle();
      }
      return Date.now() - from;
    };
    const first = live();
    first.open();
    answer(7);
    beat();

    // Idle: silence changes nothing for the page.
    await pass(40_000);
    expect(asked()).toBe(0);
    beat();

    // Running and quiet, but alive: one answered question per heartbeat.
    const release = awaitChannelEvents(channel);
    for (let round = 1; round <= 3; round++) {
      expect(await pass(20_000, () => asked() === round)).toBeLessThanOrEqual(
        10_600,
      );
      expect(subscribes(first, channel).at(-1)?.since).toBe(7);
      answer(7);
      await pass(5_000);
      beat();
    }
    expect(asked()).toBe(3);

    // A heartbeat a moment late, right when the answered question is as old
    // as the hub's half cadence, is no reason for a second one.
    for (let round = 4; round <= 6; round++) {
      await pass(20_000, () => asked() === round);
      answer(7);
      await pass(10_200);
      beat();
      expect(asked()).toBe(round);
    }

    // The hub heard the question (a large message on a slow line), or does
    // not know the connection: nothing is replaced early, and the question at
    // the overdue heartbeat decides as before.
    for (const [index, heard] of [0, null].entries()) {
      heardMsAgo = heard;
      const before = asked();
      await pass(20_000, () => asked() === before + 1);
      expect(await pass(24_000, () => asked() === before + 2)).toBeGreaterThan(
        9_000,
      );
      expect(first.closeRequest).toBeNull();
      answer(8 + index);
    }

    // A message sent meanwhile takes the early question over: it is settled.
    heardMsAgo = null;
    const early = asked();
    await pass(20_000, () => asked() === early + 1);
    let delivery = "";
    void confirmChannelDelivery(channel).then(({ outcome }) => {
      delivery = outcome;
    });
    expect(await pass(10_000, () => first.closeRequest !== null)).toBeLessThan(
      6_500,
    );
    await pass(100);
    expect(first.closeRequest?.reason).toBe("resume-probe-silent");
    expect(delivery).not.toBe("");

    // Patience after one replacement, then a dead line: the hub knows the
    // connection but never got the question.
    const reopened = async (previous: TestSocket): Promise<TestSocket> => {
      await pass(10_000, () => live() !== previous);
      const socket = live();
      expect(socket).not.toBe(previous);
      socket.open();
      answer(9);
      for (let quiet = 0; quiet < 5; quiet++) {
        beat();
        const seen = asked();
        await pass(15_000, () => asked() > seen);
        answer(9);
        await pass(5_000);
      }
      beat();
      return socket;
    };
    const second = await reopened(first);
    const silentSince = Date.now();
    const questions = asked();
    await pass(20_000, () => asked() === questions + 1);
    heardMsAgo = 30_000;
    await pass(10_000, () => second.closeRequest !== null);
    expect(second.closeRequest?.reason).toBe("resume-probe-silent");
    expect(Date.now() - silentSince).toBeLessThanOrEqual(16_500);

    // An event stream asks in a request of its own: the hub hears every
    // question, whether the stream lives or not. No byte while the hub
    // answers: dead, and replaced early.
    heardMsAgo = null;
    const dead = await reopened(second);
    heardMsAgo = 0;
    const deadSince = Date.now();
    dead.lastReadAt = (): number => deadSince;
    await pass(30_000, () => dead.closeRequest !== null);
    expect(dead.closeRequest?.reason).toBe("resume-probe-silent");
    expect(Date.now() - deadSince).toBeLessThanOrEqual(16_500);

    // Bytes of a large message on a slow line keep the stream, also past the
    // overdue heartbeat.
    heardMsAgo = null;
    const slow = await reopened(dead);
    heardMsAgo = 0;
    slow.lastReadAt = (): number => Date.now();
    await pass(45_000, () => slow.closeRequest !== null);
    expect(slow.closeRequest).toBeNull();
    release();
    unsubscribe();
  } finally {
    performanceNow.mockRestore();
    jest.useRealTimers();
  }
});
