import { expect, it, jest, spyOn } from "bun:test";

import { OperationalOutcome } from "../../logger/operational-outcomes";
import type { EndpointLogger, LoggerMetadata } from "../../logger/types";
import {
  REPLAY_READ_INSTEAD_ABOVE_EVENTS,
  WS_BROWSER_HEARTBEAT_FRAME,
} from "../core/types";
import { WS_BROWSER_HEARTBEAT_STALE_CODE } from "./drop-cause";
import { collectPageSocket } from "./page-socket.test-helpers";

class FakeSocket extends EventTarget {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSING = 2;
  static readonly CLOSED = 3;
  static readonly sockets: FakeSocket[] = [];

  readyState = 0;
  closeRequest: { code: number; reason: string } | null = null;
  readonly sent: string[] = [];

  constructor(readonly url: string) {
    super();
    collectPageSocket(FakeSocket.sockets, this);
  }

  send(frame: string): void {
    this.sent.push(frame);
  }

  close(code: number, reason: string): void {
    this.closeRequest = { code, reason };
    this.readyState = 2;
  }

  open(): void {
    this.readyState = 1;
    this.dispatchEvent(new Event("open"));
  }

  frame(data: string): void {
    this.dispatchEvent(Object.assign(new Event("message"), { data }));
  }

  drop(code: number, reason: string, wasClean = false): void {
    this.readyState = 3;
    this.dispatchEvent(
      Object.assign(new Event("close"), { code, reason, wasClean }),
    );
  }
}

const SUBSCRIBE_FRAME = {
  type: "subscribe",
  channel: "thread",
  locale: "en-US",
  replay: true,
  readCheckId: 0,
  browserSubscribeSource: "listener",
};

it("pauses the subscription ack window while the page is hidden and resends on return", async () => {
  const originalSocket = globalThis.WebSocket;
  const fakeWindow = Object.assign(new EventTarget(), {
    location: { protocol: "https:", host: "example.com" },
  });
  const fakeDocument = Object.assign(new EventTarget(), {
    visibilityState: "visible",
  });
  const onlineDescriptor = Object.getOwnPropertyDescriptor(navigator, "onLine");
  const infos: LoggerMetadata[] = [];
  const errors: LoggerMetadata[] = [];
  const logger: EndpointLogger = {
    isDebugEnabled: false,
    debug: () => undefined,
    info: (message, context) => {
      infos.push({ message, context });
    },
    warn: () => undefined,
    vibe: () => undefined,
    error: (message, context) => {
      errors.push({ message, context });
    },
  };
  const hide = (): void => {
    fakeDocument.visibilityState = "hidden";
    fakeDocument.dispatchEvent(new Event("visibilitychange"));
  };
  const show = (): void => {
    fakeDocument.visibilityState = "visible";
    fakeDocument.dispatchEvent(new Event("visibilitychange"));
  };
  jest.useFakeTimers();
  const baseDateNow = Date.now;
  let clockJump = 0;
  const dateNowSpy = spyOn(Date, "now").mockImplementation(
    () => baseDateNow() + clockJump,
  );
  const baseMonotonicNow = performance.now.bind(performance);
  let monotonicJump = 0;
  const monotonicSpy = spyOn(performance, "now").mockImplementation(
    () => baseMonotonicNow() + monotonicJump,
  );
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: fakeWindow,
  });
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    value: fakeDocument,
  });
  Object.defineProperty(globalThis, "WebSocket", {
    configurable: true,
    value: FakeSocket,
  });
  Object.defineProperty(navigator, "onLine", {
    configurable: true,
    value: true,
  });
  try {
    const { describeChannelDelivery, subscribeToChannel } =
      await import("./client");
    subscribeToChannel<{ payload: { reply?: string } }>(
      "thread",
      "__event__",
      () => undefined,
      () => undefined,
      "en-US",
      logger,
    );
    const first = FakeSocket.sockets[0];
    first?.open();
    first?.frame(
      JSON.stringify({
        type: "subscribed",
        channel: "thread",
        cursor: 7,
        complete: true,
      }),
    );
    // Live traffic keeps the socket from being parked as quiet.
    first?.frame(
      JSON.stringify({
        channel: "thread",
        event: "__event__",
        data: { payload: {} },
        seq: 7,
      }),
    );

    // Visible drop; the reconnect starts visible, the page goes to the
    // background and the handshake completes there (prod 7Jh4KtnmfW7AUXe1).
    first?.drop(1006, "");
    jest.advanceTimersByTime(1_500);
    const reconnect = FakeSocket.sockets.at(-1);
    expect(reconnect).not.toBe(first);
    hide();
    if (reconnect?.closeRequest === null) {
      reconnect.open();
    }
    const opened =
      reconnect?.readyState === 1 ? reconnect : FakeSocket.sockets.at(-1);
    if (opened?.readyState !== 1) {
      // The client held the reconnect for visibility: open it after the wake.
      show();
      jest.advanceTimersByTime(250);
      const woke = FakeSocket.sockets.at(-1);
      hide();
      woke?.open();
    }
    const socket = FakeSocket.sockets.at(-1);
    expect(socket?.readyState).toBe(1);
    expect(socket?.sent.map((frame) => JSON.parse(frame))).toContainEqual({
      ...SUBSCRIBE_FRAME,
      since: 7,
      replayLimit: REPLAY_READ_INSTEAD_ABOVE_EVENTS,
    });
    const sentBeforeReturn = socket?.sent.length ?? 0;

    // Frozen in the background far past the 20 s window: no report.
    jest.advanceTimersByTime(60_000);
    expect(errors).toHaveLength(0);

    // Back in view. The hidden page parked the quiet socket meanwhile; the
    // wake reconnect subscribes again and its ack restores the channel.
    show();
    jest.advanceTimersByTime(250);
    const woke = FakeSocket.sockets.at(-1);
    if (woke !== socket) {
      woke?.open();
    }
    expect(woke?.sent.length).toBeGreaterThan(
      woke === socket ? sentBeforeReturn : 0,
    );
    expect(JSON.parse(woke?.sent.at(-1) ?? "null")).toEqual(SUBSCRIBE_FRAME);
    jest.advanceTimersByTime(19_000);
    expect(errors).toHaveLength(0);
    woke?.frame(
      JSON.stringify({
        type: "subscribed",
        channel: "thread",
        cursor: 7,
        complete: true,
      }),
    );
    // A parked socket ends the window (the park clears it); a socket that
    // stayed open settles it with the restored outcome.
    if (woke === socket) {
      expect(infos).toContainEqual(
        expect.objectContaining({
          message: OperationalOutcome.WS_REPLAY_RESTORED,
        }),
      );
    }
    expect(errors).toHaveLength(0);

    const extraChannels = Array.from({ length: 8 }, (_, index) => `thread-${index}`);
    const replayed: number[] = [];
    const stopExtra = extraChannels.map((channel) =>
      subscribeToChannel(
        channel,
        "__event__",
        (data) => {
          if (typeof data.payload === "number") {
            replayed.push(data.payload);
          }
        },
        () => undefined,
        "en-US",
        logger,
      ),
    );
    for (const channel of extraChannels) {
      woke?.frame(JSON.stringify({ type: "subscribed", channel, cursor: 8, complete: true }));
    }

    // A heartbeat without subscribe acknowledgements still leaves replay stuck.
    woke?.frame(
      JSON.stringify({
        channel: "thread",
        event: "__event__",
        data: { payload: {} },
        seq: 8,
      }),
    );
    woke?.drop(1006, "");
    jest.advanceTimersByTime(1_500);
    const next = FakeSocket.sockets.at(-1);
    expect(next).not.toBe(woke);
    next?.open();
    // The hub greets every connection before it answers anything.
    next?.frame(WS_BROWSER_HEARTBEAT_FRAME);
    expect(next?.sent).toHaveLength(9);
    hide();
    jest.advanceTimersByTime(2_000);
    show();
    // The return resends the unacknowledged subscribe on the open socket.
    expect(next?.sent).toHaveLength(18);
    jest.advanceTimersByTime(19_999);
    next?.frame(WS_BROWSER_HEARTBEAT_FRAME);
    expect(describeChannelDelivery("thread")).toMatchObject({
      lastFrameAgeMs: null,
      lastHeartbeatAgeMs: expect.any(Number),
      channelAcked: false,
    });
    expect(next?.closeRequest).toBeNull();
    expect(errors).toHaveLength(0);
    jest.advanceTimersByTime(1);
    expect(errors).toContainEqual(
      expect.objectContaining({
        message: "[WS Client] Reconnected socket did not restore subscriptions",
        context: expect.objectContaining({
          unacknowledgedChannels: 9,
          subscriptionVisibleWaitMs: 20_000,
          subscriptionHiddenWaitMs: 2_000,
          newSocketLastFrameAgeMs: null,
          newSocketHeartbeatAgeMs: expect.any(Number),
        }),
      }),
    );
    expect(next?.closeRequest).toEqual({
      code: WS_BROWSER_HEARTBEAT_STALE_CODE,
      reason: "subscriptions-unrestored",
    });
    next?.drop(WS_BROWSER_HEARTBEAT_STALE_CODE, "subscriptions-unrestored");
    jest.advanceTimersByTime(1_500);
    const replacement = FakeSocket.sockets.at(-1);
    expect(replacement).not.toBe(next);
    replacement?.open();
    expect(replacement?.sent.map((frame) => JSON.parse(frame))).toContainEqual({
      ...SUBSCRIBE_FRAME,
      since: 8,
      replayLimit: REPLAY_READ_INSTEAD_ABOVE_EVENTS,
    });
    replacement?.frame(
      JSON.stringify({
        type: "subscribed",
        channel: "thread",
        cursor: 8,
        complete: true,
      }),
    );
    expect(describeChannelDelivery("thread").channelAcked).toBe(true);
    const missing = extraChannels.at(-1);
    for (const [index, channel] of extraChannels.entries()) {
      if (channel !== missing) {
        replacement?.frame(JSON.stringify({ channel, event: "__event__", data: { payload: index }, seq: 9 }));
        replacement?.frame(JSON.stringify({ type: "subscribed", channel, cursor: 9, complete: true }));
      }
    }
    const sentAtOpen = replacement?.sent.length ?? 0;
    jest.advanceTimersByTime(5_000);
    expect(replacement?.sent.slice(sentAtOpen).map((frame) => JSON.parse(frame))).toEqual([
      expect.objectContaining({ type: "subscribe", channel: missing, since: 8 }),
    ]);
    replacement?.frame(JSON.stringify({ channel: missing, event: "__event__", data: { payload: 7 }, seq: 9 }));
    replacement?.frame(JSON.stringify({ type: "subscribed", channel: missing, cursor: 9, complete: true }));
    expect(extraChannels.every((channel) => describeChannelDelivery(channel).channelAcked)).toBe(true);
    expect(replayed).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    stopExtra.forEach((stop) => stop());

    replacement?.drop(1006, "");
    jest.advanceTimersByTime(1_500);
    const beforeSleep = FakeSocket.sockets.at(-1);
    expect(beforeSleep).not.toBe(replacement);
    beforeSleep?.open();
    beforeSleep?.frame(WS_BROWSER_HEARTBEAT_FRAME);
    const errorsBeforeSleep = errors.length;
    jest.advanceTimersByTime(19_990);
    expect(errors).toHaveLength(errorsBeforeSleep);
    // The device suspends rather than running the browser's clock and timers.
    clockJump += 13_000_000;
    jest.advanceTimersByTime(10);
    expect(errors.at(-1)).toMatchObject({
      message: "[WS Client] Reconnected socket did not restore subscriptions",
      context: {
        unacknowledgedChannels: 1,
        subscriptionVisibleWaitMs: 20_000,
        subscriptionHiddenWaitMs: 0,
        subscriptionLastWakeDetection: "clock-jump",
      },
    });

    beforeSleep?.drop(1006, "");
    jest.advanceTimersByTime(1_500);
    const beforeFreeze = FakeSocket.sockets.at(-1);
    expect(beforeFreeze).not.toBe(beforeSleep);
    beforeFreeze?.open();
    const errorsBeforeFreeze = errors.length;
    jest.advanceTimersByTime(5_000);
    // A frozen page: its timers stop, both of its clocks go on.
    clockJump += 45_000;
    monotonicJump += 45_000;
    jest.advanceTimersByTime(10_000);
    expect(errors).toHaveLength(errorsBeforeFreeze);
    jest.advanceTimersByTime(20_000);
    expect(errors.at(-1)).toMatchObject({
      message: "[WS Client] Reconnected socket did not restore subscriptions",
      context: { subscriptionLastWakeDetection: "timer-gap" },
    });
  } finally {
    dateNowSpy.mockRestore();
    monotonicSpy.mockRestore();
    jest.useRealTimers();
    Object.defineProperty(globalThis, "WebSocket", {
      configurable: true,
      value: originalSocket,
    });
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: undefined,
    });
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: undefined,
    });
    Object.defineProperty(
      navigator,
      "onLine",
      onlineDescriptor ?? { configurable: true, value: undefined },
    );
  }
});
