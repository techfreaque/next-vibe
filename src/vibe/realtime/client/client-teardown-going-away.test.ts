import { expect, it, jest, spyOn } from "bun:test";

import { OperationalOutcome } from "../../logger/operational-outcomes";
import type { EndpointLogger } from "../../logger/types";
import { collectPageSocket } from "./page-socket.test-helpers";

class GoingAwaySocket extends EventTarget {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSING = 2;
  static readonly CLOSED = 3;
  static readonly sockets: GoingAwaySocket[] = [];
  readyState = 0;

  constructor(readonly url: string) {
    super();
    collectPageSocket(GoingAwaySocket.sockets, this);
  }

  send(): void {
    // no-op
  }

  close(): void {
    this.readyState = 2;
  }

  open(): void {
    this.readyState = 1;
    this.dispatchEvent(new Event("open"));
  }

  frame(data: string): void {
    this.dispatchEvent(Object.assign(new Event("message"), { data }));
  }

  drop(code: number, reason: string, wasClean = true): void {
    this.readyState = 3;
    this.dispatchEvent(
      Object.assign(new Event("close"), { code, reason, wasClean }),
    );
  }
}

it("classifies a clean 1001 before pagehide while the first reconnect is pending", async () => {
  const originalSocket = globalThis.WebSocket;
  const fakeWindow = Object.assign(new EventTarget(), {
    location: { protocol: "https:", host: "example.com" },
  });
  const fakeDocument = Object.assign(new EventTarget(), {
    visibilityState: "visible",
  });
  const onlineDescriptor = Object.getOwnPropertyDescriptor(navigator, "onLine");
  const infos: string[] = [];
  const errors: string[] = [];
  const logger: EndpointLogger = {
    isDebugEnabled: false,
    debug: () => undefined,
    info: (message) => {
      infos.push(message);
    },
    warn: () => undefined,
    vibe: () => undefined,
    error: (message) => {
      errors.push(message);
    },
  };
  jest.useFakeTimers();
  const baseDateNow = Date.now;
  const randomSpy = spyOn(Math, "random").mockReturnValue(0);
  let offsetMs = 0;
  const dateNowSpy = spyOn(Date, "now").mockImplementation(
    () => baseDateNow() + offsetMs,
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
    value: GoingAwaySocket,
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
    const socket = GoingAwaySocket.sockets[0];
    socket?.open();
    socket?.frame(
      JSON.stringify({
        type: "subscribed",
        channel: "thread",
        cursor: 1,
        complete: true,
      }),
    );
    jest.advanceTimersByTime(30_000);
    // The healthy socket closed before pagehide. The first retry starts
    // during the gap and has neither opened nor failed when the page leaves.
    socket?.drop(1001, "", true);
    offsetMs += 247;
    jest.advanceTimersByTime(247);
    expect(GoingAwaySocket.sockets).toHaveLength(2);
    expect(GoingAwaySocket.sockets[1]?.readyState).toBe(
      GoingAwaySocket.CONNECTING,
    );
    offsetMs += 1;
    fakeWindow.dispatchEvent(
      Object.assign(new Event("pagehide"), { persisted: false }),
    );
    expect(errors).toEqual([]);
    expect(infos).toContain(OperationalOutcome.WS_CLOSED_ON_UNLOAD);
  } finally {
    randomSpy.mockRestore();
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
