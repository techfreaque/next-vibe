import { expect, it, jest, spyOn } from "bun:test";

import {
  recordBrowserHttpSettled,
  recordBrowserHttpStart,
} from "../../logger/browser-transport-evidence";
import { OperationalOutcome } from "../../logger/operational-outcomes";
import type { EndpointLogger } from "../../logger/types";
import type {
  RealtimeCloseEvent,
  RealtimeMessageEvent,
  RealtimeSocket,
} from "./event-stream-socket";
import { collectPageSocket } from "./page-socket.test-helpers";

type AnyEvent = RealtimeMessageEvent & RealtimeCloseEvent;

class FakeEventStreamSocket implements RealtimeSocket {
  static readonly instances: FakeEventStreamSocket[] = [];
  readyState = 0;
  private readonly listeners = new Map<
    string,
    Set<(event: AnyEvent) => void>
  >();

  constructor(readonly url: string) {
    collectPageSocket(FakeEventStreamSocket.instances, this);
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
      () => undefined,
      "en-US",
      logger,
    );
    // Let the initial WS fail and switch to event-stream fallback.
    for (
      let i = 0;
      i < 20 && FakeEventStreamSocket.instances.length === 0;
      i++
    ) {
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
    const unloads = (): number =>
      infos.filter((info) => info === OperationalOutcome.WS_CLOSED_ON_UNLOAD)
        .length;
    expect(errors).toEqual([]);
    expect(unloads()).toBe(1);

    const reopen = async (): Promise<FakeEventStreamSocket | undefined> => {
      const opened = FakeEventStreamSocket.instances.length;
      fakeWindow.dispatchEvent(
        Object.assign(new Event("pageshow"), { persisted: true }),
      );
      // A stream that never opened makes the client try a WebSocket first.
      for (
        let i = 0;
        i < 20 && FakeEventStreamSocket.instances.length === opened;
        i++
      ) {
        jest.advanceTimersByTime(1_000);
        await Promise.resolve();
      }
      expect(FakeEventStreamSocket.instances.length).toBe(opened + 1);
      return FakeEventStreamSocket.instances.at(-1);
    };

    // End that outage and leave with a healthy stream, so that the next cut
    // starts an episode of its own.
    const recovered = await reopen();
    recovered?.open();
    recovered?.frame(
      JSON.stringify({
        type: "subscribed",
        channel: "thread",
        cursor: 1,
        complete: true,
      }),
    );
    fakeWindow.dispatchEvent(
      Object.assign(new Event("pagehide"), { persisted: true }),
    );
    expect(unloads()).toBe(1);

    // The stream still opening is cut 2 ms before the page unloads.
    (await reopen())?.drop(1006, "event-stream-network:TypeError", false);
    offsetMs += 2;
    fakeWindow.dispatchEvent(
      Object.assign(new Event("pagehide"), { persisted: false }),
    );
    expect(errors).toEqual([]);
    expect(unloads()).toBe(2);

    // The same for the long-poll form of the stream, after a healthy one.
    const healthy = await reopen();
    healthy?.open();
    healthy?.frame(
      JSON.stringify({
        type: "subscribed",
        channel: "thread",
        cursor: 1,
        complete: true,
      }),
    );
    fakeWindow.dispatchEvent(
      Object.assign(new Event("pagehide"), { persisted: true }),
    );
    (await reopen())?.drop(1006, "long-poll-network:before-headers", false);
    offsetMs += 9;
    fakeWindow.dispatchEvent(
      Object.assign(new Event("pagehide"), { persisted: false }),
    );
    expect(errors).toEqual([]);
    expect(unloads()).toBe(3);

    // Firefox cuts the stream when the navigation starts: our first
    // reconnect is already pending when pagehide follows.
    const reopened = await reopen();
    reopened?.open();
    reopened?.frame(
      JSON.stringify({
        type: "subscribed",
        channel: "thread",
        cursor: 1,
        complete: true,
      }),
    );
    jest.advanceTimersByTime(20_000);
    const beforeRetry = FakeEventStreamSocket.instances.length;
    reopened?.drop(1006, "event-stream-read-failed:TypeError", false);
    jest.advanceTimersByTime(600);
    expect(FakeEventStreamSocket.instances.length).toBe(beforeRetry + 1);
    fakeWindow.dispatchEvent(
      Object.assign(new Event("pagehide"), { persisted: false }),
    );
    expect(errors).toEqual([]);
    expect(unloads()).toBe(4);

    // WebKit refuses every request of the page from the start of the
    // navigation until the next document answers, however long that takes
    // (prod L8Y-HbrfLLMjhvfl 12-28). A retry that needed the network and a
    // page that stayed on for a while are an outage.
    let leftWith = 4;
    for (const [retryMs, leftAfterMs, unload] of [
      [1, 590, true],
      [1, 1_411, true],
      [40, 1_411, false],
      [1, 11_000, false],
    ] as const) {
      const cut = await reopen();
      cut?.open();
      cut?.frame(
        JSON.stringify({
          type: "subscribed",
          channel: "thread",
          cursor: 1,
          complete: true,
        }),
      );
      jest.advanceTimersByTime(20_000);
      const beforeRefusal = FakeEventStreamSocket.instances.length;
      cut?.drop(1006, "event-stream-read-failed:TypeError", false);
      for (
        let i = 0;
        i < 1_000 && FakeEventStreamSocket.instances.length === beforeRefusal;
        i++
      ) {
        // One at a time: the retry's own duration is what counts here.
        jest.advanceTimersByTime(1);
      }
      expect(FakeEventStreamSocket.instances.length).toBe(beforeRefusal + 1);
      offsetMs += retryMs;
      FakeEventStreamSocket.instances
        .at(-1)
        ?.drop(1006, "event-stream-network:TypeError", false);
      offsetMs += leftAfterMs;
      fakeWindow.dispatchEvent(
        Object.assign(new Event("pagehide"), { persisted: false }),
      );
      leftWith += unload ? 1 : 0;
      expect(unloads()).toBe(leftWith);
      expect(errors.splice(0)).toHaveLength(unload ? 0 : 1);
    }

    // Chromium can end the body cleanly instead. A read of the page lost with
    // it shows the navigation; the same end while HTTP works stays an error.
    for (const readLost of [true, false]) {
      const ended = await reopen();
      ended?.open();
      ended?.frame(
        JSON.stringify({
          type: "subscribed",
          channel: "thread",
          cursor: 1,
          complete: true,
        }),
      );
      const requestId = `read-${String(readLost)}`;
      recordBrowserHttpStart(requestId, Date.now());
      offsetMs += 268;
      ended?.drop(1006, "event-stream-ended", false);
      offsetMs += 2;
      recordBrowserHttpSettled(requestId, Date.now(), !readLost);
      fakeWindow.dispatchEvent(
        Object.assign(new Event("pagehide"), { persisted: false }),
      );
      expect(unloads()).toBe(leftWith + 1);
      expect(errors.splice(0)).toHaveLength(readLost ? 0 : 1);
    }

    const openStream = async (): Promise<FakeEventStreamSocket | undefined> => {
      const stream = await reopen();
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
      return stream;
    };
    const leave = (afterMs: number): void => {
      offsetMs += afterMs;
      fakeWindow.dispatchEvent(
        Object.assign(new Event("pagehide"), { persisted: false }),
      );
    };

    // The POST with our frames, or the body of a poll, is cut by the unload
    // as well (prod kXONhPNt51L5C9e4: 3 ms before pagehide).
    for (const reason of [
      "long-poll-post-network",
      "event-stream-post-network",
      "long-poll-network:response-body",
    ]) {
      const before = unloads();
      (await openStream())?.drop(1006, reason, false);
      leave(3);
      expect(errors).toEqual([]);
      expect(unloads()).toBe(before + 1);
    }

    // The account was deleted: our server closed the socket, the page went on
    // (prod wRemtjZ4yil4NG22). A reconnect that failed as well is an outage.
    for (const reconnectFailed of [false, true]) {
      const loginEnds = infos.filter(
        (info) => info === OperationalOutcome.WS_LOGIN_ENDED,
      ).length;
      (await openStream())?.drop(1008, "Account access revoked", true);
      const opened = FakeEventStreamSocket.instances.length;
      jest.advanceTimersByTime(600);
      expect(FakeEventStreamSocket.instances.length).toBe(opened + 1);
      if (reconnectFailed) {
        FakeEventStreamSocket.instances
          .at(-1)
          ?.drop(1006, "event-stream-http-502", false);
      }
      leave(20);
      expect(errors.splice(0)).toHaveLength(reconnectFailed ? 1 : 0);
      expect(
        infos.filter((info) => info === OperationalOutcome.WS_LOGIN_ENDED)
          .length,
      ).toBe(loginEnds + (reconnectFailed ? 0 : 1));
    }
    unregister();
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
