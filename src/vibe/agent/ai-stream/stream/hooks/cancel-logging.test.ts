import { afterEach, describe, expect, it, jest } from "bun:test";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { EndpointLogger, LoggerMetadata } from "next-vibe/logger/types";

import {
  CANCEL_STREAM_FINISHED_SAFETY_MS,
  executeCancelStream,
  isStreamTransportAlreadyReported,
  missedFinishVerdict,
  shouldAbortInFlightStreamPost,
  shouldLogCancelFailureAsError,
} from "./use-ai-stream";

function createTestLogger(): {
  logger: EndpointLogger;
  infos: Array<{ message: string; context?: LoggerMetadata }>;
  warnings: Array<{ message: string; context?: LoggerMetadata }>;
  errors: Array<{ message: string; context?: LoggerMetadata }>;
} {
  const infos: Array<{ message: string; context?: LoggerMetadata }> = [];
  const warnings: Array<{ message: string; context?: LoggerMetadata }> = [];
  const errors: Array<{ message: string; context?: LoggerMetadata }> = [];
  const logger: EndpointLogger = {
    isDebugEnabled: false,
    debug: () => undefined,
    info: (message, context) => {
      infos.push({ message, context });
    },
    warn: (message, context) => {
      warnings.push({ message, context });
    },
    vibe: () => undefined,
    error: (message, context) => {
      errors.push({ message, context });
    },
  };
  return { logger, infos, warnings, errors };
}

describe("shouldLogCancelFailureAsError", () => {
  it("suppresses duplicate hook-level error logs when callApi already logged a requestId", () => {
    expect(
      shouldLogCancelFailureAsError("35ec0047-b2c3-460a-a972-0afff6183293"),
    ).toBe(false);
  });

  it("keeps error logging when cancel failed before callApi issued a requestId", () => {
    expect(shouldLogCancelFailureAsError(null)).toBe(true);
  });
});

describe("isStreamTransportAlreadyReported", () => {
  it("returns true when callApi already logged the canonical error for the same requestId (network loss or 5xx)", () => {
    const id = "e66e1a64-9688-4e94-a317-8e0f6c2b98be";
    expect(isStreamTransportAlreadyReported(id, id)).toBe(true);
    expect(isStreamTransportAlreadyReported(undefined, id)).toBe(false);
    expect(isStreamTransportAlreadyReported(id, undefined)).toBe(false);
    expect(
      isStreamTransportAlreadyReported(
        id,
        "c823ef33-d49d-4c34-87c9-0c83d9cb832b",
      ),
    ).toBe(false);
  });
});

describe("shouldAbortInFlightStreamPost", () => {
  it("aborts in-flight multipart uploads on user cancel while preserving JSON POST resend semantics", () => {
    expect(shouldAbortInFlightStreamPost({ hasMultipartUpload: true })).toBe(
      true,
    );
    expect(shouldAbortInFlightStreamPost({ hasMultipartUpload: false })).toBe(
      false,
    );
  });
});

function createDeferred<T>(): {
  promise: Promise<T>;
  resolve: (value: T) => void;
} {
  let resolveFn: (value: T) => void = () => undefined;
  const promise = new Promise<T>((resolve) => {
    resolveFn = resolve;
  });
  return { promise, resolve: resolveFn };
}

describe("executeCancelStream safety timeout lifecycle", () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it("waits for a slow 20s HTTP 200 idle cancel without firing a 15s safety warning", async () => {
    jest.useFakeTimers();
    const { logger, infos, warnings, errors } = createTestLogger();
    const threadId = "cd5e9211-6ecd-40cc-9dc5-d88257364ff3";
    let aborting = false;
    let cleared = 0;
    const cancelRequest =
      createDeferred<ResponseType<{ cancelled: boolean }>>();

    const cancelPromise = executeCancelStream({
      threadId,
      logger,
      postAtCancel: null,
      sendCancel: ({ onRequestId }) => {
        onRequestId("3ad9a040-2982-4265-a819-87dcd91e4558");
        return cancelRequest.promise;
      },
      setAborting: (_id, value) => {
        aborting = value;
      },
      clearThread: () => {
        aborting = false;
        cleared++;
      },
      isAborting: () => aborting,
      isPending: () => false,
      isIncognito: () => false,
      stopAudio: () => undefined,
      getOnline: () => true,
      getVisibility: () => "visible",
    });

    // At 15s-20s while HTTP 200 is still being read (prod qSytvZ4ohW0zNIoh +
    // XzHm8gI4yBGhTdRQ), aborting stays active and zero warnings fire.
    jest.advanceTimersByTime(20_000);
    expect(aborting).toBe(true);
    expect(cleared).toBe(0);
    expect(warnings).toHaveLength(0);
    expect(errors).toHaveLength(0);

    cancelRequest.resolve(success({ cancelled: false }));
    await cancelPromise;

    expect(aborting).toBe(false);
    expect(cleared).toBe(1);
    expect(warnings).toHaveLength(0);
    expect(errors).toHaveLength(0);
    expect(infos).toContainEqual(
      expect.objectContaining({
        message: "Cancel endpoint called successfully",
        context: expect.objectContaining({
          threadId,
          requestId: "3ad9a040-2982-4265-a819-87dcd91e4558",
          cancelOutcome: "idle",
        }),
      }),
    );

    jest.advanceTimersByTime(30_000);
    expect(warnings).toHaveLength(0);
  });

  it("gives stream-finished a full 15s window AFTER a slow HTTP cancelled ack", async () => {
    jest.useFakeTimers();
    const { logger, warnings, errors } = createTestLogger();
    const threadId = "cd5e9211-6ecd-40cc-9dc5-d88257364ff3";
    let aborting = false;
    let cleared = 0;
    const cancelRequest =
      createDeferred<ResponseType<{ cancelled: boolean }>>();

    const cancelPromise = executeCancelStream({
      threadId,
      logger,
      postAtCancel: null,
      sendCancel: ({ onRequestId }) => {
        onRequestId("11111111-1111-4111-8111-111111111111");
        return cancelRequest.promise;
      },
      setAborting: (_id, value) => {
        aborting = value;
      },
      clearThread: () => {
        aborting = false;
        cleared++;
      },
      isAborting: () => aborting,
      isPending: () => false,
      isIncognito: () => false,
      stopAudio: () => undefined,
      getOnline: () => true,
      getVisibility: () => "visible",
    });

    // HTTP cancel takes 10s to acknowledge.
    jest.advanceTimersByTime(10_000);
    cancelRequest.resolve(success({ cancelled: true }));
    await cancelPromise;

    // At 19s total (9s post-ACK, after server's 8s orphan reap), still within
    // the full 15s post-ACK window — zero premature timeout.
    jest.advanceTimersByTime(9_000);
    expect(aborting).toBe(true);
    expect(warnings).toHaveLength(0);

    // At 14.999s post-ACK, still waiting; at 15.000s post-ACK, safety timeout
    // fires and clears aborting.
    jest.advanceTimersByTime(CANCEL_STREAM_FINISHED_SAFETY_MS - 9_001);
    expect(warnings).toHaveLength(0);
    jest.advanceTimersByTime(1);

    expect(aborting).toBe(false);
    expect(cleared).toBe(1);
    expect(errors).toHaveLength(0);
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toMatchObject({
      message: "Cancel safety timeout fired - force-clearing aborting state",
      context: {
        threadId,
        requestId: "11111111-1111-4111-8111-111111111111",
        cancelOutcome: "cancelled",
        cancelDeliveryStage: "awaiting-stream-finished",
        missingAck: "stream-finished-ws-event",
        cancelRequestAcknowledged: true,
      },
    });
  });

  it("skips arming the safety timeout if stream-finished already cleared aborting during HTTP", async () => {
    jest.useFakeTimers();
    const { logger, warnings } = createTestLogger();
    const threadId = "cd5e9211-6ecd-40cc-9dc5-d88257364ff3";
    let aborting = false;
    let cleared = 0;
    const cancelRequest =
      createDeferred<ResponseType<{ cancelled: boolean }>>();

    const cancelPromise = executeCancelStream({
      threadId,
      logger,
      postAtCancel: null,
      sendCancel: ({ onRequestId }) => {
        onRequestId("22222222-2222-4222-8222-222222222222");
        return cancelRequest.promise;
      },
      setAborting: (_id, value) => {
        aborting = value;
      },
      clearThread: () => {
        aborting = false;
        cleared++;
      },
      isAborting: () => aborting,
      isPending: () => false,
      isIncognito: () => false,
      stopAudio: () => undefined,
      getOnline: () => true,
      getVisibility: () => "visible",
    });

    // WS stream-finished arrived before HTTP 200 finished reading.
    aborting = false;
    cancelRequest.resolve(success({ cancelled: true }));
    await cancelPromise;

    jest.advanceTimersByTime(CANCEL_STREAM_FINISHED_SAFETY_MS + 5_000);
    expect(cleared).toBe(0);
    expect(warnings).toHaveLength(0);
  });

  it("arms the post-ACK safety timeout only after the authoritative resend when stream POST was in flight", async () => {
    jest.useFakeTimers();
    const { logger, warnings } = createTestLogger();
    const threadId = "cd5e9211-6ecd-40cc-9dc5-d88257364ff3";
    let aborting = false;
    let callCount = 0;
    const acceptedDeferred = createDeferred<boolean>();

    const cancelPromise = executeCancelStream({
      threadId,
      logger,
      postAtCancel: {
        accepted: acceptedDeferred.promise,
        attempt: { requestId: "stream-post-req" },
        startedAt: 0,
        hasMultipartUpload: false,
        abortController: new AbortController(),
        cancelledByUser: false,
      },
      sendCancel: ({ onRequestId }) => {
        callCount++;
        onRequestId(
          callCount === 1
            ? "33333333-3333-4333-8333-333333333333"
            : "44444444-4444-4444-8444-444444444444",
        );
        return Promise.resolve(success({ cancelled: callCount === 2 }));
      },
      setAborting: (_id, value) => {
        aborting = value;
      },
      clearThread: () => {
        aborting = false;
      },
      isAborting: () => aborting,
      isPending: () => false,
      isIncognito: () => false,
      stopAudio: () => undefined,
      getOnline: () => true,
      getVisibility: () => "visible",
    });

    // Wait 16s while the stream POST is still settling: no premature warning.
    await Promise.resolve();
    jest.advanceTimersByTime(16_000);
    expect(warnings).toHaveLength(0);
    expect(aborting).toBe(true);

    acceptedDeferred.resolve(true);
    await cancelPromise;

    jest.advanceTimersByTime(CANCEL_STREAM_FINISHED_SAFETY_MS - 1);
    expect(warnings).toHaveLength(0);
    jest.advanceTimersByTime(1);
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toMatchObject({
      message: "Cancel safety timeout fired - force-clearing aborting state",
      context: {
        requestId: "44444444-4444-4444-8444-444444444444",
        cancelDeliveryStage: "awaiting-stream-finished",
        missingAck: "stream-finished-ws-event",
      },
    });
  });
});

describe("executeCancelStream with a second Stop in the same thread", () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it("leaves the wait of the newer Stop alone when the first one's time is up (prod 0MRyEZtzAHWSElAZ)", async () => {
    jest.useFakeTimers();
    const { logger, warnings } = createTestLogger();
    const threadId = "7c488722-4da4-47b9-bd86-8a54ca81f9c5";
    let aborting = false;
    const stop = (requestId: string): Promise<void> =>
      executeCancelStream({
        threadId,
        logger,
        postAtCancel: null,
        sendCancel: async ({ onRequestId }) => {
          onRequestId(requestId);
          return success({ cancelled: true });
        },
        setAborting: (_id, value) => {
          aborting = value;
        },
        clearThread: () => {
          aborting = false;
        },
        isAborting: () => aborting,
        isPending: () => false,
        isIncognito: () => true,
        stopAudio: () => undefined,
        getOnline: () => true,
        getVisibility: () => "visible",
      });

    await stop("11111111-1111-4111-8111-111111111111");
    // stream-finished ends the first Stop. The person asks again and stops
    // that answer too, just before the first timer runs out.
    aborting = false;
    jest.advanceTimersByTime(CANCEL_STREAM_FINISHED_SAFETY_MS - 200);
    await stop("22222222-2222-4222-8222-222222222222");
    jest.advanceTimersByTime(200);
    expect(aborting).toBe(true);
    expect(warnings).toHaveLength(0);

    // The newer Stop still has its own full wait.
    jest.advanceTimersByTime(CANCEL_STREAM_FINISHED_SAFETY_MS - 201);
    expect(aborting).toBe(true);
    jest.advanceTimersByTime(1);
    expect(aborting).toBe(false);
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toMatchObject({
      context: { requestId: "22222222-2222-4222-8222-222222222222" },
    });
  });
});

describe("executeCancelStream safety timeout evidence", () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it("reports the channel delivery and the thread's server state with the warning", async () => {
    jest.useFakeTimers();
    const { logger, warnings } = createTestLogger();
    const threadId = "96e061ca-e4fd-40e7-a019-b6b305d86312";
    let aborting = false;
    const serverRead = createDeferred<string>();
    await executeCancelStream({
      threadId,
      logger,
      postAtCancel: null,
      sendCancel: async ({ onRequestId }) => {
        onRequestId("c8b59167-ffd6-40a5-83aa-887a9f38655a");
        return success({ cancelled: true });
      },
      setAborting: (_id, value) => {
        aborting = value;
      },
      clearThread: () => {
        aborting = false;
      },
      isAborting: () => aborting,
      isPending: () => true,
      isIncognito: () => false,
      stopAudio: () => undefined,
      getOnline: () => true,
      getVisibility: () => "visible",
      describeThreadDelivery: () => ({
        rootFolderId: "private",
        socketOpen: true,
        channelAcked: true,
      }),
      readServerStreamingState: () => serverRead.promise,
    });
    jest.advanceTimersByTime(CANCEL_STREAM_FINISHED_SAFETY_MS);
    // The stop button unlocks at once; the warning waits for the read.
    expect(aborting).toBe(false);
    serverRead.resolve("idle");
    await serverRead.promise;
    await Promise.resolve();
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toMatchObject({
      message: "Cancel safety timeout fired - force-clearing aborting state",
      context: {
        threadId,
        cancelOutcome: "cancelled",
        serverStreamingStateAtTimeout: "idle",
        channelDelivery: {
          rootFolderId: "private",
          socketOpen: true,
          channelAcked: true,
        },
      },
    });
  });
});

describe("executeCancelStream hidden tab", () => {
  afterEach(() => {
    jest.useRealTimers();
    Reflect.deleteProperty(globalThis, "document");
  });

  it("settles an acknowledged cancel on resume instead of warning when the tab is hidden", async () => {
    jest.useFakeTimers();
    const { logger, infos, warnings } = createTestLogger();
    const threadId = "cd5e9211-6ecd-40cc-9dc5-d88257364ff3";
    let aborting = false;
    let cleared = 0;
    const listeners: Array<() => void> = [];
    const doc = {
      visibilityState: "hidden",
      addEventListener: (_type: string, fn: () => void): void => {
        listeners.push(fn);
      },
      removeEventListener: (): void => {
        listeners.length = 0;
      },
    };
    Object.defineProperty(globalThis, "document", {
      value: doc,
      configurable: true,
    });

    await executeCancelStream({
      threadId,
      logger,
      postAtCancel: null,
      sendCancel: () => Promise.resolve(success({ cancelled: true })),
      setAborting: (_id, value) => {
        aborting = value;
      },
      clearThread: () => {
        aborting = false;
        cleared++;
      },
      isAborting: () => aborting,
      isPending: () => false,
      isIncognito: () => false,
      stopAudio: () => undefined,
      getOnline: () => true,
      getVisibility: () => doc.visibilityState,
    });

    jest.advanceTimersByTime(30_000);
    expect(warnings).toHaveLength(0);
    expect(aborting).toBe(true);
    expect(listeners).toHaveLength(1);

    doc.visibilityState = "visible";
    listeners[0]?.();
    expect(aborting).toBe(false);
    expect(cleared).toBe(1);
    expect(infos).toContainEqual(
      expect.objectContaining({
        message: "Cancel settled from the acknowledged cancel on resume",
      }),
    );
  });

  it("settles an acknowledged cancel without a warning once the user left the thread", async () => {
    jest.useFakeTimers();
    const { logger, infos, warnings, errors } = createTestLogger();
    const threadId = "53d30f51-4e8c-4812-8034-ce3e30968ba5";
    let aborting = false;
    let listening = true;

    await executeCancelStream({
      threadId,
      logger,
      postAtCancel: null,
      sendCancel: ({ onRequestId }) => {
        onRequestId("22222222-2222-4222-8222-222222222222");
        return Promise.resolve(success({ cancelled: true }));
      },
      setAborting: (_id, value) => {
        aborting = value;
      },
      clearThread: () => {
        aborting = false;
      },
      isAborting: () => aborting,
      isPending: () => false,
      isIncognito: () => false,
      stopAudio: () => undefined,
      getOnline: () => true,
      getVisibility: () => "visible",
      hasThreadListener: (id) => id === threadId && listening,
    });

    // Prod M8jsmzA1: Stop, then "new chat" before stream-finished arrived.
    listening = false;
    jest.advanceTimersByTime(CANCEL_STREAM_FINISHED_SAFETY_MS);

    expect(aborting).toBe(false);
    expect(warnings).toHaveLength(0);
    expect(errors).toHaveLength(0);
    expect(infos).toContainEqual(
      expect.objectContaining({
        message:
          "Cancel settled from the acknowledged cancel after leaving the thread",
        context: expect.objectContaining({
          threadId,
          requestId: "22222222-2222-4222-8222-222222222222",
          cancelOutcome: "cancelled",
        }),
      }),
    );
  });
});

describe("executeCancelStream pre-request resend", () => {
  it("asks callApi to resend a lost cancel (unsent or lost in flight), on the first send and on the resend", async () => {
    const { logger } = createTestLogger();
    const threadId = "6f1c2f0e-5b1a-4c8e-9d2a-3e4f5a6b7c8d";
    const sent: { idempotent: boolean }[] = [];
    await executeCancelStream({
      threadId,
      logger,
      postAtCancel: {
        accepted: Promise.resolve(true),
        attempt: {},
        startedAt: 0,
        hasMultipartUpload: false,
        abortController: new AbortController(),
        cancelledByUser: false,
      },
      sendCancel: ({ retryPreRequestTransport }) => {
        sent.push(retryPreRequestTransport);
        return Promise.resolve(success({ cancelled: false }));
      },
      setAborting: () => undefined,
      clearThread: () => undefined,
      isAborting: () => false,
      isPending: () => false,
      isIncognito: () => false,
      stopAudio: () => undefined,
      getOnline: () => true,
      getVisibility: () => "visible",
    });
    expect(sent).toEqual([{ idempotent: true }, { idempotent: true }]);
  });

  it("clears stale aborting state when a new turn starts on the same thread (b0ikmdLhT2bIYYSV)", async () => {
    const { useAIStreamStore } = await import("./store");
    const threadId = "8a8688fd-d23a-467f-ab0a-6fab64f9d0d5";
    useAIStreamStore.getState().reset();
    useAIStreamStore.getState().setAborting(threadId, true);
    expect(useAIStreamStore.getState().isAborting(threadId)).toBe(true);

    useAIStreamStore.getState().addIncognitoStream(threadId);
    expect(useAIStreamStore.getState().isAborting(threadId)).toBe(false);
    expect(useAIStreamStore.getState().incognitoStreams.has(threadId)).toBe(
      true,
    );

    useAIStreamStore.getState().setAborting(threadId, true);
    expect(useAIStreamStore.getState().isAborting(threadId)).toBe(true);
    useAIStreamStore.getState().setPending(threadId, true);
    expect(useAIStreamStore.getState().isAborting(threadId)).toBe(false);
    expect(useAIStreamStore.getState().isPending(threadId)).toBe(true);
    useAIStreamStore.getState().reset();
  });
});

describe("a stop whose stream-finished never came says which side lost it", () => {
  const answered = {
    outcome: "answered",
    complete: true,
    answerMs: 80,
  } as const;

  it("replayed: the hub had published it", () => {
    expect(
      missedFinishVerdict({
        ...answered,
        deliveredEvents: ["content-delta", "stream-finished"],
      }),
    ).toBe("replayed");
  });

  it("not-published: the hub holds every later event and none is the end", () => {
    expect(missedFinishVerdict({ ...answered, deliveredEvents: [] })).toBe(
      "not-published",
    );
  });

  it("unknown: evicted events, a silent socket or no open view", () => {
    expect(
      missedFinishVerdict({
        ...answered,
        complete: false,
        deliveredEvents: [],
      }),
    ).toBe("unknown");
    expect(
      missedFinishVerdict({
        outcome: "socket-lost",
        complete: null,
        answerMs: null,
        deliveredEvents: [],
      }),
    ).toBe("unknown");
    expect(missedFinishVerdict(null)).toBe("unknown");
  });
});

describe("what a Stop names", () => {
  async function press(
    page: { undelivered: boolean; visibleRunId?: string },
    takenBack = true,
  ): Promise<{ withdraw?: boolean; messageId?: string; runId?: string }[]> {
    const { logger } = createTestLogger();
    const sent: { withdraw?: boolean; messageId?: string; runId?: string }[] =
      [];
    await executeCancelStream({
      threadId: "cd5e9211-6ecd-40cc-9dc5-d88257364ff3",
      logger,
      postAtCancel: {
        accepted: Promise.resolve(false),
        attempt: {},
        startedAt: Date.now(),
        messageId: "my-message",
        hasMultipartUpload: false,
        abortController: new AbortController(),
        cancelledByUser: false,
      },
      sendCancel: ({ requestData: { withdraw, messageId, runId } }) => {
        sent.push({ withdraw, messageId, runId });
        return Promise.resolve(
          success({ cancelled: withdraw === true && takenBack }),
        );
      },
      setAborting: () => undefined,
      clearThread: () => undefined,
      isAborting: () => true,
      isPending: () => true,
      isIncognito: () => false,
      isUndelivered: () => page.undelivered,
      visibleRunId: () => page.visibleRunId,
      stopAudio: () => undefined,
    });
    return sent;
  }
  const messageId = "my-message";

  it("only takes its message back when that never arrived and no answer shows", async () => {
    expect(await press({ undelivered: true })).toEqual([
      { withdraw: true, messageId, runId: undefined },
    ]);
  });

  it("stops the message's answer when it had arrived after all", async () => {
    expect(await press({ undelivered: true }, false)).toEqual([
      { withdraw: true, messageId, runId: undefined },
      { withdraw: undefined, messageId, runId: undefined },
    ]);
  });

  it("names the answer on the page", async () => {
    expect(await press({ undelivered: true, visibleRunId: "seen" })).toEqual([
      { withdraw: undefined, messageId, runId: "seen" },
    ]);
  });
});
