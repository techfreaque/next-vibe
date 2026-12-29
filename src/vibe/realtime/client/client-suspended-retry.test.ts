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

it("does not count hidden time against a foreground retry the tab hid during", async () => {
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
    jest.advanceTimersByTime(60_000);
    // Prod PhBgxALrYEsYw4zo: the socket closes in front, the reconnect starts,
    // and the user switches away 1.2 s into that upgrade.
    first?.drop(4002, "heartbeat-timeout");
    jest.advanceTimersByTime(500);
    const connecting = FakeSocket.sockets.at(-1);
    expect(connecting).not.toBe(first);
    jest.advanceTimersByTime(1_200);
    hide();
    jest.advanceTimersByTime(60_000);
    expect(errors).toHaveLength(0);
    expect(connecting?.closeRequest).toBeNull();

    // Back in front: the suspended upgrade is past its deadline, a fresh one
    // starts and opens.
    show();
    jest.advanceTimersByTime(1);
    expect(connecting?.closeRequest).not.toBeNull();
    connecting?.drop(1006, "");
    jest.advanceTimersByTime(3_000);
    const woke = FakeSocket.sockets.at(-1);
    expect(woke).not.toBe(connecting);
    woke?.open();
    expect(errors).toHaveLength(0);
    expect(infos).toContainEqual(
      expect.objectContaining({
        message: OperationalOutcome.WS_TRANSPORT_RESTORED,
      }),
    );

    // The same start, but the user stays in front: 20 s of visible downtime
    // is still the error.
    woke?.drop(4002, "heartbeat-timeout");
    for (let i = 0; i < 30; i++) {
      jest.advanceTimersByTime(1_000);
      const retry = FakeSocket.sockets.at(-1);
      if (retry !== woke && retry?.readyState === 0) {
        retry.dispatchEvent(new Event("error"));
        retry.drop(1006, "");
      }
    }
    expect(errors).toContainEqual(
      expect.objectContaining({
        message:
          "[WS Client] Connection did not recover by the outage deadline",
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
