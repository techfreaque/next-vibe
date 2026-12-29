import { expect, it, jest, spyOn } from "bun:test";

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

it("treats leaving during the first wake upgrade of a held background outage as unseen", async () => {
  const originalSocket = globalThis.WebSocket;
  const fakeWindow = Object.assign(new EventTarget(), {
    location: { protocol: "https:", host: "example.com" },
  });
  const fakeDocument = Object.assign(new EventTarget(), {
    visibilityState: "visible",
  });
  const onlineDescriptor = Object.getOwnPropertyDescriptor(navigator, "onLine");
  const infos: LoggerMetadata[] = [];
  let restoredSuspendMs: number | null = null;
  const errors: LoggerMetadata[] = [];
  const logger: EndpointLogger = {
    isDebugEnabled: false,
    debug: () => undefined,
    info: (message, context) => {
      infos.push({ message, context });
      if (
        message === OperationalOutcome.WS_TRANSPORT_RESTORED &&
        typeof context === "object" &&
        context !== null &&
        !Array.isArray(context) &&
        !(context instanceof Date) &&
        !(context instanceof Error) &&
        "deviceSuspendedDuringDropMs" in context
      ) {
        const value = context["deviceSuspendedDuringDropMs"];
        restoredSuspendMs = typeof value === "number" ? value : null;
      }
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
  let systemClockOffsetMs = 0;
  const dateNowSpy = spyOn(Date, "now").mockImplementation(
    () => baseDateNow() + systemClockOffsetMs,
  );
  // The device sleeps: wall time moves, no timer runs.
  const sleepDevice = (ms: number): void => {
    systemClockOffsetMs += ms;
  };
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
    const { preWarmChannel, subscribeToChannel } = await import("./client");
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
    jest.advanceTimersByTime(60_000);
    // The tab goes to the background, the quiet socket closes there and the
    // reconnect waits for the tab (prod VU0sKgSl7Ak0Lh7s 12-18 17:07).
    // The user sent a message; its reply streamed until 28 s before the tab
    // went to the background.
    preWarmChannel("thread", "en-US", logger);
    first?.frame(
      JSON.stringify({
        channel: "thread",
        event: "__event__",
        data: { payload: {} },
        seq: 8,
      }),
    );
    jest.advanceTimersByTime(28_000);
    // iOS throttles the hidden tab: the park timer has not run when it closes
    // the socket 5 s later.
    hide();
    sleepDevice(5_000);
    first?.drop(1006, "");
    jest.advanceTimersByTime(8_000);
    const before = FakeSocket.sockets.length;

    // Back in front: the wake upgrade starts; the user leaves 700 ms later.
    show();
    jest.advanceTimersByTime(400);
    expect(FakeSocket.sockets.length).toBe(before + 1);
    jest.advanceTimersByTime(700);
    fakeWindow.dispatchEvent(new Event("pagehide"));
    expect(errors).toHaveLength(0);
    expect(infos).toContainEqual(
      expect.objectContaining({
        message: OperationalOutcome.WS_BACKGROUND_OUTAGE_LEFT_UNSEEN,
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
