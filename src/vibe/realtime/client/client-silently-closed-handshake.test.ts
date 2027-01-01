import { expect, it, jest, spyOn } from "bun:test";

import type { EndpointLogger } from "../../logger/types";
import { collectPageSocket } from "./page-socket.test-helpers";

/**
 * A suspended phone can lose a socket that is still connecting and deliver
 * neither open nor close. The handshake deadline has to release it anyway, or
 * the page waits on it for good (prod biboKKYYaizjKUSa, 22 minutes).
 */

class TestSocket extends EventTarget {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSING = 2;
  static readonly CLOSED = 3;
  static readonly sockets: TestSocket[] = [];

  readyState = TestSocket.CONNECTING;
  closeReason: string | null = null;

  constructor(readonly url: string) {
    super();
    collectPageSocket(TestSocket.sockets, this);
  }

  send(): void {
    // Nothing reads what the page says.
  }

  close(_code = 1000, reason = ""): void {
    this.closeReason ??= reason;
    this.readyState = TestSocket.CLOSED;
  }

  open(): void {
    this.readyState = TestSocket.OPEN;
    this.dispatchEvent(new Event("open"));
  }

  drop(code: number): void {
    this.readyState = TestSocket.CLOSED;
    this.dispatchEvent(new CloseEvent("close", { code }));
  }
}

const fakeDocument = Object.assign(new EventTarget(), {
  visibilityState: "visible",
  cookie: "",
});
const fakeWindow = Object.assign(new EventTarget(), {
  location: { protocol: "https:", host: "example.com" },
});
for (const [name, value] of [
  ["window", fakeWindow],
  ["document", fakeDocument],
  ["WebSocket", TestSocket],
] as const) {
  Object.defineProperty(globalThis, name, { configurable: true, value });
}
Object.defineProperty(navigator, "onLine", { configurable: true, value: true });

const logger: EndpointLogger = {
  isDebugEnabled: false,
  debug: () => undefined,
  info: () => undefined,
  warn: () => undefined,
  vibe: () => undefined,
  error: () => undefined,
};

it("releases a handshake that closed without a close event", async () => {
  jest.useFakeTimers();
  // Both clocks move together, or the page reads the test as a device sleep.
  const startedAt = Date.now();
  const performanceNow = spyOn(performance, "now").mockImplementation(
    () => Date.now() - startedAt,
  );
  try {
    const { subscribeToChannel } = await import("./client");
    const unsubscribe = subscribeToChannel(
      "user/u1/ws-thread-first",
      "__event__",
      () => undefined,
      () => undefined,
      "en-US",
      logger,
    );
    TestSocket.sockets[0]?.open();
    TestSocket.sockets[0]?.drop(1006);
    jest.advanceTimersByTime(1_000);
    const lost = TestSocket.sockets.at(-1);
    expect(TestSocket.sockets).toHaveLength(2);
    if (!lost) {
      expect.unreachable("no reconnect");
    }

    lost.readyState = TestSocket.CLOSED;
    jest.advanceTimersByTime(30_000);

    expect(lost.closeReason).toBe("reconnect-handshake-timeout");
    expect(TestSocket.sockets.length).toBeGreaterThan(2);
    unsubscribe();
  } finally {
    performanceNow.mockRestore();
    jest.useRealTimers();
  }
});
