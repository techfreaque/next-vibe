import { expect, it, jest } from "bun:test";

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

async function runOutage(
  edgeAnswerBeforeLeaveMs: number,
): Promise<{ errors: string[]; infos: LoggerMetadata[] }> {
  const originalSocket = globalThis.WebSocket;
  const fakeWindow = Object.assign(new EventTarget(), {
    location: { protocol: "https:", host: "example.com" },
  });
  const fakeDocument = Object.assign(new EventTarget(), {
    visibilityState: "visible",
    cookie: "",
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
  try {
    // A fresh module instance per case: its outage state is module-level.
    const clientModule: typeof import("./client") = await import(
      `./client?edge=${edgeAnswerBeforeLeaveMs}`
    );
    const { subscribeToChannel } = clientModule;
    const {
      recordBrowserEdgeResponse,
      recordBrowserTransportFailure,
      resetBrowserTransportEvidenceForTests,
    } = await import("../../logger/browser-transport-evidence");
    resetBrowserTransportEvidenceForTests();
    subscribeToChannel<{ payload: { reply?: string } }>(
      "thread",
      "__event__",
      () => undefined,
      () => undefined,
      "en-US",
      logger,
    );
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
    const setOnline = (online: boolean): void => {
      Object.defineProperty(navigator, "onLine", {
        configurable: true,
        value: online,
      });
      fakeWindow.dispatchEvent(new Event(online ? "online" : "offline"));
    };
    const failPending = (): void => {
      const retry = FakeSocket.sockets.at(-1);
      if (retry !== first && retry?.readyState === 0) {
        retry.dispatchEvent(new Event("error"));
        retry.drop(1006, "");
      }
    };

    // The phone goes offline for over a minute; every upgrade fails locally.
    setOnline(false);
    first?.drop(1006, "");
    for (let elapsed = 0; elapsed < 65_000; elapsed += 1_000) {
      jest.advanceTimersByTime(1_000);
      failPending();
    }
    // Back online on another network: upgrades and an HTTP request still
    // fail while the new link comes up, then our edge answers HTTP.
    setOnline(true);
    jest.advanceTimersByTime(5);
    failPending();
    jest.advanceTimersByTime(500);
    failPending();
    recordBrowserTransportFailure("http", "credits-get", Date.now());
    const leaveAfterMs = Math.max(2_400, edgeAnswerBeforeLeaveMs + 500);
    jest.advanceTimersByTime(leaveAfterMs - edgeAnswerBeforeLeaveMs);
    recordBrowserEdgeResponse({
      at: Date.now(),
      requestId: "newsletter-status",
      edgeRequestId: null,
      node: "s2",
      status: 200,
    });
    failPending();
    jest.advanceTimersByTime(edgeAnswerBeforeLeaveMs);
    fakeWindow.dispatchEvent(new Event("pagehide"));
    return { errors, infos };
  } finally {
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

it("names a page that left right after the visitor's network came back", async () => {
  // Prod iT-2azRJU5o_pPou: the first edge answer came 452 ms before pagehide.
  const { errors, infos } = await runOutage(450);
  expect(errors).not.toContain(
    "[WS Client] Connection was still down when the page left",
  );
  expect(infos).toContainEqual(
    expect.objectContaining({
      message: OperationalOutcome.WS_OUTAGE_VISITOR_NETWORK_DOWN,
      context: expect.objectContaining({
        dropReportTrigger: "pagehide",
        firstEdgeAnswerBeforeLeaveMs: 450,
      }),
    }),
  );
});

it("keeps it the error when our edge answered long enough before the page left", async () => {
  const { errors } = await runOutage(4_300);
  expect(errors).toContain(
    "[WS Client] Connection was still down when the page left",
  );
});
