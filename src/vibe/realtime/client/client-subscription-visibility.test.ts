import { expect, it, jest, spyOn } from "bun:test";

import { REPLAY_READ_INSTEAD_ABOVE_EVENTS } from "../core/types";
import { OperationalOutcome } from "../../logger/operational-outcomes";
import type { EndpointLogger, LoggerMetadata } from "../../logger/types";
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
  const dateNowSpy = spyOn(Date, "now").mockImplementation(() => baseDateNow());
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
    const { subscribeToChannel } = await import("./client");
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

    // A visible window that stays unanswered is still the error, and it says
    // how long the page waited visibly and hidden.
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
    expect(next?.sent).toHaveLength(1);
    hide();
    jest.advanceTimersByTime(2_000);
    show();
    // The return resends the unacknowledged subscribe on the open socket.
    expect(next?.sent).toHaveLength(2);
    jest.advanceTimersByTime(19_999);
    expect(errors).toHaveLength(0);
    jest.advanceTimersByTime(1);
    expect(errors).toContainEqual(
      expect.objectContaining({
        message: "[WS Client] Reconnected socket did not restore subscriptions",
        context: expect.objectContaining({
          unacknowledgedChannels: 1,
          subscriptionVisibleWaitMs: 20_000,
          subscriptionHiddenWaitMs: 2_000,
        }),
      }),
    );
  } finally {
    dateNowSpy.mockRestore();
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
