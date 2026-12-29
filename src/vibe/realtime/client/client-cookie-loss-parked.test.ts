import { expect, it, jest } from "bun:test";

import { CSRF_TOKEN_COOKIE_NAME } from "@/env/constants";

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

/**
 * Prod iT-2azRJU5o_pPou (12-19 22:33): a guest tab's socket was parked in the
 * background; the browser's cookies were cleared meanwhile. Back in front, the
 * resume upgrade was answered 401 ("[WS] Upgrade from the app after the
 * browser cleared its cookies refused") and the page left 1.5 s later. The
 * cookie loss is the cause: reconnects pause until cookies return, and it
 * counts once as WS_SESSION_COOKIES_CLEARED, not as a connection error.
 */
it("resumes a cookie-loss hold when HTTP restores the session", async () => {
  const originalSocket = globalThis.WebSocket;
  const fakeWindow = Object.assign(new EventTarget(), {
    location: { protocol: "https:", host: "example.com" },
  });
  const fakeDocument = Object.assign(new EventTarget(), {
    visibilityState: "visible",
    cookie: `${CSRF_TOKEN_COOKIE_NAME}=fixture-csrf`,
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
  const setVisibility = (state: "visible" | "hidden"): void => {
    fakeDocument.visibilityState = state;
    fakeDocument.dispatchEvent(new Event("visibilitychange"));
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
    const { reconnectForIdentityChange, subscribeToChannel } =
      await import("./client");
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

    // Hidden and quiet: the client parks its socket.
    setVisibility("hidden");
    jest.advanceTimersByTime(120_000);
    expect(first?.closeRequest).not.toBeNull();
    first?.drop(first.closeRequest?.code ?? 1000, "", true);
    // The browser's cookies are cleared while the tab is in the background.
    fakeDocument.cookie = "";
    jest.advanceTimersByTime(5_000);
    const beforeResume = FakeSocket.sockets.length;

    // Back in front: the resume upgrade is refused (the browser reports 1006).
    setVisibility("visible");
    jest.advanceTimersByTime(700);
    const resume = FakeSocket.sockets.at(-1);
    expect(FakeSocket.sockets.length).toBe(beforeResume + 1);
    resume?.dispatchEvent(new Event("error"));
    resume?.drop(1006, "");
    const afterRefusal = FakeSocket.sockets.length;

    // Neither timers nor an identity notification with unreadable cookies
    // can start an upgrade during the hold.
    jest.advanceTimersByTime(1_500);
    reconnectForIdentityChange(logger);
    expect(FakeSocket.sockets).toHaveLength(afterRefusal);
    expect(errors).toEqual([]);
    expect(infos).toContain(OperationalOutcome.WS_SESSION_COOKIES_CLEARED);

    // The HTTP recovery callback already calls reconnectForIdentityChange.
    // No visibility change, new channel or timer is needed to start the dial.
    fakeDocument.cookie = `${CSRF_TOKEN_COOKIE_NAME}=recovered-csrf`;
    reconnectForIdentityChange(logger);
    expect(FakeSocket.sockets).toHaveLength(afterRefusal + 1);
    const recovered = FakeSocket.sockets.at(-1);
    recovered?.open();
    jest.advanceTimersByTime(1_000);
    expect(errors).toEqual([]);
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
});
