import { expect, it, jest } from "bun:test";

import type { EndpointLogger } from "../../logger/types";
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

it("asks for a fresh upgrade ticket per socket after two fast handshake refusals", async () => {
  const originalSocket = globalThis.WebSocket;
  const fakeWindow = Object.assign(new EventTarget(), {
    location: { protocol: "https:", host: "example.com" },
  });
  const fakeDocument = Object.assign(new EventTarget(), {
    visibilityState: "visible",
    cookie: "",
  });
  const onlineDescriptor = Object.getOwnPropertyDescriptor(navigator, "onLine");
  const infoMessages: string[] = [];
  const logger: EndpointLogger = {
    isDebugEnabled: false,
    debug: () => undefined,
    info: (message) => {
      infoMessages.push(message);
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
    value: TestSocket,
  });
  Object.defineProperty(navigator, "onLine", {
    configurable: true,
    value: true,
  });
  try {
    const { describeWsTicketState, preWarmChannel, registerWsTicketProvider } =
      await import("./client");
    let issued = 0;
    const stop = registerWsTicketProvider(async () => {
      issued++;
      return `ticket-${issued}`;
    });
    preWarmChannel("test", "en-US", logger);
    const first = TestSocket.sockets.at(-1);
    expect(first?.ticket()).toBeNull();

    // 401 on every upgrade: the browser closes within milliseconds.
    first?.drop(1006);
    jest.advanceTimersByTime(1_000);
    const second = TestSocket.sockets.at(-1);
    expect(second).not.toBe(first);
    expect(second?.ticket()).toBeNull();
    second?.drop(1006);
    expect(describeWsTicketState().ticketMode).toBe(true);

    jest.advanceTimersByTime(2_000);
    await flush();
    const third = TestSocket.sockets.at(-1);
    expect(third?.ticket()).toBe("ticket-1");
    third?.drop(1006);
    jest.advanceTimersByTime(4_000);
    await flush();
    const fourth = TestSocket.sockets.at(-1);
    expect(fourth?.ticket()).toBe("ticket-2");

    fourth?.open();
    expect(describeWsTicketState().fastRefusals).toBe(0);
    expect(infoMessages).toContain(
      "[WS Client] Fast handshake refusals, using upgrade tickets",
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
