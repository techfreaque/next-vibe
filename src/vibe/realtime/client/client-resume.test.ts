import { expect, it, mock } from "bun:test";

import type { EndpointLogger } from "../../logger/types";
import type { WsWireMessage } from "../core/types";
import { writeSubscriptionReplay } from "../server/ws-replay-write";
import { collectPageSocket } from "./page-socket.test-helpers";

/**
 * A channel reopened with a resume cursor (the subscriber's cached data
 * already holds every event up to it) subscribes with `since`, so the server
 * replays the gap instead of the channel starting from "now" (prod report
 * 2026-12-05: thread switch during a stream froze the answer).
 */

class TestSocket extends EventTarget {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSED = 3;
  static readonly sockets: TestSocket[] = [];

  readyState = TestSocket.CONNECTING;
  readonly sent: string[] = [];

  constructor(readonly url: string) {
    super();
    collectPageSocket(TestSocket.sockets, this);
  }

  send(frame: string): void {
    this.sent.push(frame);
  }

  close(): void {
    this.readyState = TestSocket.CLOSED;
  }

  open(): void {
    this.readyState = TestSocket.OPEN;
    this.dispatchEvent(new Event("open"));
  }

  receive(data: string): void {
    this.dispatchEvent(Object.assign(new Event("message"), { data }));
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

function subscribeFrames(
  socket: TestSocket,
  channel: string,
): Array<{ since?: number }> {
  return socket.sent
    .map(
      (frame) =>
        JSON.parse(frame) as {
          type?: string;
          channel?: string;
          since?: number;
        },
    )
    .filter((frame) => frame.type === "subscribe" && frame.channel === channel);
}

it("resumes a reopened channel and requests a refetch when replay is dropped", async () => {
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: Object.assign(new EventTarget(), {
      location: { protocol: "https:", host: "example.com" },
    }),
  });
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    value: Object.assign(new EventTarget(), { visibilityState: "visible" }),
  });
  Object.defineProperty(globalThis, "WebSocket", {
    configurable: true,
    value: TestSocket,
  });

  const { getChannelCursor, onChannelResync, subscribeToChannel } =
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
  const socket = TestSocket.sockets[0];
  expect(socket).toBeDefined();
  if (!socket) {
    return;
  }
  socket.open();
  socket.receive(
    JSON.stringify({ type: "subscribed", channel, cursor: 15, complete: true }),
  );
  expect(subscribeFrames(socket, channel).at(-1)?.since).toBeUndefined();
  expect(getChannelCursor(channel)).toBe(15);

  // The thread view unmounts: the channel closes and forgets its cursor.
  unsubscribe();
  expect(getChannelCursor(channel)).toBeNull();

  // Back on the thread with the cached messages: resume from 15.
  let refetches = 0;
  let receivedEvents = 0;
  const unsubscribeAgain = subscribeToChannel(
    channel,
    "__event__",
    () => {
      receivedEvents++;
    },
    () => undefined,
    "en-US",
    logger,
    undefined,
    false,
    15,
  );
  const stopResync = onChannelResync(channel, () => {
    refetches++;
  });
  const missedEvent: WsWireMessage = {
    channel,
    seq: 16,
    event: "__event__",
    data: {
      channel,
      endpointPath: ["replay-test"],
      endpointMethod: "GET",
      eventName: "fixture",
      responseData: undefined,
      requestData: undefined,
      urlPathParams: {},
      payload: { fixture: true },
    },
  };
  try {
    expect(subscribeFrames(socket, channel).at(-1)?.since).toBe(15);
    await writeSubscriptionReplay(
      (frame) => {
        if (frame.startsWith('{"type":"batch"')) {
          return 0;
        }
        socket.receive(frame);
        return frame.length;
      },
      [missedEvent],
      { type: "subscribed", channel, cursor: 16, complete: true },
    );
    expect(refetches).toBe(1);
    expect(receivedEvents).toBe(0);
    expect(getChannelCursor(channel)).toBe(16);

    socket.receive(JSON.stringify({ ...missedEvent, seq: 17 }));
    expect(receivedEvents).toBe(1);
    expect(getChannelCursor(channel)).toBe(17);
  } finally {
    stopResync();
    unsubscribeAgain();
  }
});

it("asks for a read instead of a long replay only when the data can be read over HTTP", async () => {
  const { REPLAY_READ_INSTEAD_ABOVE_EVENTS } = await import("../core/types");
  const { subscribeToChannel } = await import("./client");
  const socket = TestSocket.sockets.at(-1);
  expect(socket?.readyState).toBe(TestSocket.OPEN);
  if (!socket) {
    return;
  }
  const limitOf = (channel: string): number | undefined => {
    const frame = socket.sent
      .map(
        (sent) =>
          JSON.parse(sent) as {
            type?: string;
            channel?: string;
            replayLimit?: number;
          },
      )
      .findLast(
        (sent) => sent.type === "subscribe" && sent.channel === channel,
      );
    return frame?.replayLimit;
  };
  const subscribe = (
    channel: string,
    resumeFromSeq: number | undefined,
    canRead: (() => boolean) | undefined,
  ): (() => void) =>
    subscribeToChannel(
      channel,
      "__event__",
      () => undefined,
      () => undefined,
      "en-US",
      logger,
      undefined,
      false,
      resumeFromSeq,
      canRead,
    );
  // A server thread back after a thread switch: a 4,000-frame replay on a
  // slow link takes far longer than one read (19 s vs 2.3 s).
  const stopServer = subscribe("user/u1/ws-thread-server", 30, () => true);
  // An incognito thread lives only in this browser: always the full replay.
  const stopLocal = subscribe("user/u1/ws-thread-local", 30, () => false);
  const stopUnknown = subscribe("user/u1/ws-thread-unknown", 30, undefined);
  // A first subscribe has nothing to replay.
  const stopFresh = subscribe("user/u1/ws-thread-fresh", undefined, () => true);
  try {
    expect(limitOf("user/u1/ws-thread-server")).toBe(
      REPLAY_READ_INSTEAD_ABOVE_EVENTS,
    );
    expect(limitOf("user/u1/ws-thread-local")).toBeUndefined();
    expect(limitOf("user/u1/ws-thread-unknown")).toBeUndefined();
    expect(limitOf("user/u1/ws-thread-fresh")).toBeUndefined();
  } finally {
    stopServer();
    stopLocal();
    stopUnknown();
    stopFresh();
  }
});

it("asks for no replay on a channel it only joined (prod K9PwsKzxadTxwNmr)", async () => {
  const { getChannelCursor, joinChannel } = await import("./client");
  const channel = "user/u1/incognito-page/thread";
  const errors = mock(() => undefined);
  const leave = joinChannel(
    channel,
    "en-US",
    { ...logger, error: errors },
    false,
  );
  const socket = TestSocket.sockets.at(-1);
  socket?.open();
  await Promise.resolve();
  socket?.receive(
    JSON.stringify({ type: "subscribed", channel, cursor: 40, complete: true }),
  );
  expect(getChannelCursor(channel)).toBeNull();
  // Later the hub has forgotten the time in between: nothing was missed here.
  socket?.receive(
    JSON.stringify({
      type: "subscribed",
      channel,
      cursor: 90,
      complete: false,
    }),
  );
  expect(errors).not.toHaveBeenCalled();
  leave();
});
