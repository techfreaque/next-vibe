import { afterEach, describe, expect, it, jest, spyOn } from "bun:test";

import { ownPromiseName } from "../../logger/browser-failure-evidence";
import {
  browserRequestAbortEvidence,
  ownRequestAbort,
  browserRequestFailureEvidence,
} from "../../logger/browser-transport-evidence";
import { encodeEventStreamOpen } from "../core/event-stream";
import {
  createEventStreamSocket,
  describeEventStreamMode,
  EventStreamSocket,
  LongPollEventStreamSocket,
  resetEventStreamModeForTests,
  TRANSPORT_RACE_CLOSE_REASON,
} from "./event-stream-socket";

const URL_BASE = "https://unbottled.ai/ws/events?requestId=mode-test-000001";

/** A path that holds the streaming response: fetch never answers. */
function holdFetch(): () => void {
  const original = globalThis.fetch;
  const held = (): Promise<Response> => new Promise<Response>(() => undefined);
  globalThis.fetch = Object.assign(held, { preconnect: original.preconnect });
  return () => {
    globalThis.fetch = original;
  };
}

const flush = (): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, 0);
  });

it("gives each follow-up poll a separate edge trace ID", async () => {
  const requests: URL[] = [];
  const streamId = "fixture-stream-id";
  const fetch = spyOn(globalThis, "fetch").mockImplementation(
    Object.assign(
      (input: RequestInfo | URL): Promise<Response> => {
        requests.push(new URL(String(input)));
        return Promise.resolve(
          Response.json({
            streamId,
            frames: requests.length === 1 ? [{ seq: 1, data: "frame" }] : [],
            close: requests.length === 3 ? { code: 1000, reason: "done" } : null,
          }),
        );
      },
      { preconnect: globalThis.fetch.preconnect },
    ),
  );
  try {
    const socket = new LongPollEventStreamSocket(URL_BASE);
    await new Promise((resolve) => socket.addEventListener("close", resolve));
    expect(requests.map((url) => url.searchParams.get("streamId"))).toEqual([
      null,
      streamId,
      streamId,
    ]);
    expect(requests.slice(1).map((url) => url.searchParams.get("ack"))).toEqual([
      "1",
      "1",
    ]);
    const traceIds = requests.map((url) => url.searchParams.get("requestId"));
    expect(traceIds[0]).toBe("mode-test-000001");
    const edgeTraceId = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
    expect(traceIds[1]).toMatch(edgeTraceId);
    expect(traceIds[2]).toMatch(edgeTraceId);
    expect(new Set(traceIds).size).toBe(3);
  } finally {
    fetch.mockRestore();
  }
});

describe("long poll admission failures", () => {
  it("ends admission at the request limit even if fetch never settles on abort", async () => {
    jest.useFakeTimers();
    const signals: AbortSignal[] = [];
    const fetch = spyOn(globalThis, "fetch").mockImplementation(
      Object.assign(
        (_input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
          if (init?.signal) {
            signals.push(init.signal);
          }
          return new Promise<Response>(() => undefined);
        },
        { preconnect: globalThis.fetch.preconnect },
      ),
    );
    try {
      const socket = new LongPollEventStreamSocket(URL_BASE);
      const closed = new Promise((resolve) =>
        socket.addEventListener("close", resolve),
      );
      await Promise.resolve();
      jest.advanceTimersByTime(25_000);
      expect(await closed).toMatchObject({
        reason: "long-poll-network:request-limit-before-headers",
        wasClean: false,
      });
      const signal = signals[0];
      expect(signal?.reason).toBeInstanceOf(Error);
      if (signal?.reason instanceof Error) {
        expect(browserRequestAbortEvidence(signal.reason)).toEqual([
          expect.objectContaining({ phase: "long-poll-limit" }),
        ]);
      }
      jest.runOnlyPendingTimers();
    } finally {
      fetch.mockRestore();
      jest.useRealTimers();
    }
  });

  const scenarios: Array<[string, () => Promise<Response>]> = [
    ["before-headers", () => Promise.reject(new TypeError("disconnected"))],
    [
      "response-body",
      () =>
        Promise.resolve(
          new Response(
            new ReadableStream({
              start(controller) {
                controller.error(new TypeError("disconnected"));
              },
            }),
          ),
        ),
    ],
    ["invalid-json", () => Promise.resolve(new Response("{"))],
    ["invalid-body", () => Promise.resolve(Response.json({ unrelated: true }))],
  ];

  it.each(scenarios)(
    "reports %s on the failed opening poll",
    async (phase, fetchResult) => {
      const original = globalThis.fetch;
      globalThis.fetch = Object.assign(fetchResult, {
        preconnect: original.preconnect,
      });
      try {
        const socket = new LongPollEventStreamSocket(URL_BASE);
        const closed = new Promise((resolve) =>
          socket.addEventListener("close", resolve),
        );
        expect(await closed).toMatchObject({
          reason: `long-poll-network:${phase}`,
          wasClean: false,
        });
      } finally {
        globalThis.fetch = original;
      }
    },
  );
});

describe("event stream mode", () => {
  afterEach(() => {
    resetEventStreamModeForTests();
  });

  it("polls after a stream whose open event the path held back (prod kFmo4rJKgq-5Ab6F)", async () => {
    const restore = holdFetch();
    const started = Date.now();
    const clock = spyOn(Date, "now").mockReturnValue(started);
    try {
      const first = createEventStreamSocket(URL_BASE);
      expect(first).toBeInstanceOf(EventStreamSocket);
      await flush();
      // The page's handshake deadline closes it 15 s later.
      clock.mockReturnValue(started + 15_000);
      first.close(4000, "handshake-timeout");
      expect(describeEventStreamMode()).toBe("long-poll");
      const next = createEventStreamSocket(URL_BASE);
      expect(next).toBeInstanceOf(LongPollEventStreamSocket);
      next.close();
    } finally {
      clock.mockRestore();
      restore();
    }
  });

  it("keeps streaming after deliberately closing an unused race candidate", async () => {
    const original = globalThis.fetch;
    const abortable: typeof fetch = Object.assign(
      (_input: RequestInfo | URL, init?: RequestInit): Promise<Response> =>
        new Promise((_, reject) => {
          init?.signal?.addEventListener("abort", () =>
            reject(new Error("fixture abort")),
          );
        }),
      { preconnect: original.preconnect },
    );
    globalThis.fetch = abortable;
    const started = Date.now();
    const clock = spyOn(Date, "now").mockReturnValue(started);
    try {
      const candidate = createEventStreamSocket(URL_BASE);
      const error = spyOn({ onError: () => undefined }, "onError");
      candidate.addEventListener("error", error);
      const closed = new Promise((resolve) =>
        candidate.addEventListener("close", resolve),
      );
      await flush();
      clock.mockReturnValue(started + 10_000);
      candidate.close(1000, TRANSPORT_RACE_CLOSE_REASON);
      expect(await closed).toMatchObject({
        code: 1000,
        reason: TRANSPORT_RACE_CLOSE_REASON,
        wasClean: true,
      });
      expect(error).not.toHaveBeenCalled();
      expect(describeEventStreamMode()).toBe("stream");
    } finally {
      clock.mockRestore();
      globalThis.fetch = original;
    }
  });

  it("keeps streaming when the page closed a stream that was just requested", async () => {
    const restore = holdFetch();
    try {
      const socket = createEventStreamSocket(URL_BASE);
      await flush();
      socket.close();
      expect(describeEventStreamMode()).toBe("stream");
      expect(createEventStreamSocket(URL_BASE)).toBeInstanceOf(
        EventStreamSocket,
      );
    } finally {
      restore();
    }
  });

  it("records abort evidence on the signal reason when closing a race candidate (prod MkrV_qfEfLYeskfN)", async () => {
    const original = globalThis.fetch;
    let capturedSignal: AbortSignal | undefined;
    const captureFetch: typeof fetch = Object.assign(
      (_input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
        capturedSignal = init?.signal ?? undefined;
        return new Promise<Response>(() => undefined);
      },
      { preconnect: original.preconnect },
    );
    globalThis.fetch = captureFetch;
    try {
      const candidate = createEventStreamSocket(URL_BASE);
      await flush();
      candidate.close(1000, TRANSPORT_RACE_CLOSE_REASON);
      expect(capturedSignal?.aborted).toBe(true);
      expect(capturedSignal?.reason).toBeInstanceOf(Error);
      if (capturedSignal?.reason instanceof Error) {
        expect(browserRequestAbortEvidence(capturedSignal.reason)).toEqual([
          {
            endpoint: "/ws/events/GET",
            requestId: "mode-test-000001",
            phase: TRANSPORT_RACE_CLOSE_REASON,
            responseStatus: null,
            responsePhase: "before-headers",
          },
        ]);
      }
    } finally {
      globalThis.fetch = original;
    }
  });

  it("knows the abort of a frame POST that a renewal or a close stops (prod jHyDMS_UfjU2GcXq)", async () => {
    const original = globalThis.fetch;
    const posts: AbortSignal[] = [];
    const requests: Promise<Response>[] = [];
    globalThis.fetch = Object.assign(
      (_input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
        const signal = init?.signal;
        if (init?.method !== "POST" || !signal) {
          return Promise.resolve(
            new Response(
              new ReadableStream<Uint8Array>({
                start(controller) {
                  controller.enqueue(
                    new TextEncoder().encode(
                      'event: open\ndata: {"streamId":"frame-post-test-stream"}\n\n',
                    ),
                  );
                },
              }),
              { headers: { "content-type": "text/event-stream" } },
            ),
          );
        }
        posts.push(signal);
        const request = new Promise<Response>((_resolve, reject) => {
          signal.addEventListener("abort", () => reject(signal.reason));
        });
        requests.push(request);
        return request;
      },
      { preconnect: original.preconnect },
    );
    const cancelOf = (
      signal: AbortSignal | undefined,
    ): ReturnType<typeof ownRequestAbort> =>
      signal?.reason instanceof Error ? ownRequestAbort(signal.reason) : null;
    try {
      const socket = createEventStreamSocket(URL_BASE);
      const opened = new Promise<void>((resolve) => {
        socket.addEventListener("open", resolve);
      });
      await opened;
      socket.send("{}");
      await flush();
      socket.renewPendingSend?.();
      await flush();
      expect(cancelOf(posts[0])).toMatchObject({
        endpoint: "/ws/events/POST",
        phase: "frame-post-renewed",
      });
      expect(posts).toHaveLength(2);
      expect(requests.map(ownPromiseName)).toEqual([
        "event-stream-frame-fetch",
        "event-stream-frame-fetch",
      ]);
      socket.close(1000, "pagehide");
      await flush();
      expect(cancelOf(posts[1])).toMatchObject({
        endpoint: "/ws/events/POST",
        phase: "frame-post-stream-ended",
      });
      expect(cancelOf(posts[1])?.requestId).not.toBe(
        cancelOf(posts[0])?.requestId,
      );
    } finally {
      globalThis.fetch = original;
    }
  });

  it("handles reader.closed rejection when closing an active stream (prod CWKeaCnfMOKlJ9_o)", async () => {
    const original = globalThis.fetch;
    let closedRejected = false;
    let capturedSignal: AbortSignal | undefined;
    const unhandled: Error[] = [];
    const onUnhandled = (reason: Error): void => {
      unhandled.push(reason);
    };
    process.on("unhandledRejection", onUnhandled);
    const streamFetch: typeof fetch = Object.assign(
      async (
        _input: RequestInfo | URL,
        init?: RequestInit,
      ): Promise<Response> => {
        capturedSignal = init?.signal ?? undefined;
        const body = new ReadableStream<Uint8Array>({
          start(controller) {
            init?.signal?.addEventListener("abort", () => {
              closedRejected = true;
              controller.error(init.signal?.reason ?? new Error("aborted"));
            });
          },
        });
        return new Response(body, {
          status: 200,
          headers: { "content-type": "text/event-stream" },
        });
      },
      { preconnect: original.preconnect },
    );
    globalThis.fetch = streamFetch;
    try {
      const socket = createEventStreamSocket(URL_BASE);
      await flush();
      socket.close(1000, "pagehide");
      await flush();
      expect(closedRejected).toBe(true);
      expect(unhandled).toEqual([]);
      if (capturedSignal?.reason instanceof Error) {
        expect(browserRequestAbortEvidence(capturedSignal.reason)).toEqual([
          {
            endpoint: "/ws/events/GET",
            requestId: "mode-test-000001",
            phase: "pagehide",
            responseStatus: 200,
            responsePhase: "before-open",
          },
        ]);
      } else {
        expect(capturedSignal?.reason).toBeInstanceOf(Error);
      }
    } finally {
      process.off("unhandledRejection", onUnhandled);
      globalThis.fetch = original;
    }
  });

  it("reports a WebKit DOMException name after the stream opens", async () => {
    class WebKitDOMException {
      readonly name = "AbortError";
    }

    const originalFetch = globalThis.fetch;
    const originalException = Object.getOwnPropertyDescriptor(
      globalThis,
      "DOMException",
    );
    const body =
      Promise.withResolvers<ReadableStreamDefaultController<Uint8Array>>();
    const error = new WebKitDOMException();
    Object.defineProperty(globalThis, "DOMException", {
      configurable: true,
      value: WebKitDOMException,
    });
    globalThis.fetch = Object.assign(
      async (): Promise<Response> =>
        new Response(
          new ReadableStream<Uint8Array>({
            start(controller) {
              controller.enqueue(
                new TextEncoder().encode(
                  encodeEventStreamOpen({ streamId: "fixture-stream-id" }),
                ),
              );
              body.resolve(controller);
            },
          }),
          { headers: { "content-type": "text/event-stream" } },
        ),
      { preconnect: originalFetch.preconnect },
    );
    try {
      const socket = createEventStreamSocket(URL_BASE);
      const opened = new Promise<void>((resolve) =>
        socket.addEventListener("open", () => resolve()),
      );
      const closed = new Promise<{ reason: string }>((resolve) =>
        socket.addEventListener("close", resolve),
      );
      await opened;
      expect(error).not.toBeInstanceOf(Error);
      (await body.promise).error(error);
      expect(await closed).toMatchObject({
        code: 1006,
        reason: "event-stream-read-failed:AbortError",
      });
    } finally {
      globalThis.fetch = originalFetch;
      if (originalException) {
        Object.defineProperty(globalThis, "DOMException", originalException);
      } else {
        Reflect.deleteProperty(globalThis, "DOMException");
      }
    }
  });

  it("repeats a frame POST lost on the network once and replaces one that hangs", async () => {
    const original = globalThis.fetch;
    const posts: { body: string; requestId: string | null }[] = [];
    const answers: ("lost" | "hang" | "ok")[] = [
      "lost",
      "ok",
      "hang",
      "ok",
      "lost",
      "lost",
    ];
    const fakeFetch: typeof fetch = Object.assign(
      (_input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
        if (init?.method !== "POST") {
          return Promise.resolve(
            new Response(
              new ReadableStream<Uint8Array>({
                start: (controller) => {
                  controller.enqueue(
                    new TextEncoder().encode(
                      encodeEventStreamOpen({ streamId: "stream-0000000001" }),
                    ),
                  );
                },
              }),
              { headers: { "Content-Type": "text/event-stream" } },
            ),
          );
        }
        posts.push({
          body: String(init.body),
          requestId: new URL(String(_input)).searchParams.get("requestId"),
        });
        const answer = answers[posts.length - 1];
        if (answer === "ok") {
          return Promise.resolve(new Response(null, { status: 204 }));
        }
        return new Promise((_, reject) => {
          const lose = (): void => reject(new TypeError("Failed to fetch"));
          if (answer === "lost") {
            lose();
          } else {
            init.signal?.addEventListener("abort", lose);
          }
        });
      },
      { preconnect: original.preconnect },
    );
    globalThis.fetch = fakeFetch;
    try {
      const socket = new EventStreamSocket(URL_BASE);
      const closed = new Promise((resolve) =>
        socket.addEventListener("close", resolve),
      );
      await new Promise<void>((resolve) => {
        socket.addEventListener("open", resolve);
      });
      socket.send("one");
      await flush();
      expect(posts.map((post) => post.body)).toEqual(['["one"]', '["one"]']);
      expect(posts[0]?.requestId).toBeString();
      expect(posts[1]?.requestId).toBeString();
      expect(posts[0]?.requestId).not.toBe(posts[1]?.requestId);
      expect(socket.sendEvidence().startupPostRequestIds).toEqual(
        posts.map((post) => post.requestId ?? ""),
      );

      socket.send("two");
      await flush();
      expect(posts).toHaveLength(3);
      expect(posts[2]?.requestId).toBeNull();
      expect(socket.sendEvidence()).toMatchObject({
        answeredPosts: 1,
        lastPostStatus: 204,
        repeatedPosts: 1,
      });
      expect(socket.sendEvidence().pendingPostMs).not.toBeNull();
      socket.renewPendingSend();
      await flush();
      expect(posts[3]?.body).toBe('["two"]');
      expect(posts[3]?.requestId).toBeString();
      expect(socket.sendEvidence()).toMatchObject({
        answeredPosts: 2,
        pendingPostMs: null,
        latestRetryPostRequestId: posts[3]?.requestId,
      });

      socket.send("three");
      expect(await closed).toMatchObject({
        code: 1006,
        reason: "event-stream-post-network",
      });
      expect(posts).toHaveLength(6);
      expect(posts[4]?.requestId).toBeNull();
      expect(posts[5]?.requestId).toBeString();
      expect(socket.sendEvidence().latestRetryPostRequestId).toBe(
        posts[5]?.requestId ?? undefined,
      );
    } finally {
      globalThis.fetch = original;
    }
  });

  it("sends a burst of reconnect subscriptions in the first POST", async () => {
    const original = globalThis.fetch;
    const posted = Promise.withResolvers<string>();
    const socket = new EventStreamSocket(URL_BASE);
    globalThis.fetch = Object.assign(
      (_input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
        if (init?.method === "POST") {
          posted.resolve(String(init.body));
          // The rest of the subscriptions must reach the hub even if the
          // browser sees no HTTP acknowledgement for this POST yet.
          return new Promise((resolve) => {
            init.signal?.addEventListener("abort", () =>
              resolve(new Response(null, { status: 204 })),
            );
          });
        }
        return Promise.resolve(
          new Response(
            new ReadableStream<Uint8Array>({
              start(controller) {
                controller.enqueue(
                  new TextEncoder().encode(
                    encodeEventStreamOpen({ streamId: "stream-0000000001" }),
                  ),
                );
              },
            }),
            { headers: { "content-type": "text/event-stream" } },
          ),
        );
      },
      { preconnect: original.preconnect },
    );
    try {
      await new Promise<void>((resolve) => {
        socket.addEventListener("open", resolve);
      });
      const subscriptions = ["one", "two", "three", "four", "five"];
      for (const subscription of subscriptions) {
        socket.send(subscription);
      }
      expect(await posted.promise).toBe(JSON.stringify(subscriptions));
      expect(socket.sendEvidence().queuedFrames).toBe(0);
    } finally {
      socket.close();
      globalThis.fetch = original;
    }
  });

  it("distinguishes a rejected fetch, rejected opening body, and opening EOF", async () => {
    const originalFetch = globalThis.fetch;
    const fetchError = new TypeError("Failed to fetch");
    try {
      const failures = [
        {
          reason: "event-stream-network:TypeError",
          fetchResponse: () => Promise.reject(fetchError),
        },
        {
          reason: "event-stream-no-open-read-failed:AbortError",
          fetchResponse: () =>
            Promise.resolve(
              new Response(
                new ReadableStream<Uint8Array>({
                  start(controller) {
                    controller.error(
                      new DOMException("body lost", "AbortError"),
                    );
                  },
                }),
                { headers: { "content-type": "text/event-stream" } },
              ),
            ),
        },
        {
          reason: "event-stream-no-open",
          fetchResponse: () =>
            Promise.resolve(
              new Response("", {
                headers: { "content-type": "text/event-stream" },
              }),
            ),
        },
      ];
      for (const { reason, fetchResponse } of failures) {
        globalThis.fetch = Object.assign(fetchResponse, {
          preconnect: originalFetch.preconnect,
        });
        const socket = new EventStreamSocket(URL_BASE);
        const closed = new Promise<{ reason: string }>((resolve) =>
          socket.addEventListener("close", resolve),
        );
        expect(await closed).toMatchObject({
          code: 1006,
          reason,
          wasClean: false,
        });
      }
      expect(browserRequestFailureEvidence(fetchError)).toEqual({
        endpoint: "/ws/events/GET",
        requestId: "mode-test-000001",
        phase: "fetch",
        responseStatus: null,
      });
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
