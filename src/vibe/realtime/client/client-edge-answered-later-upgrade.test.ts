import { expect, it, jest } from "bun:test";

import { OperationalOutcome } from "../../logger/operational-outcomes";
import {
  recordBrowserEdgeResponse,
  resetBrowserTransportEvidenceForTests,
} from "../../logger/browser-transport-evidence";
import type { EndpointLogger } from "../../logger/types";
import type { RealtimeSocket } from "./event-stream-socket";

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

it("cuts a later upgrade at 5 s once our edge answers HTTPS during it (prod uFAUD0NKlji0i3rS 18:47)", async () => {
  const fakeWindow = Object.assign(new EventTarget(), {
    location: { protocol: "https:", host: "example.com" },
  });
  const fakeDocument = Object.assign(new EventTarget(), {
    visibilityState: "visible",
    cookie: "",
  });
  const fallbacks: Array<string | null> = [];
  const logger: EndpointLogger = {
    isDebugEnabled: false,
    debug: () => undefined,
    info: (message, context) => {
      if (message === OperationalOutcome.WS_EVENT_STREAM_FALLBACK) {
        fallbacks.push(
          context && typeof context === "object" && "reason" in context
            ? String(context.reason)
            : null,
        );
      }
    },
    warn: () => undefined,
    vibe: () => undefined,
    error: () => undefined,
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
    value: FakeSocket,
  });
  Object.defineProperty(navigator, "onLine", {
    configurable: true,
    value: true,
  });
  resetBrowserTransportEvidenceForTests();
  const client = await import("./client");
  const unregister = client.registerEventStreamTransport(
    (): RealtimeSocket => ({
      readyState: 0,
      send: () => undefined,
      close: () => undefined,
      addEventListener: () => undefined,
    }),
  );
  const unsubscribe = client.subscribeToChannel<{ payload: { reply?: string } }>(
    "thread",
    "__event__",
    () => undefined,
    "en-US",
    logger,
  );
  try {
    const first = FakeSocket.sockets.at(-1);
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
    first?.drop(1006, "");
    // First retry: no edge answer, it times out on its own 5 s budget.
    for (let i = 0; i < 10 && FakeSocket.sockets.at(-1) === first; i++) {
      jest.advanceTimersByTime(500);
    }
    const retry1 = FakeSocket.sockets.at(-1);
    for (let i = 0; i < 20 && retry1?.closeRequest === null; i++) {
      jest.advanceTimersByTime(500);
    }
    // Second upgrade (15 s budget): our edge answers HTTPS 1 s in.
    for (let i = 0; i < 20 && FakeSocket.sockets.at(-1) === retry1; i++) {
      jest.advanceTimersByTime(250);
    }
    const retry2 = FakeSocket.sockets.at(-1);
    expect(retry2).not.toBe(retry1);
    const startedAt = Date.now();
    jest.advanceTimersByTime(1_000);
    recordBrowserEdgeResponse({
      at: Date.now(),
      requestId: "446cf498-907c-4e03-a98b-3790b61745ab",
      edgeRequestId: "2131c218-3729-4830-8b58-f2df63279b4c",
      node: "s2",
      status: 200,
      endpoint: "vibe/logger/error-monitor/client-log/POST",
    });
    for (let i = 0; i < 60 && retry2?.closeRequest === null; i++) {
      jest.advanceTimersByTime(250);
    }
    expect(retry2?.closeRequest?.code).toBe(4003);
    expect(Date.now() - startedAt).toBeLessThanOrEqual(5_500);
    jest.advanceTimersByTime(2_000);
    expect(fallbacks).toContain("handshake-timeout-edge-answered");
  } finally {
    unsubscribe();
    unregister();
    jest.useRealTimers();
  }
});
