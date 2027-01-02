// Prod geOjbvijtg8N8L7w: a connection we reopened ourselves brought its greeting
// and then nothing. No drop came before it, so the report said neither why it
// was reopened nor what line it ran on.
import { expect, it, jest } from "bun:test";

import type { EndpointLogger, LoggerMetadata } from "../../logger/types";
import { WS_BROWSER_HEARTBEAT_FRAME } from "../core/types";
import { collectPageSocket } from "./page-socket.test-helpers";

class FakeSocket extends EventTarget {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSING = 2;
  static readonly CLOSED = 3;
  static readonly sockets: FakeSocket[] = [];

  readyState = 0;

  constructor(readonly url: string) {
    super();
    collectPageSocket(FakeSocket.sockets, this);
  }

  send(): void {
    // The mute line takes every frame and answers none.
  }

  close(): void {
    this.readyState = 2;
  }

  open(): void {
    this.readyState = 1;
    this.dispatchEvent(new Event("open"));
  }

  frame(data: string): void {
    this.dispatchEvent(Object.assign(new Event("message"), { data }));
  }
}

it("names why it reopened and on what line when the new connection stays mute", async () => {
  const originalSocket = globalThis.WebSocket;
  const errors: LoggerMetadata[] = [];
  const logger: EndpointLogger = {
    isDebugEnabled: false,
    debug: () => undefined,
    info: () => undefined,
    warn: () => undefined,
    vibe: () => undefined,
    error: (message, context) => {
      errors.push({ message, context });
    },
  };
  jest.useFakeTimers();
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: Object.assign(new EventTarget(), {
      location: { protocol: "https:", host: "example.com" },
    }),
  });
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    value: Object.assign(new EventTarget(), { visibilityState: "visible" }),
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
    const { reconnectForIdentityChange, subscribeToChannel } =
      await import("./client");
    subscribeToChannel(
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
        cursor: 1,
        complete: true,
      }),
    );

    reconnectForIdentityChange(logger);
    jest.advanceTimersByTime(1_000);
    const reopened = FakeSocket.sockets.at(-1);
    expect(reopened).not.toBe(first);
    reopened?.open();
    reopened?.frame(WS_BROWSER_HEARTBEAT_FRAME);
    // The subscribe waits out the identity grace before its own 20 s begin.
    jest.advanceTimersByTime(40_000);

    expect(errors).toContainEqual({
      message: "[WS Client] Reconnected socket did not restore subscriptions",
      context: expect.objectContaining({
        reopenedBy: "identity-changed",
        reconnectHandshakeMs: expect.any(Number),
        handshakeContext: expect.objectContaining({
          connectionRttMs: null,
        }),
      }),
    });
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
  }
});
