import { expect, it, jest, spyOn } from "bun:test";

import { OperationalOutcome } from "../../logger/operational-outcomes";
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

it("holds a heartbeat-silent close found on a dark wake when the device sleeps again before it is confirmed", async () => {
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
  // The longest retry waits: the random spread only shortens them.
  const longestWaits = spyOn(Math, "random").mockReturnValue(1);
  const baseDateNow = Date.now;
  let systemClockOffsetMs = 0;
  const dateNowSpy = spyOn(Date, "now").mockImplementation(
    () => baseDateNow() + systemClockOffsetMs,
  );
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
    jest.advanceTimersByTime(5_000);

    first?.frame('{"type":"heartbeat"}');

    // The Mac sleeps with the tab in front. The server pings, gets no pong and
    // reaps the socket, but its close frame never reaches the sleeping device:
    // the browser socket stays OPEN. On a brief (dark) wake the page runs as
    // visible with no network and only its own heartbeat deadline notices
    // (prod 76VcMk1v9iafeBT3 12-19, r1218i tab: one heartbeat 7 ms after open,
    // server reap 4002 at +81 s, client close 4004 at +493 s 5 s after its
    // resume, 0 retries, report delivered 16.6 minutes later).
    sleepDevice(480_000);
    jest.advanceTimersByTime(5_000);
    jest.advanceTimersByTime(5_000);
    expect(first?.closeRequest?.code).toBe(4004);
    first?.drop(4004, "browser-heartbeat-silent");
    const failRetries = (seconds: number): void => {
      for (let i = 0; i < seconds; i++) {
        jest.advanceTimersByTime(1_000);
        const retry = FakeSocket.sockets.at(-1);
        if (retry !== first && retry?.readyState === 0) {
          retry.dispatchEvent(new Event("error"));
          retry.drop(1006, "");
        }
      }
    };
    failRetries(30);
    expect(errors).toHaveLength(0);

    // The device sleeps again before the outage was confirmed.
    sleepDevice(1_000_000);
    jest.advanceTimersByTime(5_000);
    expect(errors).toHaveLength(0);
    expect(infos).toContain(OperationalOutcome.WS_POST_WAKE_OUTAGE_HELD);

    // The real wake reconnects within its budget: nothing to report.
    let reconnectedAfterMs: number | null = null;
    for (let ms = 0; ms < 30_000 && reconnectedAfterMs === null; ms += 500) {
      jest.advanceTimersByTime(500);
      const retry = FakeSocket.sockets.at(-1);
      if (retry !== first && retry?.readyState === 0) {
        retry.open();
        retry.frame(
          JSON.stringify({
            type: "subscribed",
            channel: "thread",
            cursor: 7,
            complete: true,
          }),
        );
        reconnectedAfterMs = ms;
      }
    }
    expect(reconnectedAfterMs).not.toBeNull();
    jest.advanceTimersByTime(30_000);
    expect(errors).toEqual([]);
  } finally {
    dateNowSpy.mockRestore();
    longestWaits.mockRestore();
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
