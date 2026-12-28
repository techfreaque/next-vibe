import { expect, it, jest } from "bun:test";

import { OperationalOutcome } from "../../logger/operational-outcomes";
import type { EndpointLogger, LoggerMetadata } from "../../logger/types";
import { collectPageSocket } from "./page-socket.test-helpers";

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

  drop(code: number, reason: string): void {
    this.readyState = TestSocket.CLOSED;
    this.dispatchEvent(
      Object.assign(new Event("close"), { code, reason, wasClean: false }),
    );
  }

  requestId(): string {
    return new URL(this.url).searchParams.get("requestId") ?? "";
  }
}

it("measures a drop the user hid within a second in visible time, also when the page leaves hidden", async () => {
  const originalSocket = globalThis.WebSocket;
  const fakeWindow = Object.assign(new EventTarget(), {
    location: { protocol: "https:", host: "example.com" },
  });
  const fakeDocument = Object.assign(new EventTarget(), {
    visibilityState: "visible",
    cookie: "",
  });
  const hide = (): void => {
    fakeDocument.visibilityState = "hidden";
    fakeDocument.dispatchEvent(new Event("visibilitychange"));
  };
  const show = (): void => {
    fakeDocument.visibilityState = "visible";
    fakeDocument.dispatchEvent(new Event("visibilitychange"));
  };
  const subscribed = (socket: TestSocket | undefined): void => {
    socket?.dispatchEvent(
      Object.assign(new Event("message"), {
        data: JSON.stringify({
          type: "subscribed",
          channel: "test",
          cursor: 0,
          complete: true,
        }),
      }),
    );
  };
  const onlineDescriptor = Object.getOwnPropertyDescriptor(navigator, "onLine");
  const errors: LoggerMetadata[] = [];
  const info: LoggerMetadata[] = [];
  const infoMessages: string[] = [];
  const logger: EndpointLogger = {
    isDebugEnabled: false,
    debug: () => undefined,
    info: (message, context) => {
      info.push({ message, context });
      infoMessages.push(message);
    },
    warn: () => undefined,
    vibe: () => undefined,
    error: (message, context) => {
      errors.push({ message, context });
    },
  };
  jest.useFakeTimers();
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
    value: TestSocket,
  });
  Object.defineProperty(navigator, "onLine", {
    configurable: true,
    value: true,
  });
  try {
    const { preWarmChannel } = await import("./client");
    preWarmChannel("test", "en-US", logger);
    const first = TestSocket.sockets.at(-1);
    first?.open();
    // A quiet socket: no stream window keeps hidden retries on a deadline.
    jest.advanceTimersByTime(40_000);

    // Prod uFAUD0NKlji0i3rS: closed while visible, hidden right after; the
    // hidden retry hangs (the OS holds the network) for the whole wall budget.
    first?.drop(1006, "");
    // Before the 100-500 ms first retry: every retry starts hidden.
    jest.advanceTimersByTime(50);
    hide();
    jest.advanceTimersByTime(1_000);
    const hiddenRetry = TestSocket.sockets.at(-1);
    expect(hiddenRetry).not.toBe(first);
    jest.advanceTimersByTime(30_000);
    expect(errors).toEqual([]);

    // Back in front: the wake gets the visible budget and recovers.
    show();
    jest.advanceTimersByTime(3_000);
    const woke = TestSocket.sockets.at(-1);
    woke?.open();
    subscribed(woke);
    jest.advanceTimersByTime(40_000);
    expect(errors).toEqual([]);

    // Same start, but the page leaves while still hidden: nobody saw it.
    woke?.drop(1006, "");
    jest.advanceTimersByTime(50);
    hide();
    jest.advanceTimersByTime(31_000);
    fakeWindow.dispatchEvent(new Event("pagehide"));
    expect(errors).toEqual([]);
    expect(infoMessages).toContain(
      OperationalOutcome.WS_BACKGROUND_OUTAGE_LEFT_UNSEEN,
    );

    // Seen without a connection for 3 s, then hidden: our policy ends the
    // retries there, and the page closes hours later (prod
    // uyAqpPPlq61nG10q). Whoever watched it for 10 s saw an outage.
    for (const [seenMs, expectedErrors] of [
      [3_000, 0],
      [10_000, 1],
    ] as const) {
      show();
      fakeWindow.dispatchEvent(new Event("pageshow"));
      jest.advanceTimersByTime(3_000);
      const live = TestSocket.sockets.at(-1);
      live?.open();
      subscribed(live);
      jest.advanceTimersByTime(60_000);
      infoMessages.length = 0;
      errors.length = 0;
      live?.drop(1006, "");
      jest.advanceTimersByTime(seenMs);
      hide();
      for (let retry = 0; retry < 4; retry++) {
        const socket = TestSocket.sockets.at(-1);
        if (socket?.readyState === TestSocket.CONNECTING) {
          socket.drop(1006, "");
        }
        jest.advanceTimersByTime(20_000);
      }
      fakeWindow.dispatchEvent(new Event("pagehide"));
      expect(errors).toHaveLength(expectedErrors);
      expect(
        infoMessages.includes(
          OperationalOutcome.WS_BACKGROUND_OUTAGE_LEFT_UNSEEN,
        ),
      ).toBe(expectedErrors === 0);
    }
  } finally {
    jest.useRealTimers();
    Object.defineProperty(globalThis, "WebSocket", {
      configurable: true,
      value: originalSocket,
    });
    if (onlineDescriptor) {
      Object.defineProperty(navigator, "onLine", onlineDescriptor);
    }
    Reflect.deleteProperty(globalThis, "window");
    Reflect.deleteProperty(globalThis, "document");
  }
});
