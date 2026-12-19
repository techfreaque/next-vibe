import { expect, it, jest, spyOn } from "bun:test";

import { OperationalOutcome } from "../../logger/operational-outcomes";
import type { EndpointLogger, LoggerMetadata } from "../../logger/types";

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
    FakeSocket.sockets.push(this);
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

it("does not count a device sleep with the tab in front as visible outage time", async () => {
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
    jest.advanceTimersByTime(5_000);

    // Visible drop; the reconnect upgrade starts and hangs, then the laptop
    // sleeps for five minutes with the tab in front (prod 76VcMk1v9iafeBT3).
    first?.drop(1006, "");
    jest.advanceTimersByTime(600);
    const hanging = FakeSocket.sockets.at(-1);
    expect(hanging).not.toBe(first);
    sleepDevice(300_000);
    // First timers after the wake: no deadline report for the sleep, and the
    // upgrade that started before it is released at once.
    jest.advanceTimersByTime(5_000);
    expect(errors).toHaveLength(0);
    expect(hanging?.closeRequest).not.toBeNull();
    hanging?.drop(1006, "");
    jest.advanceTimersByTime(2_000);
    const afterWake = FakeSocket.sockets.at(-1);
    expect(afterWake).not.toBe(hanging);
    afterWake?.open();
    expect(errors).toHaveLength(0);
    expect(restoredSuspendMs).toBeGreaterThanOrEqual(290_000);

    // An outage that lasts 20 s of awake, visible time is still the error.
    // It began right after a wake, so the report first waits until the device
    // stayed awake another 20 s.
    afterWake?.frame(
      JSON.stringify({
        type: "subscribed",
        channel: "thread",
        cursor: 7,
        complete: true,
      }),
    );
    afterWake?.drop(1006, "");
    const failRetries = (seconds: number): void => {
      for (let i = 0; i < seconds; i++) {
        jest.advanceTimersByTime(1_000);
        const retry = FakeSocket.sockets.at(-1);
        if (retry !== afterWake && retry?.readyState === 0) {
          retry.dispatchEvent(new Event("error"));
          retry.drop(1006, "");
        }
      }
    };
    failRetries(30);
    expect(errors).toHaveLength(0);
    failRetries(20);
    // Still the error, and it names the wake the page lifecycle recorded.
    expect(errors).toContainEqual(
      expect.objectContaining({
        message: "[WS Client] Connection did not recover by the outage deadline",
        context: expect.objectContaining({
          dropCause: "device-suspended",
          lifecycle: expect.objectContaining({
            reason: "device-sleep",
            sleepDetectedBy: "clock-jump",
          }),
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
