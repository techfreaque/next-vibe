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

it("reconnects at once when an HTTP request reaches our edge during the backoff, once per outage", async () => {
  const originalSocket = globalThis.WebSocket;
  const fakeWindow = Object.assign(new EventTarget(), {
    location: { protocol: "https:", host: "example.com" },
  });
  const fakeDocument = Object.assign(new EventTarget(), {
    visibilityState: "visible",
  });
  const onlineDescriptor = Object.getOwnPropertyDescriptor(navigator, "onLine");
  const infos: LoggerMetadata[] = [];
  const errors: LoggerMetadata[] = [];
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
  // The longest retry waits: the random spread only shortens them.
  const longestWaits = spyOn(Math, "random").mockReturnValue(1);
  const baseDateNow = Date.now;
  const dateNowSpy = spyOn(Date, "now").mockImplementation(() => baseDateNow());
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
    const { recordBrowserEdgeResponse } =
      await import("../../logger/browser-transport-evidence");
    const edgeAnswer = (requestId: string): void =>
      recordBrowserEdgeResponse({
        at: Date.now(),
        requestId,
        edgeRequestId: null,
        node: "s2",
        status: 200,
      });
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
    // Before any outage an HTTP answer changes nothing.
    edgeAnswer("before-outage");
    expect(FakeSocket.sockets).toHaveLength(1);

    first?.drop(1006, "");
    jest.advanceTimersByTime(600);
    const fastRetry = FakeSocket.sockets.at(-1);
    expect(fastRetry).not.toBe(first);
    fastRetry?.dispatchEvent(new Event("error"));
    fastRetry?.drop(1006, "");
    // Backoff pending: an answer from our edge proves the path, retry now.
    const socketsInBackoff = FakeSocket.sockets.length;
    jest.advanceTimersByTime(100);
    expect(FakeSocket.sockets).toHaveLength(socketsInBackoff);
    edgeAnswer("http-proves-path");
    expect(FakeSocket.sockets).toHaveLength(socketsInBackoff + 1);
    const provenRetry = FakeSocket.sockets.at(-1);
    // While that handshake runs, more answers start nothing.
    edgeAnswer("during-handshake");
    expect(FakeSocket.sockets).toHaveLength(socketsInBackoff + 1);
    provenRetry?.dispatchEvent(new Event("error"));
    provenRetry?.drop(1006, "");
    // Once per outage: a path that answers HTTP but blocks upgrades keeps
    // its backoff.
    edgeAnswer("second-answer");
    expect(FakeSocket.sockets).toHaveLength(socketsInBackoff + 1);
    jest.advanceTimersByTime(30_000);
    const backoffRetry = FakeSocket.sockets.at(-1);
    expect(backoffRetry).not.toBe(provenRetry);
    backoffRetry?.open();
    expect(infos).toContainEqual(
      expect.objectContaining({
        message: OperationalOutcome.WS_TRANSPORT_RESTORED,
        context: expect.objectContaining({
          edgeProvenRetry: expect.objectContaining({
            requestId: "http-proves-path",
            savedMs: 1_900,
          }),
        }),
      }),
    );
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
