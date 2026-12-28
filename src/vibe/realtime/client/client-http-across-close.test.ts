import { expect, it, jest, spyOn } from "bun:test";

import { OperationalOutcome } from "../../logger/operational-outcomes";
import {
  recordBrowserHttpSettled,
  recordBrowserHttpStart,
  recordBrowserTransportFailure,
  resetBrowserTransportEvidenceForTests,
} from "../../logger/browser-transport-evidence";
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

it("holds the outage deadline for an HTTP request in flight across the close and reports how it ended (prod uFAUD0NKlji0i3rS)", async () => {
  const originalSocket = globalThis.WebSocket;
  const fakeWindow = Object.assign(new EventTarget(), {
    location: { protocol: "https:", host: "example.com" },
  });
  const fakeDocument = Object.assign(new EventTarget(), {
    visibilityState: "visible",
  });
  const onlineDescriptor = Object.getOwnPropertyDescriptor(navigator, "onLine");
  const infos: LoggerMetadata[] = [];
  const errors: Array<{
    message: string;
    context: LoggerMetadata | undefined;
  }> = [];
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
    resetBrowserTransportEvidenceForTests();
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
    let back: FakeSocket | undefined;
    const failRetries = (seconds: number): void => {
      for (let i = 0; i < seconds; i++) {
        jest.advanceTimersByTime(1_000);
        const retry = FakeSocket.sockets.at(-1);
        if (retry !== first && retry !== back && retry?.readyState === 0) {
          retry.dispatchEvent(new Event("error"));
          retry.drop(1006, "");
        }
      }
    };
    const deadlineRows = (): typeof errors =>
      errors.filter(
        (row) =>
          row.message ===
          "[WS Client] Connection did not recover by the outage deadline",
      );

    // The vote POST leaves 1.1 s before the socket closes and hangs.
    const voteId = "1af9fba0-841b-447b-afa0-1d109a02c9af";
    recordBrowserHttpStart(voteId, Date.now());
    jest.advanceTimersByTime(1_100);
    first?.drop(1006, "");
    failRetries(26);
    // Past the 20 s deadline: held while the POST is still open.
    expect(deadlineRows()).toHaveLength(0);

    // It fails with no answer; the next drop check reports with its outcome.
    recordBrowserHttpSettled(voteId, Date.now(), false);
    recordBrowserTransportFailure("http", voteId, Date.now());
    failRetries(6);
    expect(deadlineRows()).toHaveLength(1);
    expect(deadlineRows()[0]?.context).toMatchObject({
      httpAcrossClose: {
        requestId: voteId,
        responded: false,
        edgeAnsweredSinceClose: false,
      },
    });
    // Still the error at the client: only the intake can reclassify it.
    expect(infos).not.toContainEqual(
      expect.objectContaining({
        message: OperationalOutcome.WS_OUTAGE_VISITOR_NETWORK_DOWN,
      }),
    );

    // Recover, then an outage whose request never settles: the hold ends
    // at its cap and the row says the request was still open.
    for (
      let i = 0;
      i < 120 && FakeSocket.sockets.at(-1)?.readyState !== 0;
      i++
    ) {
      jest.advanceTimersByTime(1_000);
    }
    back = FakeSocket.sockets.at(-1);
    expect(back?.readyState).toBe(0);
    back?.open();
    back?.frame(
      JSON.stringify({
        type: "subscribed",
        channel: "thread",
        cursor: 7,
        complete: true,
      }),
    );
    jest.advanceTimersByTime(60_000);
    const stuckId = "2bf9fba0-841b-447b-afa0-1d109a02c9af";
    recordBrowserHttpStart(stuckId, Date.now());
    jest.advanceTimersByTime(500);
    back?.drop(1006, "");
    failRetries(45);
    expect(deadlineRows()).toHaveLength(1);
    failRetries(15);
    expect(deadlineRows()).toHaveLength(2);
    expect(deadlineRows()[1]?.context).toMatchObject({
      httpAcrossClose: {
        requestId: stuckId,
        settledAfterCloseMs: null,
        responded: null,
      },
    });
  } finally {
    resetBrowserTransportEvidenceForTests();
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
