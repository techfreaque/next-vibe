import { expect, it, jest, spyOn } from "bun:test";

import { OperationalOutcome } from "../../logger/operational-outcomes";
import {
  recordBrowserEdgeResponse,
  resetBrowserTransportEvidenceForTests,
} from "../../logger/browser-transport-evidence";
import type { EndpointLogger } from "../../logger/types";
import type { RealtimeSocket } from "./event-stream-socket";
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

async function runBlockedUpgrade(edgeAnswersDuringHandshake: boolean): Promise<{
  fallbacks: Array<string | null>;
  streamSockets: number;
}> {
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
        const reason =
          context && typeof context === "object" && "reason" in context
            ? String(context.reason)
            : null;
        fallbacks.push(reason);
      }
    },
    warn: () => undefined,
    vibe: () => undefined,
    error: () => undefined,
  };
  let streamSockets = 0;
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
  // The event stream the tab moves to: it only has to exist here.
  const unregister = client.registerEventStreamTransport((): RealtimeSocket => {
    streamSockets++;
    return {
      readyState: 0,
      send: () => undefined,
      close: () => undefined,
      addEventListener: () => undefined,
    };
  });
  const unsubscribe = client.subscribeToChannel<{
    payload: { reply?: string };
  }>(
    "thread",
    "__event__",
    () => undefined,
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
    // The retry upgrade hangs; this page's HTTPS still reaches our edge.
    for (let i = 0; i < 10 && FakeSocket.sockets.at(-1) === first; i++) {
      jest.advanceTimersByTime(1_000);
    }
    const retry = FakeSocket.sockets.at(-1);
    expect(retry).not.toBe(first);
    if (edgeAnswersDuringHandshake) {
      jest.advanceTimersByTime(500);
      recordBrowserEdgeResponse({
        at: Date.now(),
        requestId: "446cf498-907c-4e03-a98b-3790b61745ab",
        edgeRequestId: "2131c218-3729-4830-8b58-f2df63279b4c",
        node: "s2",
        status: 503,
        endpoint: "credits/GET",
      });
    }
    // The handshake deadline closes the retry.
    for (let i = 0; i < 20 && retry?.closeRequest === null; i++) {
      jest.advanceTimersByTime(1_000);
    }
    if (retry && retry.readyState !== 3) {
      retry.drop(4003, "");
    }
    jest.advanceTimersByTime(10_000);
    return { fallbacks, streamSockets };
  } finally {
    unsubscribe();
    unregister();
    jest.useRealTimers();
  }
}

it("moves to the event stream after one upgrade timeout after an HTTPS error from our edge (prod NhUReZgdh_PnN18B)", async () => {
  const result = await runBlockedUpgrade(true);
  expect(result.fallbacks).toEqual(["handshake-timeout-edge-answered"]);
  expect(result.streamSockets).toBeGreaterThan(0);
});
