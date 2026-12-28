import { expect, it, jest } from "bun:test";

import type { EndpointLogger, LoggerMetadata } from "../../logger/types";
import { collectPageSocket } from "./page-socket.test-helpers";

class TestSocket extends EventTarget {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSED = 3;
  static readonly sockets: TestSocket[] = [];

  readyState = TestSocket.CONNECTING;

  constructor(readonly url: string) {
    super();
    collectPageSocket(TestSocket.sockets, this);
  }

  send(): void {}

  close(): void {
    this.readyState = TestSocket.CLOSED;
  }

  open(): void {
    this.readyState = TestSocket.OPEN;
    this.dispatchEvent(new Event("open"));
  }

  drop(code: number): void {
    this.readyState = TestSocket.CLOSED;
    this.dispatchEvent(
      Object.assign(new Event("close"), { code, reason: "", wasClean: false }),
    );
  }

  ticket(): string | null {
    return new URL(this.url).searchParams.get("ticket");
  }
}

async function flush(): Promise<void> {
  for (let i = 0; i < 5; i++) {
    await Promise.resolve();
  }
}

it("names a hung upgrade ticket fetch on a drop that never retried", async () => {
  // Prod 8YJqDpD3i5wDO2Mv 12-19: a visible, online tab sat 20 s after a
  // silent drop with no attempt, no retry due and no handshake pending. In
  // ticket mode the reconnect waits on an HTTP ticket call; the row must say so.
  const originalSocket = globalThis.WebSocket;
  const fakeWindow = Object.assign(new EventTarget(), {
    location: { protocol: "https:", host: "example.com" },
  });
  const fakeDocument = Object.assign(new EventTarget(), {
    visibilityState: "visible",
    cookie: "",
  });
  const onlineDescriptor = Object.getOwnPropertyDescriptor(navigator, "onLine");
  const errors: { message: string; meta: LoggerMetadata[] }[] = [];
  const logger: EndpointLogger = {
    isDebugEnabled: false,
    debug: () => undefined,
    info: () => undefined,
    warn: () => undefined,
    vibe: () => undefined,
    error: (message, ...meta) => {
      errors.push({ message, meta });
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
    value: TestSocket,
  });
  Object.defineProperty(navigator, "onLine", {
    configurable: true,
    value: true,
  });
  try {
    const { describeWsTicketState, preWarmChannel, registerWsTicketProvider } =
      await import("./client");
    let hang = false;
    const stop = registerWsTicketProvider(async () => {
      if (hang) {
        return await new Promise<string | null>(() => undefined);
      }
      return "ticket-ok";
    });
    preWarmChannel("test", "en-US", logger);
    TestSocket.sockets.at(-1)?.drop(1006);
    jest.advanceTimersByTime(1_000);
    TestSocket.sockets.at(-1)?.drop(1006);
    expect(describeWsTicketState().ticketMode).toBe(true);
    jest.advanceTimersByTime(2_000);
    await flush();
    const ticketed = TestSocket.sockets.at(-1);
    expect(ticketed?.ticket()).toBe("ticket-ok");
    ticketed?.open();
    jest.advanceTimersByTime(30_000);
    errors.length = 0;

    hang = true;
    const socketsBefore = TestSocket.sockets.length;
    ticketed?.drop(1006);
    jest.advanceTimersByTime(25_000);
    await flush();

    expect(TestSocket.sockets.length).toBe(socketsBefore);
    const row = errors.find((entry) =>
      entry.message.includes("did not recover by the outage deadline"),
    );
    expect(row?.meta[0]).toMatchObject({
      attempts: 0,
      retryScheduled: false,
      ticketMode: true,
    });
    expect(JSON.stringify(row?.meta[0])).toMatch(
      /"ticketFetchInFlightMs":(19|2\d)\d{3}/,
    );
    stop();
  } finally {
    jest.useRealTimers();
    Object.defineProperty(globalThis, "WebSocket", {
      configurable: true,
      value: originalSocket,
    });
    if (onlineDescriptor) {
      Object.defineProperty(navigator, "onLine", onlineDescriptor);
    }
  }
});
