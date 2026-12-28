import { expect, it, jest } from "bun:test";

import type { EndpointLogger } from "../../logger/types";
import type {
  RealtimeCloseEvent,
  RealtimeMessageEvent,
  RealtimeSocket,
} from "./event-stream-socket";
import { collectPageSocket } from "./page-socket.test-helpers";

type AnySocketListener = (
  event: RealtimeMessageEvent & RealtimeCloseEvent,
) => void;

class TestSocket implements RealtimeSocket {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSED = 3;
  static readonly sockets: TestSocket[] = [];

  readyState = TestSocket.CONNECTING;
  private readonly listeners = new Map<string, Set<AnySocketListener>>();

  constructor(readonly url: string) {
    collectPageSocket(TestSocket.sockets, this);
  }

  addEventListener(type: "open" | "error", listener: () => void): void;
  addEventListener(
    type: "message",
    listener: (event: RealtimeMessageEvent) => void,
  ): void;
  addEventListener(
    type: "close",
    listener: (event: RealtimeCloseEvent) => void,
  ): void;
  addEventListener(
    type: "open" | "error" | "message" | "close",
    listener: AnySocketListener,
  ): void {
    const set = this.listeners.get(type) ?? new Set();
    set.add(listener);
    this.listeners.set(type, set);
  }

  send(): void {}

  close(): void {
    this.readyState = TestSocket.CLOSED;
  }

  open(): void {
    this.readyState = TestSocket.OPEN;
    for (const listener of this.listeners.get("open") ?? []) {
      listener({ data: "", code: 0, reason: "", wasClean: true });
    }
  }

  drop(code: number): void {
    this.readyState = TestSocket.CLOSED;
    for (const listener of this.listeners.get("close") ?? []) {
      listener({ data: "", code, reason: "", wasClean: false });
    }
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

it("skips WebSocket upgrade tickets when connecting over the HTTP event stream", async () => {
  // Prod 8YJqDpD3i5wDO2Mv 12-21: after switching to the HTTP event stream,
  // connect() still fetched a WS upgrade ticket over HTTP, stalling reconnects
  // for 13+ s with ticket-fetch-in-flight while the event stream already sends
  // same-origin cookies.
  const originalSocket = globalThis.WebSocket;
  const fakeWindow = Object.assign(new EventTarget(), {
    location: { protocol: "https:", host: "example.com" },
  });
  const fakeDocument = Object.assign(new EventTarget(), {
    visibilityState: "visible",
    cookie: "",
  });
  const onlineDescriptor = Object.getOwnPropertyDescriptor(navigator, "onLine");
  const logger: EndpointLogger = {
    isDebugEnabled: false,
    debug: () => undefined,
    info: () => undefined,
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
    value: TestSocket,
  });
  Object.defineProperty(navigator, "onLine", {
    configurable: true,
    value: true,
  });
  try {
    const {
      describeRealtimeTransport,
      describeWsTicketState,
      preWarmChannel,
      registerEventStreamTransport,
      registerWsTicketProvider,
    } = await import("./client");

    let ticketCalls = 0;
    const stopTicket = registerWsTicketProvider(async () => {
      ticketCalls++;
      return await new Promise<string | null>(() => undefined);
    });
    const eventStreams: TestSocket[] = [];
    const stopStream = registerEventStreamTransport((url) => {
      const stream = new TestSocket(url);
      eventStreams.push(stream);
      return stream;
    });

    preWarmChannel("test", "en-US", logger);
    // Two fast WebSocket refusals enable both upgradeTicketMode and event-stream fallback.
    TestSocket.sockets.at(-1)?.drop(1006);
    jest.advanceTimersByTime(1_000);
    TestSocket.sockets.at(-1)?.drop(1006);

    expect(describeWsTicketState().ticketMode).toBe(true);
    expect(describeRealtimeTransport().transport).toBe("event-stream");

    // Next reconnect uses event-stream and must open immediately without calling wsTicketProvider.
    jest.advanceTimersByTime(2_000);
    await flush();
    expect(ticketCalls).toBe(0);
    expect(eventStreams).toHaveLength(1);
    expect(eventStreams[0]?.ticket()).toBeNull();

    stopStream();
    stopTicket();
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
