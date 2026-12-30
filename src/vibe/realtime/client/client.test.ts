import { expect, it, jest, spyOn } from "bun:test";

import { CSRF_TOKEN_COOKIE_NAME } from "@/env/constants";

import {
  nearbyBrowserTransportFailure,
  recordBrowserTransportFailure,
} from "../../logger/browser-transport-evidence";
import type { EndpointLogger, LoggerMetadata } from "../../logger/types";
import { collectPageSocket } from "./page-socket.test-helpers";

class TestSocket extends EventTarget {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSED = 3;
  static readonly sockets: TestSocket[] = [];

  readyState = TestSocket.CONNECTING;
  closeRequest: { code: number; reason: string } | null = null;
  readonly sent: string[] = [];

  constructor(readonly url: string) {
    super();
    collectPageSocket(TestSocket.sockets, this);
  }

  send(frame: string): void {
    this.sent.push(frame);
  }

  close(code: number, reason: string): void {
    this.closeRequest = { code, reason };
  }

  open(): void {
    this.readyState = TestSocket.OPEN;
    this.dispatchEvent(new Event("open"));
  }

  drop(code: number, reason: string, wasClean = false): void {
    this.readyState = TestSocket.CLOSED;
    this.dispatchEvent(
      Object.assign(new Event("close"), {
        code,
        reason,
        wasClean,
      }),
    );
  }
}

it("reports quick reconnects and holds hidden drops until the tab is back", async () => {
  const originalSocket = globalThis.WebSocket;
  const fakeWindow = Object.assign(new EventTarget(), {
    location: { protocol: "https:", host: "example.com" },
  });
  const fakeDocument = Object.assign(new EventTarget(), {
    visibilityState: "visible",
    cookie: "",
  });
  const onlineDescriptor = Object.getOwnPropertyDescriptor(navigator, "onLine");
  const errors: LoggerMetadata[] = [];
  const info: LoggerMetadata[] = [];
  const warnings: LoggerMetadata[] = [];
  const replayUnsubscribers: Array<() => void> = [];
  const logger: EndpointLogger = {
    isDebugEnabled: false,
    debug: () => undefined,
    info: (message, context) => {
      info.push({ message, context });
    },
    warn: (message, context) => {
      warnings.push({ message, context });
    },
    vibe: () => undefined,
    error: (message, context) => {
      errors.push({ message, context });
    },
  };
  jest.useFakeTimers();
  // The longest retry waits: the random spread only shortens them.
  const longestWaits = spyOn(Math, "random").mockReturnValue(1);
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
    const { preWarmChannel, subscribeToChannel } = await import("./client");
    preWarmChannel("test", "en-US", logger);
    TestSocket.sockets[0]?.open();
    TestSocket.sockets[0]?.dispatchEvent(
      new MessageEvent("message", {
        data: JSON.stringify({
          type: "subscribed",
          channel: "test",
          cursor: 0,
          complete: true,
        }),
      }),
    );
    const invalidFrame = '{"type":"batch","events":{"data":"private payload"}}';
    TestSocket.sockets[0]?.dispatchEvent(
      new MessageEvent("message", { data: invalidFrame }),
    );
    expect(errors).toEqual([
      {
        message: "[WS Client] Failed to parse message",
        context: {
          requestId: new URL(TestSocket.sockets[0]?.url ?? "").searchParams.get(
            "requestId",
          ),
          lastValidFrame: "subscribed",
          reason: "invalid-shape",
          textLength: invalidFrame.length,
          frameType: "batch",
          hasChannel: false,
          hasEvent: false,
        },
      },
    ]);
    errors.length = 0;
    jest.advanceTimersByTime(250);
    TestSocket.sockets[0]?.drop(1012, "server drain");
    expect(errors).toEqual([]);

    jest.advanceTimersByTime(500);
    TestSocket.sockets[1]?.open();
    const firstSocketUrl = new URL(TestSocket.sockets[0]?.url ?? "");
    const retrySocketUrl = new URL(TestSocket.sockets[1]?.url ?? "");
    expect(firstSocketUrl.searchParams.has("retry")).toBe(false);
    expect(firstSocketUrl.searchParams.has("firstDropRequestId")).toBe(false);
    expect(retrySocketUrl.searchParams.get("retry")).toBe("1");
    expect(retrySocketUrl.searchParams.get("firstDropRequestId")).toBe(
      firstSocketUrl.searchParams.get("requestId"),
    );
    expect(errors).toHaveLength(0);
    expect(warnings).toHaveLength(0);
    expect(retrySocketUrl.searchParams.get("restart")).toBe("1");
    expect(info).toMatchObject([
      {
        message: "[WS Client] Transport reopened after an outage",
        context: {
          requestId: firstSocketUrl.searchParams.get("requestId"),
          closedAtMs: expect.any(Number),
          reconnectRequestId: new URL(
            TestSocket.sockets[1]?.url ?? "",
          ).searchParams.get("requestId"),
          code: 1012,
          reason: "server drain",
          plannedRestart: true,
          dropCause: "server-restart",
          attempts: 1,
          failedHandshakesDuringDrop: 0,
          lastValidFrame: "subscribed",
          maxReconnectTimerOverrunMs: 0,
          offlineMs: 500,
          recoveryStage: "transport-open",
        },
      },
    ]);

    TestSocket.sockets[1]?.dispatchEvent(
      new MessageEvent("message", {
        data: JSON.stringify({
          type: "subscribed",
          channel: "test",
          cursor: 0,
          complete: true,
        }),
      }),
    );
    expect(info.at(-1)).toMatchObject({
      message: "[WS Client] Subscriptions recovered after reconnect",
      context: { recoveryStage: "subscriptions-replayed" },
    });

    fakeDocument.visibilityState = "hidden";
    fakeDocument.dispatchEvent(new Event("visibilitychange"));
    Object.defineProperty(navigator, "onLine", {
      configurable: true,
      value: false,
    });
    fakeWindow.dispatchEvent(new Event("offline"));
    TestSocket.sockets[1]?.dispatchEvent(new Event("error"));
    TestSocket.sockets[1]?.drop(1006, "offline");
    jest.advanceTimersByTime(1000);
    expect(nearbyBrowserTransportFailure("websocket", Date.now())).toEqual({
      transport: "websocket",
      requestId: retrySocketUrl.searchParams.get("requestId") ?? "",
      offsetMs: -1000,
    });
    recordBrowserTransportFailure("http", "request-failed-offline", Date.now());
    TestSocket.sockets[2]?.dispatchEvent(new Event("error"));
    TestSocket.sockets[2]?.drop(1006, "retry failed");
    jest.advanceTimersByTime(19_000);
    // Hidden tab, failed upgrade: no background retry loop and no deadline
    // report while nobody can see the page.
    expect(TestSocket.sockets).toHaveLength(3);
    expect(errors).toEqual([]);
    Object.defineProperty(navigator, "onLine", { value: true });
    fakeWindow.dispatchEvent(new Event("online"));
    expect(TestSocket.sockets).toHaveLength(3);
    fakeDocument.visibilityState = "visible";
    fakeDocument.dispatchEvent(new Event("visibilitychange"));
    // Held hidden drops wait the network-wake settle beat before retrying.
    expect(TestSocket.sockets).toHaveLength(3);
    jest.advanceTimersByTime(200);
    expect(TestSocket.sockets).toHaveLength(4);
    jest.advanceTimersByTime(100);
    TestSocket.sockets[3]?.open();
    expect(errors).toHaveLength(0);
    expect(info.at(-1)).toMatchObject({
      message: "[WS Client] Transport reopened after an outage",
      context: {
        code: 1006,
        reason: "offline",
        attempts: 2,
        failedHandshakesDuringDrop: 1,
        firstFailedRetry: {
          requestId: new URL(TestSocket.sockets[2]?.url ?? "").searchParams.get(
            "requestId",
          ),
          startedAtMs: expect.any(Number),
          durationMs: 0,
          closeCode: 1006,
          timedOut: false,
          visibleAtStart: false,
          onlineAtClose: false,
        },
        lastFailedHandshakeRequestId: new URL(
          TestSocket.sockets[2]?.url ?? "",
        ).searchParams.get("requestId"),
        lastFailedHandshakeMs: 0,
        lastFailedHandshakeCode: 1006,
        lastFailedHandshakeContext: { socketErrorPhase: "handshake" },
        socketErrorPhase: "connected",
        reconnectRequestId: new URL(
          TestSocket.sockets[3]?.url ?? "",
        ).searchParams.get("requestId"),
        dropCause: "browser-offline",
        browserTransportDetail: {
          transport: "http",
          requestId: "request-failed-offline",
          offsetMs: 1000,
        },
        noticeableDownMs: 300,
        reconnectHeldForVisibility: true,
        activeChannelCount: 1,
        offlineMs: 20_300,
        hiddenAtClose: true,
        online: false,
        recoveryStage: "transport-open",
        visibleAtReport: true,
        onlineAtReport: true,
      },
    });

    const droppedSocket = TestSocket.sockets[3];
    let replayedEvents = 0;
    replayUnsubscribers.push(
      subscribeToChannel(
        "test",
        "replay",
        () => {
          JSON.parse("{");
        },
        () => undefined,
        "en-US",
        logger,
      ),
      subscribeToChannel(
        "test",
        "replay",
        () => {
          replayedEvents++;
        },
        () => undefined,
        "en-US",
        logger,
        undefined,
        false,
        undefined,
        // Its data cannot be read again: a reconnect asks for the replay.
        () => false,
      ),
    );
    const infoBeforeReplay = info.length;
    droppedSocket?.dispatchEvent(
      new MessageEvent("message", {
        data: JSON.stringify({
          channel: "test",
          event: "replay",
          seq: 1,
          data: {},
        }),
      }),
    );
    droppedSocket?.dispatchEvent(
      new MessageEvent("message", {
        data: JSON.stringify({
          type: "subscribed",
          channel: "test",
          cursor: 1,
          complete: true,
        }),
      }),
    );
    expect(replayedEvents).toBe(1);
    expect(errors).toMatchObject([
      { message: "[WS Client] Event handler threw" },
    ]);
    expect(info).toHaveLength(infoBeforeReplay);
    errors.length = 0;

    const originalDropId = new URL(droppedSocket?.url ?? "").searchParams.get(
      "requestId",
    );
    droppedSocket?.drop(1006, "connection interrupted");
    expect(nearbyBrowserTransportFailure("http", Date.now())).toBeUndefined();
    const failedRetryIds: (string | null)[] = [];
    for (const delay of [1000, 2000, 4000, 8000, 16000, 30000]) {
      jest.advanceTimersByTime(delay);
      const attempt = TestSocket.sockets.at(-1);
      const attemptUrl = new URL(attempt?.url ?? "");
      expect(attemptUrl.searchParams.get("firstDropRequestId")).toBe(
        originalDropId,
      );
      expect(attemptUrl.searchParams.get("requestId")).not.toBe(originalDropId);
      failedRetryIds.push(attemptUrl.searchParams.get("requestId"));
      attempt?.drop(1006, "retry failed");
    }
    expect(errors).toHaveLength(2);
    expect(errors[0]).toMatchObject({
      message: "[WS Client] Connection did not recover by the outage deadline",
      context: {
        requestId: originalDropId,
        firstFailedRetry: { requestId: failedRetryIds[0] },
        dropReportTrigger: "deadline",
        visibleAtReport: true,
        onlineAtReport: true,
        deadlineClock: "wall",
        deadlineObservedBy: "deadline-check",
      },
    });
    // Page clock at report time: the server receive time minus it aligns the
    // page's timestamps with the edge access logs.
    expect(errors[0]).toMatchObject({
      context: { reportedAtMs: expect.any(Number) },
    });
    expect(errors[1]).toMatchObject({
      message: "[WS Client] Fast reconnect attempts exhausted",
      context: {
        firstDropRequestId: originalDropId,
        requestId: new URL(
          TestSocket.sockets.at(-1)?.url ?? "",
        ).searchParams.get("requestId"),
        attempts: 6,
        failedHandshakesDuringDrop: 6,
        firstFailedRetry: { requestId: failedRetryIds[0] },
        lastFailedHandshakeRequestId: failedRetryIds[5],
        noticeableDownMs: 61_000,
        nextRetryMs: 60_000,
      },
    });
    const exhaustedSocketCount = TestSocket.sockets.length;
    jest.advanceTimersByTime(59_999);
    expect(TestSocket.sockets).toHaveLength(exhaustedSocketCount);
    jest.advanceTimersByTime(1);
    expect(TestSocket.sockets).toHaveLength(exhaustedSocketCount + 1);
    TestSocket.sockets.at(-1)?.drop(1006, "retry failed");
    expect(errors).toHaveLength(2);

    Object.defineProperty(navigator, "onLine", { value: false });
    fakeWindow.dispatchEvent(new Event("offline"));
    jest.advanceTimersByTime(60_000);
    expect(TestSocket.sockets).toHaveLength(exhaustedSocketCount + 1);
    Object.defineProperty(navigator, "onLine", { value: true });
    fakeWindow.dispatchEvent(new Event("online"));
    expect(TestSocket.sockets).toHaveLength(exhaustedSocketCount + 2);
    const recoveredSocket = TestSocket.sockets.at(-1);
    recoveredSocket?.open();
    expect(info.at(-1)).toMatchObject({
      message: "[WS Client] Transport reopened after an outage",
      context: {
        requestId: originalDropId,
        firstFailedRetry: { requestId: failedRetryIds[0] },
        noticeableDownMs: 121_000,
        offlineMs: 181_000,
        reconnectRequestId: new URL(
          recoveredSocket?.url ?? "",
        ).searchParams.get("requestId"),
        reconnectHandshakeMs: 0,
        reconnectOpenedVisible: true,
        reconnectReplayableChannels: 1,
      },
    });

    const socketBeforePagehide = TestSocket.sockets.at(-1);
    const socketCountBeforePagehide = TestSocket.sockets.length;
    socketBeforePagehide?.dispatchEvent(
      Object.assign(new Event("message"), {
        data: JSON.stringify({
          type: "subscribed",
          channel: "test",
          cursor: 42,
          complete: true,
        }),
      }),
    );
    fakeWindow.dispatchEvent(new Event("pagehide"));
    expect(socketBeforePagehide?.closeRequest).toEqual({
      code: 1000,
      reason: "pagehide",
    });
    subscribeToChannel(
      "during-pagehide",
      "__event__",
      () => undefined,
      () => undefined,
      "en-US",
      logger,
    )();
    expect(TestSocket.sockets).toHaveLength(socketCountBeforePagehide);
    fakeDocument.visibilityState = "hidden";
    fakeWindow.dispatchEvent(new Event("pageshow"));
    expect(TestSocket.sockets).toHaveLength(socketCountBeforePagehide);
    fakeDocument.visibilityState = "visible";
    fakeDocument.dispatchEvent(new Event("visibilitychange"));
    expect(TestSocket.sockets).toHaveLength(socketCountBeforePagehide + 1);
    const restoredSocket = TestSocket.sockets.at(-1);
    restoredSocket?.open();
    socketBeforePagehide?.drop(1000, "pagehide");
    expect(restoredSocket?.sent).toContain(
      JSON.stringify({
        type: "subscribe",
        channel: "test",
        locale: "en-US",
        replay: true,
        readCheckId: 0,
        since: 42,
        browserSubscribeSource: "prewarm",
      }),
    );
    expect(errors).toHaveLength(2);

    fakeDocument.visibilityState = "hidden";
    fakeDocument.dispatchEvent(new Event("visibilitychange"));
    restoredSocket?.drop(1006, "");
    const beforeResume = TestSocket.sockets.length;
    fakeDocument.visibilityState = "visible";
    fakeDocument.dispatchEvent(new Event("visibilitychange"));
    expect(TestSocket.sockets).toHaveLength(beforeResume + 1);
    TestSocket.sockets.at(-1)?.open();
    jest.advanceTimersByTime(1000);
    expect(TestSocket.sockets).toHaveLength(beforeResume + 1);

    TestSocket.sockets.at(-1)?.drop(1012, "server-draining");
    jest.advanceTimersByTime(500);
    const stalled = TestSocket.sockets.at(-1);
    jest.advanceTimersByTime(5_000);
    expect(stalled?.closeRequest).toEqual({
      code: 4003,
      reason: "reconnect-handshake-timeout",
    });
    stalled?.drop(1006, "");
    jest.advanceTimersByTime(2_000);
    expect(TestSocket.sockets.at(-1)).not.toBe(stalled);
    TestSocket.sockets.at(-1)?.drop(1006, "");
    jest.advanceTimersByTime(4_000);
    TestSocket.sockets.at(-1)?.open();
    expect(info.at(-1)).toMatchObject({
      message: "[WS Client] Transport reopened after an outage",
      context: {
        plannedRestart: true,
        failedHandshakesDuringDrop: 2,
        closeObservation: { source: "native-event" },
        retryHandshakes: [
          {
            requestId: new URL(stalled?.url ?? "").searchParams.get(
              "requestId",
            ),
            closeCode: 4003,
            closeSource: "handshake-deadline",
          },
          { closeCode: 1006, closeSource: "native-event" },
        ],
        lastFailedHandshakeContext: { timedOut: false },
        slowestFailedHandshake: {
          durationMs: expect.any(Number),
          closeCode: 4003,
          timedOut: true,
        },
        recoveryStage: "transport-open",
      },
    });

    // This foreground close happens independently of the earlier network change.
    jest.advanceTimersByTime(16_000);
    const goingAway = TestSocket.sockets.at(-1);
    const errorsBeforeEdgeClose = errors.length;
    goingAway?.drop(1001, "", true);
    jest.advanceTimersByTime(500);
    expect(TestSocket.sockets.at(-1)).not.toBe(goingAway);
    TestSocket.sockets.at(-1)?.open();
    // The edge proxy's 1001 stream close recovered on the first retry.
    expect(errors).toHaveLength(errorsBeforeEdgeClose);
    expect(info.at(-1)).toMatchObject({
      message: "[WS Client] Transport reopened after an outage",
      context: {
        dropCause: "going-away",
        plannedRestart: false,
        attempts: 1,
        failedHandshakesDuringDrop: 0,
        recoveryStage: "transport-open",
      },
    });

    // A server or proxy can send Going Away immediately before pagehide.
    // The original close remains visible when neither a retry nor recovery
    // has been observed.
    const errorsBeforeTeardown = errors.length;
    TestSocket.sockets.at(-1)?.drop(1001, "going away");
    fakeWindow.dispatchEvent(new Event("pagehide"));
    expect(errors).toHaveLength(errorsBeforeTeardown + 1);
    expect(errors.at(-1)).toMatchObject({
      message: "[WS Client] Connection was still down when the page left",
      context: {
        code: 1001,
        dropReportTrigger: "pagehide",
        closeObservation: { source: "native-event" },
      },
    });
    // The first upgrade on a restored page can stall before any drop exists.
    fakeWindow.dispatchEvent(new Event("pageshow"));
    TestSocket.sockets.at(-1)?.open();
    fakeWindow.dispatchEvent(new Event("pagehide"));
    fakeWindow.dispatchEvent(new Event("pageshow"));
    const firstUpgrade = TestSocket.sockets.at(-1);
    expect(new URL(firstUpgrade?.url ?? "").searchParams.has("retry")).toBe(
      false,
    );
    jest.advanceTimersByTime(15_000);
    expect(firstUpgrade?.closeRequest?.code).toBe(4003);
    firstUpgrade?.drop(1006, "");
    jest.advanceTimersByTime(1_000);
    TestSocket.sockets.at(-1)?.open();
    expect(info.at(-1)).toMatchObject({
      message: "[WS Client] Transport reopened after an outage",
      context: {
        handshakeTimedOut: true,
        connectedForMs: null,
        recoveryStage: "transport-open",
      },
    });

    // An active socket can try once in the background. If that upgrade
    // fails there, the first foreground retry still gets the wake deadline.
    fakeDocument.visibilityState = "hidden";
    fakeDocument.dispatchEvent(new Event("visibilitychange"));
    TestSocket.sockets.at(-1)?.drop(1006, "");
    jest.advanceTimersByTime(1_000);
    TestSocket.sockets.at(-1)?.drop(1006, "");
    const countBeforeWake = TestSocket.sockets.length;
    jest.advanceTimersByTime(30_000);
    expect(TestSocket.sockets).toHaveLength(countBeforeWake);

    fakeDocument.visibilityState = "visible";
    fakeDocument.dispatchEvent(new Event("visibilitychange"));
    jest.advanceTimersByTime(200);
    const stalledWake = TestSocket.sockets.at(-1);
    expect(TestSocket.sockets).toHaveLength(countBeforeWake + 1);
    jest.advanceTimersByTime(3_999);
    expect(stalledWake?.closeRequest).toBeNull();
    jest.advanceTimersByTime(1);
    expect(stalledWake?.closeRequest?.code).toBe(4003);

    stalledWake?.drop(1006, "");
    jest.advanceTimersByTime(2_000);
    const resumed = TestSocket.sockets.at(-1);
    expect(resumed).not.toBe(stalledWake);
    jest.advanceTimersByTime(4_000);
    expect(resumed?.closeRequest).toBeNull();
    resumed?.open();
    expect(resumed?.sent).toContain(
      JSON.stringify({
        type: "subscribe",
        channel: "test",
        locale: "en-US",
        replay: true,
        readCheckId: 0,
        since: 42,
        browserSubscribeSource: "prewarm",
      }),
    );
    expect(info.at(-1)).toMatchObject({
      message: "[WS Client] Transport reopened after an outage",
      context: {
        reconnectHeldForVisibility: true,
        failedHandshakesDuringDrop: 2,
        lastFailedHandshakeContext: { timedOut: true },
        recoveryStage: "transport-open",
      },
    });

    resumed?.drop(1006, "");
    const droppedAt = Date.now();
    // Retries time out while the page stays awake and visible.
    while (Date.now() - droppedAt < 19_000) {
      jest.advanceTimersByTime(250);
      const retry = TestSocket.sockets.at(-1);
      if (retry !== resumed && retry?.closeRequest) {
        retry.drop(1006, "");
      }
    }
    const lateRetry = TestSocket.sockets.at(-1);
    expect(lateRetry).not.toBe(resumed);
    expect(lateRetry?.closeRequest).toBeNull();
    // The event loop handles the open before it runs the overdue check. The
    // timers ran a moment ago, so this is not a device sleep.
    const now = jest.spyOn(Date, "now").mockReturnValue(Date.now() + 2_000);
    try {
      lateRetry?.open();
    } finally {
      now.mockRestore();
    }
    expect(errors.at(-1)).toMatchObject({
      message: "[WS Client] Connection did not recover by the outage deadline",
      context: {
        deadlineObservedBy: "late-transport-open",
        reconnectRequestId: new URL(lateRetry?.url ?? "").searchParams.get(
          "requestId",
        ),
        reconnectHandshakeMs: expect.any(Number),
      },
    });

    // Leaving the page mid-handoff during a planned server restart (code 1012,
    // zero failed reconnect attempts, inside the first handshake window) is an
    // expected unload outcome rather than a connection outage error.
    const errorsBeforePlannedPagehide = errors.length;
    lateRetry?.drop(1012, "server-draining");
    jest.advanceTimersByTime(414);
    fakeWindow.dispatchEvent(new Event("pagehide"));
    expect(errors).toHaveLength(errorsBeforePlannedPagehide);
    expect(info.at(-1)).toMatchObject({
      message: "[WS Client] Socket closed on page unload",
      context: {
        code: 1012,
        plannedRestart: true,
        failedHandshakesDuringDrop: 0,
        dropReportTrigger: "pagehide",
      },
    });

    // Return via BFCache restore, then verify a planned restart whose first
    // reconnect actually failed still reports an error on pagehide.
    fakeWindow.dispatchEvent(
      Object.assign(new Event("pageshow"), { persisted: true }),
    );
    jest.advanceTimersByTime(200);
    const restoredAfterUnload = TestSocket.sockets.at(-1);
    restoredAfterUnload?.open();
    restoredAfterUnload?.drop(1012, "server-draining");
    jest.advanceTimersByTime(500);
    const failedRestartRetry = TestSocket.sockets.at(-1);
    expect(failedRestartRetry).not.toBe(restoredAfterUnload);
    failedRestartRetry?.drop(1006, "");
    jest.advanceTimersByTime(100);
    fakeWindow.dispatchEvent(new Event("pagehide"));
    expect(errors.at(-1)).toMatchObject({
      message: "[WS Client] Connection was still down when the page left",
      context: {
        code: 1012,
        plannedRestart: true,
        failedHandshakesDuringDrop: 1,
        dropReportTrigger: "pagehide",
      },
    });

    // An unplanned drop still reports an error on pagehide once it is
    // older than the page lifecycle's teardown lead (1 s).
    fakeWindow.dispatchEvent(
      Object.assign(new Event("pageshow"), { persisted: true }),
    );
    jest.advanceTimersByTime(200);
    const restoredForUnplanned = TestSocket.sockets.at(-1);
    restoredForUnplanned?.open();
    restoredForUnplanned?.drop(1006, "");
    jest.advanceTimersByTime(1_500);
    fakeWindow.dispatchEvent(new Event("pagehide"));
    expect(errors.at(-1)).toMatchObject({
      message: "[WS Client] Connection was still down when the page left",
      context: {
        code: 1006,
        plannedRestart: false,
        dropReportTrigger: "pagehide",
      },
    });

    // Mid-session cookie clearance (L8Y-HbrfLLMjhvfl): initial socket had
    // readable CSRF cookie, then site cookies were cleared before the retry
    // handshake failed with 1006. Pause doomed 401 retries and count once as
    // WS_SESSION_COOKIES_CLEARED instead of logging a pagehide/deadline error.
    fakeDocument.cookie = `${CSRF_TOKEN_COOKIE_NAME}=fixture-csrf`;
    fakeWindow.dispatchEvent(
      Object.assign(new Event("pageshow"), { persisted: true }),
    );
    jest.advanceTimersByTime(200);
    const cookieSocket = TestSocket.sockets.at(-1);
    cookieSocket?.open();
    jest.advanceTimersByTime(5_000);
    const errorsBeforeCookieLoss = errors.length;
    fakeDocument.cookie = "";
    cookieSocket?.drop(1006, "");
    jest.advanceTimersByTime(600);
    const cookieRetrySocket = TestSocket.sockets.at(-1);
    expect(cookieRetrySocket).not.toBe(cookieSocket);
    cookieRetrySocket?.dispatchEvent(new Event("error"));
    cookieRetrySocket?.drop(1006, "");
    const socketsAfterCookieLoss = TestSocket.sockets.length;
    // Further timers must not hammer `/ws` with doomed 401 retries while cookies stay absent.
    jest.advanceTimersByTime(30_000);
    expect(TestSocket.sockets.length).toBe(socketsAfterCookieLoss);
    fakeWindow.dispatchEvent(new Event("pagehide"));
    expect(errors.length).toBe(errorsBeforeCookieLoss);
    expect(info.at(-1)).toMatchObject({
      message:
        "[WS Client] Reconnect paused after session cookies were cleared",
      context: {
        code: 1006,
        failedHandshakesDuringDrop: 1,
        dropReportTrigger: "cookie-loss",
      },
    });
    // Restoring cookies allows reconnect on next pageshow/resume.
    fakeDocument.cookie = `${CSRF_TOKEN_COOKIE_NAME}=fixture-csrf-restored`;
    fakeWindow.dispatchEvent(
      Object.assign(new Event("pageshow"), { persisted: true }),
    );
    jest.advanceTimersByTime(200);
    expect(TestSocket.sockets.length).toBe(socketsAfterCookieLoss + 1);

    // Firefox 401 upgrade rejection after mid-session cookie clearance can
    // close the retry socket with 1006 without dispatching a prior `error`
    // event (`socketErrorPhase: null`). Pause retries and count the same
    // WS_SESSION_COOKIES_CLEARED outcome instead of logging on pagehide.
    const ffCookieSocket = TestSocket.sockets.at(-1);
    ffCookieSocket?.open();
    jest.advanceTimersByTime(5_000);
    const errorsBeforeFfCookieLoss = errors.length;
    fakeDocument.cookie = "";
    ffCookieSocket?.drop(1006, "");
    jest.advanceTimersByTime(600);
    const ffCookieRetrySocket = TestSocket.sockets.at(-1);
    expect(ffCookieRetrySocket).not.toBe(ffCookieSocket);
    ffCookieRetrySocket?.drop(1006, "");
    const socketsAfterFfCookieLoss = TestSocket.sockets.length;
    jest.advanceTimersByTime(30_000);
    expect(TestSocket.sockets.length).toBe(socketsAfterFfCookieLoss);
    fakeWindow.dispatchEvent(new Event("pagehide"));
    expect(errors.length).toBe(errorsBeforeFfCookieLoss);
    expect(info.at(-1)).toMatchObject({
      message:
        "[WS Client] Reconnect paused after session cookies were cleared",
      context: {
        code: 1006,
        failedHandshakesDuringDrop: 1,
        dropReportTrigger: "cookie-loss",
      },
    });
    fakeDocument.cookie = `${CSRF_TOKEN_COOKIE_NAME}=fixture-csrf-restored-2`;
    fakeWindow.dispatchEvent(
      Object.assign(new Event("pageshow"), { persisted: true }),
    );
    jest.advanceTimersByTime(200);
    expect(TestSocket.sockets.length).toBe(socketsAfterFfCookieLoss + 1);

    // Visible browser-offline drop (prod 1-C1bOyhFP3vY6Wb): time spent offline
    // must not consume the 20s outage budget; once connectivity returns, the
    // visible tab gets the full 20s visible-online budget to recover.
    const onlineSocket = TestSocket.sockets.at(-1);
    onlineSocket?.open();
    const errorsBeforeOfflineDrop = errors.length;
    Object.defineProperty(navigator, "onLine", {
      configurable: true,
      value: false,
    });
    fakeWindow.dispatchEvent(new Event("offline"));
    onlineSocket?.drop(1006, "");
    // Stay offline for 25s (>20s wall clock): zero error while offline.
    jest.advanceTimersByTime(25_000);
    expect(errors.length).toBe(errorsBeforeOfflineDrop);
    // Connectivity returns: socket takes 9s to finish handshake (>20s wall, <20s online).
    Object.defineProperty(navigator, "onLine", {
      configurable: true,
      value: true,
    });
    fakeWindow.dispatchEvent(new Event("online"));
    jest.advanceTimersByTime(9_000);
    expect(errors.length).toBe(errorsBeforeOfflineDrop);
    const offlineRecoverySocket = TestSocket.sockets.at(-1);
    expect(offlineRecoverySocket).not.toBe(onlineSocket);
    offlineRecoverySocket?.open();
    expect(errors.length).toBe(errorsBeforeOfflineDrop);
    expect(info.at(-1)).toMatchObject({
      message: "[WS Client] Transport reopened after an outage",
      context: {
        dropCause: "browser-offline",
        sawOfflineDuringDrop: true,
        noticeableDownMs: 9_000,
      },
    });

    // If the connection stays broken for 20s AFTER returning online+visible,
    // the visible-online outage deadline still reports an error.
    Object.defineProperty(navigator, "onLine", {
      configurable: true,
      value: false,
    });
    fakeWindow.dispatchEvent(new Event("offline"));
    offlineRecoverySocket?.drop(1006, "");
    jest.advanceTimersByTime(15_000);
    expect(errors.length).toBe(errorsBeforeOfflineDrop);
    Object.defineProperty(navigator, "onLine", {
      configurable: true,
      value: true,
    });
    fakeWindow.dispatchEvent(new Event("online"));
    jest.advanceTimersByTime(25_000);
    expect(errors.length).toBe(errorsBeforeOfflineDrop + 1);
    expect(errors.at(-1)).toMatchObject({
      message: "[WS Client] Connection did not recover by the outage deadline",
      context: {
        dropCause: "browser-offline",
        dropReportTrigger: "deadline",
        deadlineClock: "visible-online",
        sawOfflineDuringDrop: true,
      },
    });

    // Recover from that outage so we can exercise foreground-drop first retry
    // and mid-window post-reconnect subscription retry.
    const healthySocket = TestSocket.sockets.at(-1);
    healthySocket?.open();
    healthySocket?.dispatchEvent(
      Object.assign(new Event("message"), {
        data: JSON.stringify({
          type: "subscribed",
          channel: "test",
          cursor: 43,
          complete: true,
        }),
      }),
    );

    // Foreground silent-drop (prod 8YJqDpD3i5wDO2Mv / PhBgxALrYEsYw4zo):
    // when Retry 1 hangs on a wedged flow, abort it at 5s (not 15s) so Retry 2
    // starts around ~7s and gets the full 15s handshake budget inside the 20s
    // outage window, allowing a slow 6.6s Retry 2 to recover cleanly.
    const errorsBeforeForegroundDrop = errors.length;
    healthySocket?.drop(1006, "");
    jest.advanceTimersByTime(500);
    const wedgedFirstRetry = TestSocket.sockets.at(-1);
    expect(wedgedFirstRetry).not.toBe(healthySocket);
    // Jitter starts Retry 1 in [100, 499] ms, so at +4.5s it has run <=4.9s.
    jest.advanceTimersByTime(4_500);
    expect(wedgedFirstRetry?.closeRequest).toBeNull();
    jest.advanceTimersByTime(500);
    expect(wedgedFirstRetry?.closeRequest).toEqual({
      code: 4003,
      reason: "reconnect-handshake-timeout",
    });
    wedgedFirstRetry?.drop(1006, "");
    jest.advanceTimersByTime(2_000);
    const slowSecondRetry = TestSocket.sockets.at(-1);
    expect(slowSecondRetry).not.toBe(wedgedFirstRetry);
    // Retry 2 gets the full 15s handshake budget: 6.6s must NOT time out.
    jest.advanceTimersByTime(6_600);
    expect(slowSecondRetry?.closeRequest).toBeNull();
    slowSecondRetry?.open();
    expect(errors.length).toBe(errorsBeforeForegroundDrop);
    expect(info.at(-1)).toMatchObject({
      message: "[WS Client] Transport reopened after an outage",
      context: {
        failedHandshakesDuringDrop: 1,
        recoveryStage: "transport-open",
      },
    });

    // Post-reconnect subscription retry (prod SNMSvAKXqgQUnhQT): if the first
    // subscribe burst goes unacknowledged for 5s on a visible online socket,
    // resend subscribe once before the 20s subscription-recovery deadline.
    const subscribeCountBeforeRetry =
      slowSecondRetry?.sent.filter((frame) => frame.includes('"subscribe"'))
        .length ?? 0;
    expect(subscribeCountBeforeRetry).toBeGreaterThanOrEqual(1);
    jest.advanceTimersByTime(5_000);
    const subscribeCountAfterRetry =
      slowSecondRetry?.sent.filter((frame) => frame.includes('"subscribe"'))
        .length ?? 0;
    expect(subscribeCountAfterRetry).toBe(subscribeCountBeforeRetry + 1);
    slowSecondRetry?.dispatchEvent(
      Object.assign(new Event("message"), {
        data: JSON.stringify({
          type: "subscribed",
          channel: "test",
          cursor: 44,
          complete: true,
        }),
      }),
    );
    jest.advanceTimersByTime(20_000);
    expect(errors.length).toBe(errorsBeforeForegroundDrop);
    expect(info.at(-1)).toMatchObject({
      message: "[WS Client] Subscriptions recovered after reconnect",
      context: {
        recoveryStage: "subscriptions-replayed",
        subscriptionRetrySent: true,
      },
    });

    // Firefox can surface 1006 with wasClean and no error event. Those
    // fields do not say who initiated the close.
    fakeWindow.dispatchEvent(new Event("pagehide"));
    fakeWindow.dispatchEvent(new Event("pageshow"));
    const errorsBeforeFirefoxUnload = errors.length;
    const firefoxConnecting = TestSocket.sockets.at(-1);
    firefoxConnecting?.drop(1006, "", true);
    jest.advanceTimersByTime(650);
    fakeWindow.dispatchEvent(new Event("pagehide"));
    expect(errors).toHaveLength(errorsBeforeFirefoxUnload + 1);
    expect(errors.at(-1)).toMatchObject({
      message: "[WS Client] Connection was still down when the page left",
      context: {
        code: 1006,
        wasClean: true,
        connectedForMs: null,
        socketErrorPhase: null,
        failedHandshakesDuringDrop: 0,
        dropReportTrigger: "pagehide",
      },
    });

    fakeWindow.dispatchEvent(new Event("pageshow"));
    TestSocket.sockets.at(-1)?.open();
    fakeWindow.dispatchEvent(new Event("pagehide"));
    fakeWindow.dispatchEvent(new Event("pageshow"));
    const uncleanConnecting = TestSocket.sockets.at(-1);
    uncleanConnecting?.dispatchEvent(new Event("error"));
    uncleanConnecting?.drop(1006, "", true);
    jest.advanceTimersByTime(1_500);
    fakeWindow.dispatchEvent(new Event("pagehide"));
    expect(errors).toHaveLength(errorsBeforeFirefoxUnload + 2);
    expect(errors.at(-1)).toMatchObject({
      message: "[WS Client] Connection was still down when the page left",
      context: {
        code: 1006,
        socketErrorPhase: "handshake",
        dropReportTrigger: "pagehide",
      },
    });
    // Prod biboKKYYaizjKUSa (12-20 05:40): socket closes in front, tab hides
    // under a second later before any retry starts, and iOS suspends timers
    // for >100 s. Neither the hidden drop check nor the first tick after wake
    // may report a wall-clock outage; the woken tab gets its full visible-online
    // recovery budget.
    fakeWindow.dispatchEvent(new Event("pageshow"));
    TestSocket.sockets.at(-1)?.open();
    const errorsBeforeShortHiddenDrop = errors.length;
    const shortHiddenDropSocket = TestSocket.sockets.at(-1);
    shortHiddenDropSocket?.dispatchEvent(new Event("error"));
    shortHiddenDropSocket?.drop(1006, "", false);
    // Hide 50 ms after close (before the 100-500 ms reconnect timer fires).
    jest.advanceTimersByTime(50);
    fakeDocument.visibilityState = "hidden";
    fakeDocument.dispatchEvent(new Event("visibilitychange"));
    // Simulate >100 s wall-clock jump while hidden so dropCheckTimer sees
    // offlineMs > DROP_REPORT_AFTER_MS with 0 attempts and <1 s visible.
    jest.setSystemTime(Date.now() + 110_000);
    jest.advanceTimersByTime(1_000);
    expect(errors).toHaveLength(errorsBeforeShortHiddenDrop);
    // Waking the tab keeps the outage on the visible-online clock and lets the
    // reconnect succeed without tripping the wall deadline.
    fakeDocument.visibilityState = "visible";
    fakeDocument.dispatchEvent(new Event("visibilitychange"));
    jest.advanceTimersByTime(500);
    TestSocket.sockets.at(-1)?.open();
    expect(errors).toHaveLength(errorsBeforeShortHiddenDrop);

    // Prod 8YJqDpD3i5wDO2Mv (12-20 06:05): socket drops in front, a foreground
    // retry is still connecting when the device sleeps 48 s during the drop. On
    // wake, absorbDeviceSleep must expire the overdue pre-sleep handshake
    // immediately and holdPostWakeOutage must grant WAKE_SETTLE_MS so the woken
    // tab can reconnect instead of reporting an outage right after wake.
    const errorsBeforeMidDropSleep = errors.length;
    const midDropSleepSocket = TestSocket.sockets.at(-1);
    midDropSleepSocket?.dispatchEvent(new Event("error"));
    midDropSleepSocket?.drop(1006, "", false);
    jest.advanceTimersByTime(500);
    // First retry fails quickly so the second retry gets the 15 s handshake
    // timeout (HANDSHAKE_TIMEOUT_MS), keeping it CONNECTING until the sleep.
    TestSocket.sockets.at(-1)?.drop(1006, "", false);
    jest.advanceTimersByTime(2_100);
    const preSleepRetry = TestSocket.sockets.at(-1);
    expect(preSleepRetry).not.toBe(midDropSleepSocket);
    // Advance 14 s awake (still inside the 15 s handshake timeout), then jump
    // wall clock 48 s for device sleep so noticeableDownMs crosses 20 s on wake.
    jest.advanceTimersByTime(14_000);
    jest.setSystemTime(Date.now() + 48_000);
    jest.advanceTimersByTime(1_000);
    expect(errors).toHaveLength(errorsBeforeMidDropSleep);
    // Pre-sleep handshake was expired immediately on wake; a fresh post-wake
    // retry opens and recovers cleanly without an error.
    expect(preSleepRetry?.closeRequest?.code).toBe(4003);
    preSleepRetry?.drop(4003, "handshake-deadline");
    jest.advanceTimersByTime(4_500);
    const postWakeRetry = TestSocket.sockets.at(-1);
    expect(postWakeRetry).not.toBe(preSleepRetry);
    postWakeRetry?.open();
    expect(errors).toHaveLength(errorsBeforeMidDropSleep);

    // Prod 0ZQxdN_BQOI_GbQU (12-20 06:12): visible tab goes offline and
    // stays offline. After the first retry fails offline, pause reconnects
    // until `online` fires instead of burning all 6 fast retries offline and
    // logging "[WS Client] Fast reconnect attempts exhausted".
    const errorsBeforeOfflinePause = errors.length;
    const offlineDropSocket = TestSocket.sockets.at(-1);
    offlineDropSocket?.drop(1006, "", false);
    jest.advanceTimersByTime(500);
    const offlineProbe = TestSocket.sockets.at(-1);
    expect(offlineProbe).not.toBe(offlineDropSocket);
    Object.defineProperty(navigator, "onLine", {
      configurable: true,
      value: false,
    });
    fakeWindow.dispatchEvent(new Event("offline"));
    offlineProbe?.drop(1006, "", false);
    const socketsAfterOfflinePause = TestSocket.sockets.length;
    jest.advanceTimersByTime(60_000);
    expect(TestSocket.sockets).toHaveLength(socketsAfterOfflinePause);
    expect(errors).toHaveLength(errorsBeforeOfflinePause);
    // Coming back online resumes immediately and recovers cleanly.
    Object.defineProperty(navigator, "onLine", {
      configurable: true,
      value: true,
    });
    fakeWindow.dispatchEvent(new Event("online"));
    expect(TestSocket.sockets).toHaveLength(socketsAfterOfflinePause + 1);
    TestSocket.sockets.at(-1)?.open();
    expect(errors).toHaveLength(errorsBeforeOfflinePause);
  } finally {
    for (const unsubscribe of replayUnsubscribers) {
      unsubscribe();
    }
    longestWaits.mockRestore();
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
