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

it("gives the wake the recovery budget when a hidden stream retry's timers never ran (prod biboKKYYaizjKUSa)", async () => {
  const originalSocket = globalThis.WebSocket;
  const fakeWindow = Object.assign(new EventTarget(), {
    location: { protocol: "https:", host: "example.com" },
  });
  const fakeDocument = Object.assign(new EventTarget(), {
    visibilityState: "visible",
  });
  const onlineDescriptor = Object.getOwnPropertyDescriptor(navigator, "onLine");
  const infos: LoggerMetadata[] = [];
  const errors: string[] = [];
  const logger: EndpointLogger = {
    isDebugEnabled: false,
    debug: () => undefined,
    info: (message, context) => {
      infos.push({ message, context });
    },
    warn: () => undefined,
    vibe: () => undefined,
    error: (message) => {
      errors.push(message);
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
  const basePerformanceNow = performance.now.bind(performance);
  const performanceNowSpy = spyOn(performance, "now").mockImplementation(
    () => basePerformanceNow() + systemClockOffsetMs,
  );
  // iOS freezes a hidden tab: wall and monotonic time move (the device stays
  // awake, so no device sleep), but none of the tab's timers run.
  const freezeHiddenTab = (ms: number): void => {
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
    // A chat answer is streaming: the hidden tab keeps retrying with a 4 s
    // upgrade deadline inside the stream window.
    preWarmChannel("thread", "en-US", logger);
    jest.advanceTimersByTime(1_000);

    // Prod biboKKYYaizjKUSa: 1006 in front, the reconnect starts visible and
    // the tab hides 468 ms into it. iOS then runs none of the tab's timers:
    // the 4 s deadline never fires while 21.6 s of wall time pass.
    first?.drop(1006, "");
    for (let i = 0; i < 60 && FakeSocket.sockets.at(-1) === first; i++) {
      jest.advanceTimersByTime(50);
    }
    const connecting = FakeSocket.sockets.at(-1);
    expect(connecting).not.toBe(first);
    jest.advanceTimersByTime(300);
    hide();
    freezeHiddenTab(21_600);
    show();
    // The drop check runs while the fresh foreground upgrade is still
    // connecting: wall time says 22 s down, the user saw under a second.
    jest.advanceTimersByTime(5_000);
    expect(errors).toEqual([]);
    expect(connecting?.closeRequest).not.toBeNull();
    const woke = FakeSocket.sockets.at(-1);
    expect(woke).not.toBe(connecting);
    woke?.open();
    woke?.frame(
      JSON.stringify({
        type: "subscribed",
        channel: "thread",
        cursor: 7,
        complete: true,
      }),
    );
    jest.advanceTimersByTime(30_000);
    expect(errors).toEqual([]);
    expect(infos).toContainEqual(
      expect.objectContaining({
        message: OperationalOutcome.WS_TRANSPORT_RESTORED,
      }),
    );

    // The same outage seen in front is still the error.
    preWarmChannel("thread", "en-US", logger);
    woke?.drop(1006, "");
    for (let i = 0; i < 30; i++) {
      jest.advanceTimersByTime(1_000);
      const retry = FakeSocket.sockets.at(-1);
      if (retry !== woke && retry?.readyState === 0) {
        retry.dispatchEvent(new Event("error"));
        retry.drop(1006, "");
      }
    }
    expect(errors).toContain(
      "[WS Client] Connection did not recover by the outage deadline",
    );
  } finally {
    dateNowSpy.mockRestore();
    performanceNowSpy.mockRestore();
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
