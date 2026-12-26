import { expect, it, jest, spyOn } from "bun:test";

import { OperationalOutcome } from "../../logger/operational-outcomes";
import type { EndpointLogger } from "../../logger/types";
import type { RealtimeCloseEvent, RealtimeMessageEvent, RealtimeSocket } from "./event-stream-socket";

type AnyEvent = RealtimeMessageEvent & RealtimeCloseEvent;

class FakeEventStreamSocket implements RealtimeSocket {
  static readonly instances: FakeEventStreamSocket[] = [];
  readyState = 0;
  private readonly listeners = new Map<string, Set<(event: AnyEvent) => void>>();

  constructor(readonly url: string) {
    FakeEventStreamSocket.instances.push(this);
  }

  send(): void {
    // no-op
  }

  close(): void {
    this.readyState = 2;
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
    listener: (event: AnyEvent) => void,
  ): void {
    const set = this.listeners.get(type) ?? new Set();
    set.add(listener);
    this.listeners.set(type, set);
  }

  open(): void {
    this.readyState = 1;
    for (const listener of this.listeners.get("open") ?? []) {
      listener({ data: "", code: 0, reason: "", wasClean: true });
    }
  }

  frame(data: string): void {
    for (const listener of this.listeners.get("message") ?? []) {
      listener({ data, code: 0, reason: "", wasClean: true });
    }
  }

  drop(code: number, reason: string, wasClean = false): void {
    this.readyState = 3;
    for (const listener of this.listeners.get("close") ?? []) {
      listener({ data: "", code, reason, wasClean });
    }
  }
}

class FailingWebSocket extends EventTarget {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSING = 2;
  static readonly CLOSED = 3;
  readyState = 0;

  constructor() {
    super();
    queueMicrotask(() => {
      this.readyState = 3;
      this.dispatchEvent(
        Object.assign(new Event("close"), {
          code: 1006,
          reason: "",
          wasClean: false,
        }),
      );
    });
  }

  send(): void {
    // no-op
  }

  close(): void {
    this.readyState = 2;
  }
}

it("classifies an open event-stream read-failed TypeError right before pagehide as WS_CLOSED_ON_UNLOAD", async () => {
  const originalSocket = globalThis.WebSocket;
  const fakeWindow = Object.assign(new EventTarget(), {
    location: { protocol: "https:", host: "example.com" },
  });
  const fakeDocument = Object.assign(new EventTarget(), {
    visibilityState: "visible",
    cookie: "",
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
  jest.useFakeTimers();
  const baseDateNow = Date.now;
  let offsetMs = 0;
  const dateNowSpy = spyOn(Date, "now").mockImplementation(
    () => baseDateNow() + offsetMs,
  );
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
    value: FailingWebSocket,
  });
  Object.defineProperty(navigator, "onLine", {
    configurable: true,
    value: true,
  });
  try {
    const { registerEventStreamTransport, subscribeToChannel } =
      await import("./client");
    const unregister = registerEventStreamTransport(
      (url) => new FakeEventStreamSocket(url),
    );
    subscribeToChannel<{ payload: { reply?: string } }>(
      "thread",
      "__event__",
      () => undefined,
      "en-US",
      logger,
    );
    // Let the initial WS fail and switch to event-stream fallback.
    for (let i = 0; i < 20 && FakeEventStreamSocket.instances.length === 0; i++) {
      await Promise.resolve();
      jest.advanceTimersByTime(2_000);
    }
    const stream = FakeEventStreamSocket.instances[0];
    expect(stream).toBeDefined();
    stream?.open();
    stream?.frame(
      JSON.stringify({
        type: "subscribed",
        channel: "thread",
        cursor: 1,
        complete: true,
      }),
    );
    jest.advanceTimersByTime(20_000);
    // Browser aborts the fetch stream with TypeError 9 ms before pagehide
    // (prod VU0sKgSl7Ak0Lh7s / L8Y-HbrfLLMjhvfl on r1226b).
    stream?.drop(1006, "event-stream-read-failed:TypeError", false);
    offsetMs += 9;
    fakeWindow.dispatchEvent(
      Object.assign(new Event("pagehide"), { persisted: false }),
    );
    unregister();
    expect(errors).toEqual([]);
    expect(infos).toContain(OperationalOutcome.WS_CLOSED_ON_UNLOAD);
  } finally {
    dateNowSpy.mockRestore();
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
