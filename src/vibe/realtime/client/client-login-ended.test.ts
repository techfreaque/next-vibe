import { expect, it, jest } from "bun:test";

import type { EndpointLogger } from "../../logger/types";
import { collectPageSocket } from "./page-socket.test-helpers";

class FakeSocket extends EventTarget {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSING = 2;
  static readonly CLOSED = 3;
  static readonly sockets: FakeSocket[] = [];

  readyState = 0;
  readonly sent: string[] = [];

  constructor(readonly url: string) {
    super();
    collectPageSocket(FakeSocket.sockets, this);
  }

  send(frame: string): void {
    this.sent.push(frame);
  }

  close(): void {
    this.readyState = 2;
  }

  open(): void {
    this.readyState = 1;
    this.dispatchEvent(new Event("open"));
  }

  acknowledge(channel: string): void {
    const frame = { type: "subscribed", channel, cursor: 1, complete: true };
    this.dispatchEvent(
      Object.assign(new Event("message"), { data: JSON.stringify(frame) }),
    );
  }

  endLogin(): void {
    this.readyState = 3;
    this.dispatchEvent(
      Object.assign(new Event("close"), {
        code: 1008,
        reason: "Session ended",
        wasClean: true,
      }),
    );
  }

  subscribed(channel: string): boolean {
    return this.sent.some(
      (frame) =>
        frame.includes('"type":"subscribe"') && frame.includes(`"${channel}"`),
    );
  }
}

// Prod BJ1ZWdlmsyAzSq0A (2026-12-31 13:12): the session ended, the page
// asked for the account's channel on its new guest socket and waited 20 s.
it("renews the identity before it subscribes when the server ended the login", async () => {
  const errors: string[] = [];
  const logger: EndpointLogger = {
    isDebugEnabled: false,
    debug: () => undefined,
    info: () => undefined,
    warn: () => undefined,
    vibe: () => undefined,
    error: (message) => {
      errors.push(message);
    },
  };
  const define = (target: object, name: string, value: object | true): void => {
    Object.defineProperty(target, name, { configurable: true, value });
  };
  jest.useFakeTimers();
  define(
    globalThis,
    "window",
    Object.assign(new EventTarget(), {
      location: { protocol: "https:", host: "example.com" },
    }),
  );
  define(
    globalThis,
    "document",
    Object.assign(new EventTarget(), { visibilityState: "visible" }),
  );
  define(globalThis, "WebSocket", FakeSocket);
  define(navigator, "onLine", true);
  const { onGuestSocketIdentityChange, subscribeToChannel } =
    await import("./client");
  const listen = (channel: string): (() => void) =>
    subscribeToChannel(
      channel,
      "__event__",
      () => undefined,
      () => undefined,
      "en-US",
      logger,
    );
  const leaveAccount = listen("user/account/credits");
  listen("shared");
  const first = FakeSocket.sockets[0];
  first?.open();
  first?.acknowledge("user/account/credits");
  first?.acknowledge("shared");
  jest.advanceTimersByTime(30_000);

  let renewals = 0;
  onGuestSocketIdentityChange(() => {
    renewals += 1;
    // The route renders again as a guest.
    setTimeout(() => {
      leaveAccount();
      listen("user/guest/credits");
    }, 1_000);
  });
  first?.endLogin();
  expect(renewals).toBe(1);

  jest.advanceTimersByTime(2_000);
  const second = FakeSocket.sockets.at(-1);
  expect(second).not.toBe(first);
  second?.open();
  jest.advanceTimersByTime(4_000);
  expect(second?.subscribed("user/account/credits")).toBe(false);
  expect(second?.subscribed("user/guest/credits")).toBe(true);
  expect(second?.subscribed("shared")).toBe(true);
  second?.acknowledge("user/guest/credits");
  second?.acknowledge("shared");
  jest.advanceTimersByTime(25_000);
  expect(errors).toEqual([]);
  jest.useRealTimers();
});
