import { afterEach, beforeEach, expect, it, jest } from "bun:test";

import { CSRF_TOKEN_COOKIE_NAME } from "@/env/constants";

import { OperationalOutcome } from "../../logger/operational-outcomes";
import type { EndpointLogger } from "../../logger/types";
import type {
  RealtimeCloseEvent,
  RealtimeMessageEvent,
  RealtimeSocket,
} from "./event-stream-socket";
import { collectPageSocket } from "./page-socket.test-helpers";

type FixtureEvent = RealtimeMessageEvent & RealtimeCloseEvent;

class FakeSocket implements RealtimeSocket {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSING = 2;
  static readonly CLOSED = 3;
  static readonly sockets: FakeSocket[] = [];

  readyState = 0;
  private readonly listeners: [string, (event: FixtureEvent) => void][] = [];

  constructor(readonly url: string) {
    collectPageSocket(FakeSocket.sockets, this);
  }

  addEventListener(
    type: string,
    listener: (event: FixtureEvent) => void,
  ): void {
    this.listeners.push([type, listener]);
  }

  send(): void {
    // The page never gets as far as sending here.
  }

  close(): void {
    this.readyState = 2;
  }

  /** A WebSocket hides the 401 behind 1006, the event stream names it. */
  refuse(): void {
    this.readyState = 3;
    const event = {
      code: 1006,
      reason: this.url.startsWith("https:") ? "event-stream-http-401" : "",
      wasClean: false,
      data: "",
    };
    for (const wanted of ["error", "close"]) {
      for (const [type, listener] of this.listeners) {
        if (type === wanted) {
          listener(event);
        }
      }
    }
  }
}

const saved = ["window", "document", "WebSocket"].map(
  (name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)] as const,
);
const savedOnline = Object.getOwnPropertyDescriptor(navigator, "onLine");
const fakeDocument = Object.assign(new EventTarget(), {
  visibilityState: "visible",
  cookie: "",
});

beforeEach(() => {
  jest.useFakeTimers();
  const define = (name: string, value: object): void => {
    Object.defineProperty(globalThis, name, { configurable: true, value });
  };
  define(
    "window",
    Object.assign(new EventTarget(), {
      location: { protocol: "https:", host: "example.com" },
    }),
  );
  define("document", fakeDocument);
  define("WebSocket", FakeSocket);
  Object.defineProperty(navigator, "onLine", {
    configurable: true,
    value: true,
  });
});

afterEach(() => {
  jest.useRealTimers();
  for (const [name, descriptor] of saved) {
    if (descriptor) {
      Object.defineProperty(globalThis, name, descriptor);
    } else {
      Reflect.deleteProperty(globalThis, name);
    }
  }
  if (savedOnline) {
    Object.defineProperty(navigator, "onLine", savedOnline);
  } else {
    Reflect.deleteProperty(navigator, "onLine");
  }
});

// Prod eF-H84X84MPhjLs4 (2026-12-28 16:28): a page without any cookie was
// refused with 401 four times in 1.5 s, upgrades and streams in turn.
it("stops dialling while the page has no identity and resumes with a new one", async () => {
  const rows: { level: string; message: string }[] = [];
  const log =
    (level: string) =>
    (message: string): void => {
      rows.push({ level, message });
    };
  const logger: EndpointLogger = {
    isDebugEnabled: false,
    debug: () => undefined,
    info: log("info"),
    warn: log("warn"),
    vibe: () => undefined,
    error: log("error"),
  };
  const {
    preWarmChannel,
    reconnectForIdentityChange,
    registerEventStreamTransport,
  } = await import("./client");
  registerEventStreamTransport((url) => new FakeSocket(url));
  preWarmChannel("test", "en-US", logger);

  let refused = 0;
  for (let second = 0; second < 120; second++) {
    const socket = FakeSocket.sockets.at(-1);
    if (socket?.readyState === 0) {
      socket.refuse();
      refused += 1;
    }
    jest.advanceTimersByTime(1_000);
  }
  // The first stream that says 401 ends it: nothing but a new identity helps.
  expect(FakeSocket.sockets.at(-1)?.url).toStartWith("https:");
  expect(
    FakeSocket.sockets.filter(({ url }) => url.startsWith("https:")),
  ).toHaveLength(1);
  expect(refused).toBe(FakeSocket.sockets.length);
  expect(rows.filter(({ level }) => level === "error")).toEqual([]);
  expect(
    rows.filter(
      ({ message }) => message === OperationalOutcome.WS_SESSION_COOKIES_CLEARED,
    ),
  ).toHaveLength(1);

  fakeDocument.cookie = `${CSRF_TOKEN_COOKIE_NAME}=new-identity`;
  reconnectForIdentityChange(logger);
  expect(FakeSocket.sockets).toHaveLength(refused + 1);
});
