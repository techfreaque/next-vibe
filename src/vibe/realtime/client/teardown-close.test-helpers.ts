/** Shared scenario for the client-teardown-close tests (one run per file: the client registers its page listeners on import). */
import { jest, spyOn } from "bun:test";

import type { EndpointLogger } from "../../logger/types";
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
export async function leaveAfterHiddenClose(
  closeBeforeLeaveMs: number,
): Promise<{
  errors: string[];
  infos: string[];
}> {
  const originalSocket = globalThis.WebSocket;
  // The client registers its page listeners once per test file (on import).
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
    jest.advanceTimersByTime(30_000);
    // A reply just streamed: the hidden tab keeps its stream (prod
    // backgroundStreamRetryUntil set, retry scheduled).
    preWarmChannel("thread", "en-US", logger);
    first?.frame(
      JSON.stringify({
        channel: "thread",
        event: "__event__",
        data: { payload: {} },
        seq: 8,
      }),
    );
    jest.advanceTimersByTime(2_000);
    fakeDocument.visibilityState = "hidden";
    fakeDocument.dispatchEvent(new Event("visibilitychange"));
    jest.advanceTimersByTime(771);
    first?.drop(1006, "");
    // Wall time only: no timer (and no retry) runs between close and leave.
    offsetMs += closeBeforeLeaveMs;
    fakeWindow.dispatchEvent(new Event("pagehide"));
    return { errors, infos };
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
}
