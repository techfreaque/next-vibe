import { expect, it, jest, spyOn } from "bun:test";

import { OperationalOutcome } from "../../logger/operational-outcomes";
import {
  recordBrowserEdgeResponse,
  resetBrowserTransportEvidenceForTests,
} from "../../logger/browser-transport-evidence";
import type { EndpointLogger, LoggerMetadata } from "../../logger/types";
import { EVENT_STREAM_UNKNOWN } from "../core/event-stream";
import {
  type RealtimeCloseEvent,
  type RealtimeMessageEvent,
  type RealtimeSocket,
  type StreamSendEvidence,
  TRANSPORT_RACE_CLOSE_REASON,
} from "./event-stream-socket";
import { askHub } from "./line-check";

type FixtureEvent = RealtimeMessageEvent & RealtimeCloseEvent;

class FakeSocket implements RealtimeSocket {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSING = 2;
  static readonly CLOSED = 3;
  static readonly sockets: FakeSocket[] = [];

  readyState = 0;
  sendEvidence?: () => StreamSendEvidence;
  closeRequest: { code: number; reason: string } | null = null;
  readonly sent: string[] = [];
  private readonly listeners = new Map<
    string,
    Set<(event: FixtureEvent) => void>
  >();

  constructor(readonly url: string) {
    FakeSocket.sockets.push(this);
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
    type: string,
    listener: (event: FixtureEvent) => void,
  ): void {
    const listeners = this.listeners.get(type) ?? new Set();
    listeners.add(listener);
    this.listeners.set(type, listeners);
  }

  private emit(type: string, event: Partial<FixtureEvent> = {}): void {
    for (const listener of this.listeners.get(type) ?? []) {
      listener({ code: 0, reason: "", wasClean: false, data: "", ...event });
    }
  }

  send(frame: string): void {
    this.sent.push(frame);
  }

  close(code = 1000, reason = ""): void {
    this.closeRequest = { code, reason };
    this.readyState = 2;
  }

  open(): void {
    this.readyState = 1;
    this.emit("open");
  }

  frame(data: string): void {
    this.emit("message", { data });
  }

  error(): void {
    this.emit("error");
  }

  drop(code: number, reason: string, wasClean = false): void {
    this.readyState = 3;
    this.emit("close", { code, reason, wasClean });
  }
}

it("races only a current edge-proven upgrade and elects one replay owner", async () => {
  const navigation = new EventTarget();
  const fakeWindow = Object.assign(new EventTarget(), {
    location: { protocol: "https:", host: "example.com" },
    navigation,
  });
  const startDocumentNavigation = (): AbortController => {
    const leaving = new AbortController();
    navigation.dispatchEvent(
      Object.assign(new Event("navigate"), {
        destination: { sameDocument: false },
        downloadRequest: null,
        signal: leaving.signal,
      }),
    );
    return leaving;
  };
  const fakeDocument = Object.assign(new EventTarget(), {
    visibilityState: "visible",
    cookie: "",
  });
  const events: {
    level: string;
    message: string;
    evidence: LoggerMetadata | undefined;
  }[] = [];
  const logger: EndpointLogger = {
    isDebugEnabled: true,
    debug: (message, evidence) => {
      events.push({ level: "debug", message, evidence });
    },
    info: (message, evidence) => {
      events.push({ level: "info", message, evidence });
    },
    warn: () => undefined,
    vibe: () => undefined,
    error: (message, evidence) => {
      events.push({ level: "error", message, evidence });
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
    value: FakeSocket,
  });
  Object.defineProperty(navigator, "onLine", {
    configurable: true,
    value: true,
  });
  resetBrowserTransportEvidenceForTests();
  const client = await import("./client");
  const streamSockets: FakeSocket[] = [];
  const unregister = client.registerEventStreamTransport((url) => {
    const socket = new FakeSocket(url);
    streamSockets.push(socket);
    return socket;
  });
  const received: string[] = [];
  const subscribe = () =>
    client.subscribeToChannel<{ payload: { reply: string } }>(
      "thread",
      "__event__",
      ({ payload }) => {
        if (payload?.reply) {
          received.push(payload.reply);
        }
      },
      () => undefined,
      "en-US",
      logger,
    );
  let unsubscribe = subscribe();
  const websocket = () => {
    const socket = FakeSocket.sockets.findLast(({ url }) =>
      url.startsWith("wss:"),
    );
    if (!socket) {
      expect.unreachable("The active fixture needs a WebSocket");
    }
    return socket;
  };
  const publishProof = (at = Date.now(), status = 200) => {
    recordBrowserEdgeResponse({
      at,
      requestId: "446cf498-907c-4e03-a98b-3790b61745ab",
      edgeRequestId: "2131c218-3729-4830-8b58-f2df63279b4c",
      node: "s2",
      status,
      endpoint: "credits/GET",
    });
  };
  const race = () => {
    const streamsBefore = streamSockets.length;
    jest.advanceTimersByTime(1);
    publishProof();
    const candidate = streamSockets.at(-1);
    expect(streamSockets).toHaveLength(streamsBefore + 1);
    if (!candidate) {
      expect.unreachable("A live edge proof must start one event stream");
    }
    expect(candidate.sent).toEqual([]);
    return candidate;
  };
  const ack = (socket: FakeSocket, cursor: number) => {
    socket.frame(
      JSON.stringify({
        type: "subscribed",
        channel: "thread",
        cursor,
        complete: true,
      }),
    );
  };
  const frame = JSON.stringify({
    channel: "thread",
    event: "__event__",
    seq: 8,
    data: { payload: { reply: "eight" } },
  });
  const reconnect = (previous: FakeSocket) => {
    previous.drop(1006, "fixture socket loss");
    jest.advanceTimersByTime(500);
    expect(websocket()).not.toBe(previous);
    return websocket();
  };
  const restoreWebSocket = () => {
    client.probeWebSocketNow(logger);
    const probe = websocket();
    expect(new URL(probe.url).searchParams.get("probe")).toBe("1");
    probe.open();
    const active = websocket();
    expect(active).not.toBe(probe);
    active.open();
    return active;
  };
  const winnerSubscribed = (socket: FakeSocket, since: number) => {
    expect(socket.sent).toHaveLength(1);
    expect(JSON.parse(socket.sent[0] ?? "{}")).toMatchObject({
      type: "subscribe",
      channel: "thread",
      since,
    });
  };
  try {
    const first = websocket();
    publishProof(Date.now() - 1);
    publishProof(Date.now(), 503);
    expect(streamSockets).toHaveLength(0);
    const unusedStream = race();
    publishProof();
    expect(streamSockets).toHaveLength(1);
    unusedStream.error();
    first.open();
    expect(first.sent).toHaveLength(1);
    expect(unusedStream.closeRequest).toEqual({
      code: 1000,
      reason: TRANSPORT_RACE_CLOSE_REASON,
    });
    unusedStream.open();
    unusedStream.frame(frame);
    expect(unusedStream.sent).toEqual([]);
    expect(events).toContainEqual(
      expect.objectContaining({
        level: "error",
        message:
          "[WS Client] Transport race candidate reported an error before cancellation",
      }),
    );
    expect(received).toEqual([]);
    ack(first, 7);

    const retry = reconnect(first);
    const failedStream = race();
    failedStream.drop(1006, "event-stream-http-503");
    expect(retry.closeRequest).toBeNull();
    retry.open();
    winnerSubscribed(retry, 7);
    ack(retry, 7);

    const hungUpgrade = reconnect(retry);
    const responseHeaders = {
      "server-timing":
        'vibe-edge;desc="s2", vibe-edge-request;desc="2131c218-3729-4830-8b58-f2df63279b4c"',
    };
    const check = spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        Response.json(
          { status: "unrelated" },
          {
            headers: responseHeaders,
          },
        ),
      )
      .mockResolvedValueOnce(
        Response.json(
          { error: EVENT_STREAM_UNKNOWN },
          {
            status: 404,
            headers: responseHeaders,
          },
        ),
      )
      .mockResolvedValueOnce(
        Response.json(
          { error: EVENT_STREAM_UNKNOWN },
          {
            headers: responseHeaders,
          },
        ),
      );
    const streamsBeforeCheck = streamSockets.length;
    try {
      expect((await askHub(1_000)).answered).toBe(false);
      expect((await askHub(1_000)).answered).toBe(false);
      expect(streamSockets).toHaveLength(streamsBeforeCheck);
      expect((await askHub(1_000)).answered).toBe(true);
      expect(streamSockets).toHaveLength(streamsBeforeCheck + 1);
    } finally {
      check.mockRestore();
    }
    const streamWinner = streamSockets.at(-1);
    if (!streamWinner) {
      expect.unreachable("A successful hub check must race the held upgrade");
    }
    const dropId = new URL(retry.url).searchParams.get("requestId");
    expect(
      new URL(streamWinner.url).searchParams.get("firstDropRequestId"),
    ).toBe(dropId);
    streamWinner.open();
    expect(hungUpgrade.closeRequest).toEqual({
      code: 1000,
      reason: TRANSPORT_RACE_CLOSE_REASON,
    });
    winnerSubscribed(streamWinner, 7);
    ack(streamWinner, 7);
    hungUpgrade.open();
    hungUpgrade.frame(frame);
    streamWinner.frame(frame);
    streamWinner.frame(frame);
    expect(hungUpgrade.sent).toEqual([]);
    expect(received).toEqual(["eight"]);
    expect(client.getChannelCursor("thread")).toBe(8);

    const recovered = restoreWebSocket();
    winnerSubscribed(recovered, 8);
    ack(recovered, 8);
    const failedUpgrade = reconnect(recovered);
    const inFlightStream = race();
    failedUpgrade.drop(1006, "fixture upgrade reset");
    inFlightStream.open();
    winnerSubscribed(inFlightStream, 8);
    expect(events).toContainEqual(
      expect.objectContaining({
        level: "info",
        message: OperationalOutcome.WS_EVENT_STREAM_FALLBACK,
        evidence: expect.objectContaining({
          upgradeFailure: { code: 1006, source: "native-event" },
        }),
      }),
    );
    ack(inFlightStream, 8);

    const beforeHide = restoreWebSocket();
    ack(beforeHide, 8);
    const pending = reconnect(beforeHide);
    const hiddenStream = race();
    fakeDocument.visibilityState = "hidden";
    fakeDocument.dispatchEvent(new Event("visibilitychange"));
    expect(hiddenStream.closeRequest?.reason).toBe(TRANSPORT_RACE_CLOSE_REASON);
    fakeDocument.visibilityState = "visible";
    fakeDocument.dispatchEvent(new Event("visibilitychange"));
    hiddenStream.open();
    expect(hiddenStream.sent).toEqual([]);

    client.reconnectForIdentityChange(logger);
    const newIdentity = websocket();
    expect(newIdentity).not.toBe(pending);
    const oldIdentityStream = race();
    client.reconnectForIdentityChange(logger);
    const latestIdentity = websocket();
    expect(latestIdentity).not.toBe(newIdentity);
    expect(oldIdentityStream.closeRequest?.reason).toBe(
      TRANSPORT_RACE_CLOSE_REASON,
    );
    oldIdentityStream.open();
    expect(oldIdentityStream.sent).toEqual([]);

    unsubscribe();
    unsubscribe = subscribe();
    const failedNetworkStream = race();
    jest.advanceTimersByTime(355);
    failedNetworkStream.drop(1006, "event-stream-network:TypeError");
    const pollCandidate = streamSockets.at(-1);
    expect(pollCandidate).not.toBe(failedNetworkStream);
    expect(pollCandidate?.url).toContain("&lp=1");
    latestIdentity.drop(1006, "fixture upgrade failure");
    pollCandidate?.open();
    expect(pollCandidate?.sent).toHaveLength(1);
    ack(pollCandidate ?? failedNetworkStream, 8);
    expect(client.describeRealtimeTransport().transport).toBe("event-stream");
    expect(
      events.filter(
        ({ level, message }) =>
          level === "error" &&
          message ===
            "[WS Client] Event stream race candidate failed before opening",
      ),
    ).toHaveLength(2);
    expect(events).toContainEqual(
      expect.objectContaining({
        level: "error",
        message:
          "[WS Client] Event stream race candidate failed before opening",
        evidence: expect.objectContaining({
          reason: "event-stream-network:TypeError",
          primaryReadyState: 0,
          onlineAtClose: true,
          visibleAtClose: true,
          fetchTimingCandidate: expect.objectContaining({
            resourceTimingPhase: "unavailable",
          }),
        }),
      }),
    );
    const beforeEof = restoreWebSocket();
    ack(beforeEof, 8);
    const pendingUpgrade = reconnect(beforeEof);
    const openingStream = race();
    expect(openingStream.url).not.toContain("&lp=1");
    openingStream.drop(1006, "event-stream-no-open");
    const pollAfterEof = streamSockets.at(-1);
    expect(pollAfterEof).not.toBe(openingStream);
    expect(pollAfterEof?.url).toContain("&lp=1");
    expect(pendingUpgrade.readyState).toBe(FakeSocket.CONNECTING);
    pollAfterEof?.open();
    expect(pendingUpgrade.closeRequest?.reason).toBe(
      TRANSPORT_RACE_CLOSE_REASON,
    );
    expect(pollAfterEof?.sent).toHaveLength(1);
    ack(pollAfterEof ?? openingStream, 8);
    expect(events).toContainEqual(
      expect.objectContaining({
        level: "error",
        message:
          "[WS Client] Event stream race candidate failed before opening",
        evidence: expect.objectContaining({ reason: "event-stream-no-open" }),
      }),
    );

    const beforeStall = restoreWebSocket();
    ack(beforeStall, 8);
    reconnect(beforeStall);
    const stalledStream = race();
    stalledStream.sendEvidence = () => ({
      pendingPostMs: 15_000,
      queuedFrames: 1,
      answeredPosts: 0,
      lastPostStatus: null,
      repeatedPosts: 1,
    });
    stalledStream.open();
    jest.advanceTimersByTime(679);
    publishProof();
    jest.advanceTimersByTime(19_320);
    expect(stalledStream.closeRequest).toBeNull();
    jest.advanceTimersByTime(1);
    expect(stalledStream.closeRequest?.reason).toBe("subscriptions-unrestored");
    expect(events).toContainEqual(
      expect.objectContaining({
        level: "error",
        message: "[WS Client] Reconnected socket did not restore subscriptions",
        evidence: expect.objectContaining({
          edgeAnsweredHttpAfterReopenMs: 679,
          newSocketLastFrameAgeMs: null,
        }),
      }),
    );

    // The visitor starts to leave: the browser ends the candidate, and an
    // answer to a new request while the next page loads settles nothing.
    const failures = (): number =>
      events.filter(
        ({ level, message }) =>
          level === "error" &&
          message ===
            "[WS Client] Event stream race candidate failed before opening",
      ).length;
    const beforeLeaving = restoreWebSocket();
    ack(beforeLeaving, 8);
    const upgradeWhileLeaving = reconnect(beforeLeaving);
    const endedByLeaving = race();
    const failuresBefore = failures();
    const leaving = startDocumentNavigation();
    endedByLeaving.drop(1006, "long-poll-network:response-body");
    publishProof();
    jest.advanceTimersByTime(3_000);
    expect(failures()).toBe(failuresBefore);
    // That navigation is cancelled: the page stays, so the failure counts.
    leaving.abort();
    publishProof();
    expect(failures()).toBe(failuresBefore + 1);

    upgradeWhileLeaving.open();
    ack(upgradeWhileLeaving, 8);
    // The same for a candidate that reported its error before it lost.
    const cancelledErrors = (): number =>
      events.filter(
        ({ level, message }) =>
          level === "error" &&
          message ===
            "[WS Client] Transport race candidate reported an error before cancellation",
      ).length;
    const cancelledBefore = cancelledErrors();
    const winningUpgrade = reconnect(upgradeWhileLeaving);
    const erroredStream = race();
    startDocumentNavigation();
    erroredStream.error();
    winningUpgrade.open();
    ack(winningUpgrade, 8);
    expect(cancelledErrors()).toBe(cancelledBefore);

    reconnect(winningUpgrade);
    // The next page answers after 3 s; the browser ends what runs just before.
    jest.advanceTimersByTime(3_000);
    const endedByUnload = race();
    endedByUnload.drop(1006, "long-poll-network:response-body");
    jest.advanceTimersByTime(500);
    fakeWindow.dispatchEvent(
      Object.assign(new Event("pagehide"), { persisted: false }),
    );
    expect(failures()).toBe(failuresBefore + 1);
    expect(cancelledErrors()).toBe(cancelledBefore);
    expect(events).toContainEqual(
      expect.objectContaining({
        level: "debug",
        message: "[WS Client] Race candidate ended with its page",
      }),
    );
  } finally {
    unsubscribe();
    unregister();
    fakeWindow.dispatchEvent(new Event("pagehide"));
    jest.useRealTimers();
  }
});
