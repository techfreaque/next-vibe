import { afterAll, expect, it, jest, spyOn } from "bun:test";

import { EVENT_STREAM_UNKNOWN } from "../core/event-stream";
import type { EndpointLogger } from "../../logger/types";
import { parseWsClientMessage } from "../core/types";
import { collectPageSocket } from "./page-socket.test-helpers";

/**
 * Android Chrome freezes a hidden tab and can drop its socket without ever
 * delivering a close (prod report 2026-12-05: the answer froze after a tab
 * switch until a manual refresh). When the page comes back, the client
 * resubscribes every channel from its cursor on the socket it still holds:
 * an answer proves the socket (and replays the gap), silence past the
 * deadline replaces it.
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
        Response.json({ error: EVENT_STREAM_UNKNOWN, heardMsAgo: 60_000 }),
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

it("probe deadline grows from measured ack round trips, capped by the heartbeat gap", async () => {
  const { resumeProbeDeadlineMs } = await import("./client");
  // No measurement yet: one hub ping interval.
  expect(resumeProbeDeadlineMs(null, null)).toBe(20_000);
  // Fast acks: the resume floor.
  expect(resumeProbeDeadlineMs(80, 20_000)).toBe(2_000);
  // Slow network: four slowest round trips.
  expect(resumeProbeDeadlineMs(2_000, 20_000)).toBe(8_000);
  // Never longer than the gap the socket's own heartbeats showed.
  expect(resumeProbeDeadlineMs(9_000, 19_500)).toBe(19_500);
});

it("resubscribes on resume and replaces a socket that stays silent", async () => {
  jest.useFakeTimers();
  try {
    const { preWarmChannel, reconnectForIdentityChange, subscribeToChannel } =
      await import("./client");
    const channel = "user/u1/ws-thread-a";
    const unsubscribe = subscribeToChannel(
      channel,
      "__event__",
      () => undefined,
      () => undefined,
      "en-US",
      logger,
    );
    const secondary = "user/u1/ws-thread-b";
    const unsubscribeSecondary = subscribeToChannel(
      secondary,
      "__event__",
      () => undefined,
      () => undefined,
      "en-US",
      logger,
    );
    const socket = TestSocket.sockets[0];
    expect(socket).toBeDefined();
    if (!socket) {
      return;
    }
    socket.open();
    expect(subscribes(socket, channel).at(-1)?.resumeProbe).toBeUndefined();
    expect(subscribes(socket, channel).at(-1)?.browserSubscribeSource).toBe(
      "listener",
    );
    const prewarmed = "ws-prewarmed-thread";
    preWarmChannel(prewarmed, "en-US", logger);
    expect(subscribes(socket, prewarmed).at(-1)?.browserSubscribeSource).toBe(
      "prewarm",
    );
    const stopPrewarmed = subscribeToChannel(
      prewarmed,
      "__event__",
      () => undefined,
      () => undefined,
      "en-US",
      logger,
    );
    stopPrewarmed();
    socket.receive({ type: "subscribed", channel, cursor: 40, complete: true });
    socket.receive({
      type: "subscribed",
      channel: secondary,
      cursor: 2,
      complete: true,
    });

    // A stream just started (keeps the socket while hidden), the tab hides,
    // then comes back.
    preWarmChannel(channel, "en-US", logger);
    fakeDocument.visibilityState = "hidden";
    fakeDocument.dispatchEvent(new Event("visibilitychange"));
    fakeDocument.visibilityState = "visible";
    fakeDocument.dispatchEvent(new Event("visibilitychange"));
    expect(subscribes(socket, channel).at(-1)?.since).toBe(40);
    expect(subscribes(socket, channel).at(-1)?.resumeProbe).toBe(true);
    expect(subscribes(socket, channel).at(-1)?.browserSubscribeSource).toBe(
      "listener",
    );

    // A second lifecycle event leaves the pending probe in place while a
    // channel is still waiting for its reply.
    socket.receive({ type: "subscribed", channel, cursor: 44, complete: true });
    expect(socket.closeRequest).toBeNull();
    const subscribeCount = subscribes(socket, channel).length;
    fakeDocument.dispatchEvent(new Event("resume"));
    expect(subscribes(socket, channel)).toHaveLength(subscribeCount);

    // Unmounting the unanswered channel settles the probe. A subsequent wake
    // can start one in the same clock tick without counting the previous ack.
    unsubscribeSecondary();
    fakeDocument.dispatchEvent(new Event("resume"));
    expect(subscribes(socket, channel)).toHaveLength(subscribeCount + 1);
    expect(subscribes(socket, channel).at(-1)?.since).toBe(44);
    // Acks on this socket came back at once: the deadline is the 2s floor.
    jest.advanceTimersByTime(1_999);
    expect(socket.closeRequest).toBeNull();
    expect(hubAnswer).not.toHaveBeenCalled();
    jest.advanceTimersByTime(1);
    // The hub answers over HTTP that nothing of this connection reached it for
    // a minute; the socket stays silent one second more.
    await settle();
    expect(hubAnswer).toHaveBeenCalledTimes(1);
    expect(socket.closeRequest).toBeNull();
    jest.advanceTimersByTime(1_000);
    await settle();
    expect(socket.closeRequest?.reason).toBe("resume-probe-silent");

    // The replacement resubscribes from the same cursor.
    jest.advanceTimersByTime(600);
    const replacement = TestSocket.sockets[1];
    expect(replacement).toBeDefined();
    replacement?.open();
    expect(
      replacement ? subscribes(replacement, channel).at(-1)?.since : null,
    ).toBe(44);

    // The loader may still be rendering the old user after a socket swap.
    // A wake cannot probe that channel on the new socket before it is acked.
    reconnectForIdentityChange(logger);
    const identitySocket = TestSocket.sockets[2];
    expect(identitySocket).toBeDefined();
    if (!identitySocket) {
      return;
    }
    identitySocket.open();
    fakeDocument.dispatchEvent(new Event("resume"));
    expect(subscribes(identitySocket, channel)).toEqual([]);
    jest.advanceTimersByTime(3_000);
    expect(subscribes(identitySocket, channel)).toEqual([
      expect.objectContaining({
        since: 44,
        browserSubscribeSource: "identity-grace",
      }),
    ]);
    expect(
      subscribes(identitySocket, channel).at(-1)?.resumeProbe,
    ).toBeUndefined();
    unsubscribe();
  } finally {
    jest.useRealTimers();
  }
});

it("defers identity-grace resubscribe while hidden so background tabs wait for visibility and router.refresh", async () => {
  jest.useFakeTimers();
  try {
    const { reconnectForIdentityChange, subscribeToChannel } =
      await import("./client");
    const privateChannel = "user/u1/ws-private-hidden";
    const sharedChannel = "ws-shared-hidden";
    const unsubPrivate = subscribeToChannel(
      privateChannel,
      "__event__",
      () => undefined,
      () => undefined,
      "en-US",
      logger,
    );
    const unsubShared = subscribeToChannel(
      sharedChannel,
      "__event__",
      () => undefined,
      () => undefined,
      "en-US",
      logger,
    );
    const initialSocket = TestSocket.sockets.at(-1);
    expect(initialSocket).toBeDefined();
    if (!initialSocket) {
      return;
    }
    initialSocket.open();
    initialSocket.receive({
      type: "subscribed",
      channel: sharedChannel,
      cursor: 8,
      complete: true,
    });

    // Background tab receives an identity change from another tab:
    // tab-refresh-scheduler defers router.refresh() until visibilitychange.
    fakeDocument.visibilityState = "hidden";
    reconnectForIdentityChange(logger);
    const newSocket = TestSocket.sockets.at(-1);
    expect(newSocket).toBeDefined();
    expect(newSocket).not.toBe(initialSocket);
    if (!newSocket) {
      return;
    }
    newSocket.open();

    // Well past the 3 s grace window while still hidden: nothing resubscribes.
    jest.advanceTimersByTime(10_000);
    expect(subscribes(newSocket, privateChannel)).toEqual([]);
    expect(subscribes(newSocket, sharedChannel)).toEqual([]);

    // User returns to the tab: router.refresh() unmounts the old private widget
    // before the 3 s grace window elapses, while the shared channel stays mounted.
    fakeDocument.visibilityState = "visible";
    fakeDocument.dispatchEvent(new Event("visibilitychange"));
    jest.advanceTimersByTime(1_000);
    unsubPrivate();
    expect(subscribes(newSocket, sharedChannel)).toEqual([]);

    jest.advanceTimersByTime(2_000);
    expect(subscribes(newSocket, privateChannel)).toEqual([]);
    expect(subscribes(newSocket, sharedChannel)).toEqual([
      expect.objectContaining({
        browserSubscribeSource: "identity-grace",
      }),
    ]);
    // The shared channel missed its ack after the identity change. It is
    // retried from its cursor with the same authorization context.
    jest.advanceTimersByTime(5_000);
    expect(subscribes(newSocket, sharedChannel)).toHaveLength(2);
    expect(subscribes(newSocket, sharedChannel).at(-1)).toMatchObject({
      since: 8,
      browserSubscribeSource: "identity-grace",
    });
    newSocket.receive({
      type: "subscribed",
      channel: sharedChannel,
      cursor: 9,
      complete: true,
    });
    expect(subscribes(newSocket, privateChannel)).toEqual([]);
    unsubShared();
  } finally {
    fakeDocument.visibilityState = "visible";
    jest.useRealTimers();
  }
});
