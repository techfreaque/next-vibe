"use client";

/**
 * The page's side of the HTTP event stream (see core/event-stream.ts): a
 * WebSocket look-alike for a tab whose WebSocket handshakes never reach the
 * hub. It reads `GET /ws/events` as a fetch stream (the status stays visible
 * and nothing reconnects behind the client's back) and POSTs the frames a
 * socket would send, in order, batched while one POST is in flight.
 *
 * Every failure surfaces the way a socket's does: a close event. Failures
 * before the stream opened report 1006 like a refused upgrade, so the
 * client's reconnect, ticket and drop reporting treat both transports alike.
 */

import { nameOwnPromise } from "../../logger/browser-failure-evidence";
import {
  recordBrowserRequestAbort,
  recordBrowserRequestFailure,
} from "../../logger/browser-transport-evidence";
import { mintRequestId } from "../../logger/with-log-context";
import {
  createEventStreamParser,
  EVENT_STREAM_ACK_PARAM,
  EVENT_STREAM_CLOSE_EVENT,
  EVENT_STREAM_ID_PARAM,
  EVENT_STREAM_LONG_POLL_PARAM,
  EVENT_STREAM_OPEN_EVENT,
  EVENT_STREAM_PATH,
  LONG_POLL_HOLD_MS,
  type LongPollResponse,
  longPollResponseSchema,
  MAX_EVENT_STREAM_FRAMES_PER_POST,
  parseEventStreamClose,
  parseEventStreamOpen,
} from "../core/event-stream";
import { WS_BROWSER_HEARTBEAT_FRAME } from "../core/types";

const CONNECTING = 0;
const OPEN = 1;
const CLOSING = 2;
const CLOSED = 3;

/**
 * An open event still missing after this long is held by the path, not slow:
 * our hub writes it (with 2 KB padding) as soon as the request arrives.
 */
export const BUFFERED_STREAM_MIN_WAIT_MS = 4_000;

/** Browser close code for a connection that ended without a close frame. */
const ABNORMAL_CLOSE_CODE = 1006;
export const TRANSPORT_RACE_CLOSE_REASON = "transport-race";
/**
 * The client gave up on a stream whose open event is missing although our edge
 * answered another request of the page meanwhile: the path holds the body.
 */
export const HELD_STREAM_CLOSE_REASON = "event-stream-held";

function streamRequestId(url: string): string {
  try {
    return new URL(url).searchParams.get("requestId") ?? "";
  } catch {
    return "";
  }
}

/**
 * Record an intentional stream abort against the AbortSignal reason so a
 * foreign `fetch` wrapper that leaks that rejection is recognized as
 * `foreign-fetch-wrapper-abort` (prod MkrV_qfEfLYeskfN 12-21).
 */
function recordStreamAbort(
  signal: AbortSignal,
  requestId: string,
  phase: string,
  responseStatus: number | null = null,
  responsePhase?: "before-headers" | "before-open" | "open",
  method: "GET" | "POST" = "GET",
): void {
  if (
    !(signal.reason instanceof Error) &&
    !(
      typeof DOMException !== "undefined" &&
      signal.reason instanceof DOMException
    )
  ) {
    return;
  }
  recordBrowserRequestAbort(signal.reason, {
    endpoint: `${EVENT_STREAM_PATH}/${method}`,
    requestId,
    phase,
    responseStatus,
    ...(responsePhase && { responsePhase }),
  });
}

function recordStreamRequestFailure(
  error: Error,
  url: string,
  method: "GET" | "POST",
  responseStatus: number | null,
): void {
  const requestId = streamRequestId(url);
  if (requestId !== null) {
    recordBrowserRequestFailure(error, {
      endpoint: `${EVENT_STREAM_PATH}/${method}`,
      requestId,
      phase: responseStatus === null ? "fetch" : "read-body",
      responseStatus,
    });
  }
}

export interface RealtimeMessageEvent {
  readonly data: string | ArrayBuffer | Blob;
}

export interface RealtimeCloseEvent {
  readonly code: number;
  readonly reason: string;
  readonly wasClean: boolean;
}

/**
 * The part of the WebSocket API the realtime client uses. The browser's
 * WebSocket and EventStreamSocket both satisfy it.
 */
export interface RealtimeSocket {
  readonly readyState: number;
  send(data: string): void;
  close(code?: number, reason?: string): void;
  /** Event stream only: ask again for a frame POST that has no answer yet. */
  renewPendingSend?(): void;
  /**
   * Streaming mode only: when bytes last arrived on the stream (0: none yet).
   * A message too large for the line shows here long before it is complete.
   */
  lastReadAt?(): number;
  /** Event stream only: how far the frame POSTs of this stream got. */
  sendEvidence?(): StreamSendEvidence;
  addEventListener(type: "open" | "error", listener: () => void): void;
  addEventListener(
    type: "message",
    listener: (event: RealtimeMessageEvent) => void,
  ): void;
  addEventListener(
    type: "close",
    listener: (event: RealtimeCloseEvent) => void,
  ): void;
}

/** What an EventStreamSocket listener receives, whatever the event type. */
type AnyRealtimeEvent = RealtimeMessageEvent & RealtimeCloseEvent;

/** Opens the fallback transport for a `/ws/events` URL. */
export type EventStreamSocketFactory = (url: string) => RealtimeSocket;

export class EventStreamSocket implements RealtimeSocket {
  private state = CONNECTING;
  private readAt = 0;
  private streamId: string | null = null;
  private responseStatus: number | null = null;
  private readonly abort = new AbortController();
  private readonly sender = new StreamFrameSender(
    () => this.url,
    () => (this.state === OPEN ? this.streamId : null),
    this.abort.signal,
    (failure) => {
      // A lost subscribe frame would leave a channel silent. Drop the stream
      // instead: the client reconnects and resubscribes every channel from
      // its cursor (404 = another node holds the stream, or it ended).
      this.abort.abort();
      this.recordReadAbort("event-stream-post", this.state);
      this.fail(`event-stream-post-${failure}`);
    },
  );
  /** One set per event type; every listener gets the full event shape. */
  private readonly listeners = new Map<
    "open" | "error" | "message" | "close",
    Set<(event: AnyRealtimeEvent) => void>
  >();

  constructor(private readonly url: string) {
    // Listeners attach right after construction, like on a WebSocket.
    queueMicrotask(() => {
      nameOwnPromise(this.read(), "event-stream-read-loop");
    });
  }

  get readyState(): number {
    return this.state;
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
    listener: (event: AnyRealtimeEvent) => void,
  ): void {
    const set = this.listeners.get(type) ?? new Set();
    set.add(listener);
    this.listeners.set(type, set);
  }

  private emit(
    type: "open" | "error" | "message" | "close",
    event: Partial<AnyRealtimeEvent> = {},
  ): void {
    const full: AnyRealtimeEvent = {
      data: event.data ?? "",
      code: event.code ?? 0,
      reason: event.reason ?? "",
      wasClean: event.wasClean ?? true,
    };
    for (const listener of this.listeners.get(type) ?? []) {
      listener(full);
    }
  }

  send(data: string): void {
    if (this.state !== OPEN) {
      return;
    }
    this.sender.send(data);
  }

  renewPendingSend(): void {
    this.sender.renewPending();
  }

  sendEvidence(): StreamSendEvidence {
    return this.sender.evidence();
  }

  lastReadAt(): number {
    return this.readAt;
  }

  close(code = 1000, reason = ""): void {
    if (this.state === CLOSING || this.state === CLOSED) {
      return;
    }
    if (
      this.state === CONNECTING &&
      reason !== TRANSPORT_RACE_CLOSE_REASON &&
      (reason === HELD_STREAM_CLOSE_REASON ||
        (this.requestedAt !== null &&
          Date.now() - this.requestedAt >= BUFFERED_STREAM_MIN_WAIT_MS))
    ) {
      // The page gave up waiting for the open event of a stream it asked
      // for: something on the path holds streaming bodies.
      noteBufferedEventStream();
    }
    const previousState = this.state;
    this.state = CLOSING;
    this.abort.abort();
    this.recordReadAbort(reason || "event-stream-close", previousState);
    // A WebSocket reports its own close() asynchronously too.
    setTimeout(() => this.finish(code, reason, true), 0);
  }

  /** When the stream request went out (null before). */
  private requestedAt: number | null = null;

  private recordReadAbort(reason: string, previousState: number): void {
    recordStreamAbort(
      this.abort.signal,
      streamRequestId(this.url),
      reason,
      this.responseStatus,
      previousState === OPEN
        ? "open"
        : this.responseStatus === null
          ? this.requestedAt === null
            ? undefined
            : "before-headers"
          : "before-open",
    );
  }

  private async read(): Promise<void> {
    if (this.state !== CONNECTING) {
      return;
    }
    let response: Response;
    this.requestedAt = Date.now();
    try {
      // oxlint-disable-next-line restricted/no-raw-fetch -- realtime transport (the WebSocket's HTTP fallback), not an endpoint call
      const request = fetch(this.url, {
        method: "GET",
        headers: { Accept: "text/event-stream" },
        credentials: "same-origin",
        cache: "no-store",
        signal: this.abort.signal,
      });
      nameOwnPromise(request, "event-stream-fetch");
      response = await request;
      this.responseStatus = response.status;
    } catch (error) {
      if (error instanceof Error) {
        recordStreamRequestFailure(error, this.url, "GET", null);
      }
      this.fail(
        `event-stream-network:${streamFailureName(
          error instanceof Error ||
            (typeof DOMException !== "undefined" &&
              error instanceof DOMException)
            ? error
            : null,
        )}`,
      );
      return;
    }
    const contentType = response.headers.get("content-type") ?? "";
    if (
      !response.ok ||
      !response.body ||
      !contentType.startsWith("text/event-stream")
    ) {
      void response.body?.cancel().catch(() => undefined);
      this.fail(`event-stream-http-${String(response.status)}`);
      return;
    }
    const reader = response.body.getReader();
    // Chromium rejects reader.closed with the AbortSignal reason when close()
    // aborts the stream, even though the read() loop catches it (prod
    // CWKeaCnfMOKlJ9_o, MkrV_qfEfLYeskfN 12-21).
    nameOwnPromise(reader.closed, "event-stream-closed");
    void reader.closed.catch(() => undefined);
    const decoder = new TextDecoder();
    const parse = createEventStreamParser();
    let closeFrame: { code: number; reason: string } | null = null;
    // How the body ended without a close frame: the server finished it
    // (`done`) or the read rejected (the browser or network cut it; the
    // error name tells a page teardown's abort from a transport failure).
    let readFailure: string | null = null;
    try {
      for (;;) {
        const nextChunk = reader.read();
        nameOwnPromise(nextChunk, "event-stream-body-read");
        const { done, value } = await nextChunk;
        if (done) {
          break;
        }
        this.readAt = Date.now();
        for (const event of parse(decoder.decode(value, { stream: true }))) {
          if (event.event === EVENT_STREAM_OPEN_EVENT) {
            const open = parseEventStreamOpen(event.data);
            if (open && this.state === CONNECTING) {
              this.streamId = open.streamId;
              this.state = OPEN;
              this.emit("open");
            }
          } else if (event.event === EVENT_STREAM_CLOSE_EVENT) {
            closeFrame = parseEventStreamClose(event.data);
          } else if (this.state === OPEN) {
            this.emit("message", { data: event.data });
          }
        }
      }
    } catch (error) {
      if (this.state === CLOSING || this.state === CLOSED) {
        return; // our own close() aborted the read
      }
      if (error instanceof Error) {
        recordStreamRequestFailure(error, this.url, "GET", this.responseStatus);
      }
      // On WebKit, a native DOMException can sit outside the Error prototype chain.
      readFailure = streamFailureName(
        error instanceof Error ||
          (typeof DOMException !== "undefined" && error instanceof DOMException)
          ? error
          : null,
      );
    }
    if (this.state === CLOSING || this.state === CLOSED) {
      return;
    }
    if (closeFrame) {
      this.finish(closeFrame.code, closeFrame.reason, true);
      return;
    }
    if (this.state !== OPEN) {
      // The body ended before the open event: held and then cut.
      noteBufferedEventStream();
    }
    this.fail(
      this.state !== OPEN
        ? readFailure === null
          ? "event-stream-no-open"
          : `event-stream-no-open-read-failed:${readFailure}`
        : readFailure === null
          ? "event-stream-ended"
          : `event-stream-read-failed:${readFailure}`,
    );
  }

  private fail(reason: string): void {
    if (this.state === CLOSING || this.state === CLOSED) {
      return;
    }
    this.emit("error");
    this.finish(ABNORMAL_CLOSE_CODE, reason, false);
  }

  private finish(code: number, reason: string, wasClean: boolean): void {
    if (this.state === CLOSED) {
      return;
    }
    const previousState = this.state;
    this.state = CLOSED;
    this.abort.abort();
    this.recordReadAbort(reason || "event-stream-finish", previousState);
    this.emit("close", { code, reason, wasClean });
  }
}

/** Retain the exception class without putting a fetch URL or message in logs. */
function streamFailureName(error: Error | DOMException | null): string {
  const name = error?.name;
  return name &&
    /^(?:AbortError|NetworkError|SecurityError|TypeError)$/.test(name)
    ? name
    : error
      ? "other-error"
      : "non-error";
}

export type StreamSendEvidence = {
  /** Age of the frame POST still waiting for its answer. */
  pendingPostMs: number | null;
  queuedFrames: number;
  answeredPosts: number;
  lastPostStatus: number | null;
  repeatedPosts: number;
  startupPostRequestIds?: string[];
  latestRetryPostRequestId?: string;
};

/**
 * The upstream half of both event stream modes: one POST at a time, in order.
 *
 * Every frame we send names a wanted state (subscribe from a cursor,
 * unsubscribe), so a POST without an answer may be sent again. One lost on a
 * reused connection is repeated once; one that hangs is replaced when the
 * client resends its subscriptions, which otherwise only queued behind it.
 */
class StreamFrameSender {
  private readonly outbox: string[] = [];
  private flushScheduled = false;
  private pending: {
    startedAt: number;
    cancel: (phase: string) => void;
  } | null = null;
  private answeredPosts = 0;
  private repeatedPosts = 0;
  private lastPostStatus: number | null = null;
  private readonly startupPostRequestIds: string[] = [];
  private latestRetryPostRequestId: string | undefined;

  constructor(
    private readonly streamUrl: () => string,
    /** The open stream's id, null while it is not open. */
    private readonly openStreamId: () => string | null,
    private readonly streamSignal: AbortSignal,
    private readonly onFailure: (failure: string) => void,
  ) {}

  send(data: string): void {
    this.outbox.push(data);
    if (this.pending || this.flushScheduled) {
      return;
    }
    // Reconnect queues subscriptions together. Include the first frame in
    // that batch so the rest do not wait behind its separate HTTP round trip.
    this.flushScheduled = true;
    queueMicrotask(() => {
      this.flushScheduled = false;
      nameOwnPromise(this.flush(), "event-stream-frame-flush");
    });
  }

  renewPending(): void {
    this.pending?.cancel("frame-post-renewed");
  }

  evidence(): StreamSendEvidence {
    return {
      pendingPostMs: this.pending ? Date.now() - this.pending.startedAt : null,
      queuedFrames: this.outbox.length,
      answeredPosts: this.answeredPosts,
      lastPostStatus: this.lastPostStatus,
      repeatedPosts: this.repeatedPosts,
      ...(this.startupPostRequestIds.length > 0 && {
        startupPostRequestIds: [...this.startupPostRequestIds],
      }),
      ...(this.latestRetryPostRequestId !== undefined && {
        latestRetryPostRequestId: this.latestRetryPostRequestId,
      }),
    };
  }

  private async post(
    streamId: string,
    frames: string[],
    retry: boolean,
  ): Promise<{ status: number | null; renewed: boolean }> {
    const attempt = new AbortController();
    const id = mintRequestId();
    // Each cancel is written down for this very request, with its own reason
    // (prod jHyDMS_UfjU2GcXq: nobody knew who had cancelled a frame POST).
    const cancel = (phase: string): void => {
      if (attempt.signal.aborted) {
        return;
      }
      attempt.abort();
      recordStreamAbort(attempt.signal, id, phase, null, undefined, "POST");
    };
    const stop = (): void => cancel("frame-post-stream-ended");
    this.streamSignal.addEventListener("abort", stop, { once: true });
    this.pending = { startedAt: Date.now(), cancel };
    // Trace startup and retries so a late stalled resend can be joined.
    const startup = this.answeredPosts === 0;
    if (startup) {
      this.startupPostRequestIds.push(id);
      if (this.startupPostRequestIds.length > 2) {
        this.startupPostRequestIds.shift();
      }
    } else if (retry) {
      this.latestRetryPostRequestId = id;
    }
    const status = await postStreamFrames(
      this.streamUrl(),
      streamId,
      frames,
      attempt.signal,
      startup || retry ? id : null,
    );
    this.streamSignal.removeEventListener("abort", stop);
    this.pending = null;
    return { status, renewed: status === null && attempt.signal.aborted };
  }

  private async flush(): Promise<void> {
    let streamId = this.openStreamId();
    if (this.pending || this.outbox.length === 0 || streamId === null) {
      return;
    }
    this.latestRetryPostRequestId = undefined;
    const frames = this.outbox.splice(0, MAX_EVENT_STREAM_FRAMES_PER_POST);
    let networkFailures = 0;
    let retry = false;
    let status: number | null = null;
    while (streamId !== null) {
      const result = await this.post(streamId, frames, retry);
      status = result.status;
      streamId = this.openStreamId();
      if (streamId === null) {
        return;
      }
      if (status !== null) {
        break;
      }
      if (!result.renewed && ++networkFailures > 1) {
        break;
      }
      this.repeatedPosts++;
      retry = true;
    }
    if (status === null || status < 200 || status >= 300) {
      this.onFailure(status === null ? "network" : `http-${String(status)}`);
      return;
    }
    this.answeredPosts++;
    this.lastPostStatus = status;
    nameOwnPromise(this.flush(), "event-stream-frame-flush");
  }
}

/** POST frames to a stream's sink; the HTTP status, or null on no answer. */
async function postStreamFrames(
  streamUrl: string,
  streamId: string,
  frames: string[],
  signal: AbortSignal,
  requestId: string | null,
): Promise<number | null> {
  const target = new URL(streamUrl);
  target.pathname = EVENT_STREAM_PATH;
  target.search = "";
  target.searchParams.set(EVENT_STREAM_ID_PARAM, streamId);
  if (requestId !== null) {
    target.searchParams.set("requestId", requestId);
  }
  try {
    // oxlint-disable-next-line restricted/no-raw-fetch -- realtime transport (the WebSocket's send() over HTTP), not an endpoint call
    const request = fetch(target.toString(), {
      method: "POST",
      // text/plain keeps the same-origin request free of a preflight.
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify(frames),
      credentials: "same-origin",
      cache: "no-store",
      signal,
    });
    nameOwnPromise(request, "event-stream-frame-fetch");
    const response = await request;
    if (response.body) {
      const discard = response.body.cancel();
      nameOwnPromise(discard, "event-stream-frame-response-discard");
      void discard.catch(() => undefined);
    }
    return response.status;
  } catch (error) {
    if (error instanceof Error) {
      recordStreamRequestFailure(error, target.href, "POST", null);
    }
    return null;
  }
}

// ============================================================================
// LONG-POLL MODE
// ============================================================================

/**
 * Set once a streaming `/ws/events` response never delivered its open event
 * (the page closed it while connecting, or the body ended first). Every
 * later event stream of this page polls instead: UC Browser's speed-mode
 * proxy holds a streaming body until it ends, while short complete
 * responses pass (prod kFmo4rJKgq-5Ab6F / G4sEpYjef4Bkwej8, 2026-12-18).
 */
let bufferedEventStreamSeen = false;

export function noteBufferedEventStream(): void {
  bufferedEventStreamSeen = true;
}

/** Test seam: which mode the next event stream uses, and a reset. */
export function describeEventStreamMode(): "stream" | "long-poll" {
  return bufferedEventStreamSeen ? "long-poll" : "stream";
}

export function resetEventStreamModeForTests(): void {
  bufferedEventStreamSeen = false;
}

/** A poll answer lost on the way is asked again once before giving up. */
const LONG_POLL_RETRY_DELAY_MS = 1_000;
/** Longest one poll may take: the hub's hold plus the round trip. */
const LONG_POLL_REQUEST_LIMIT_MS = LONG_POLL_HOLD_MS + 15_000;

type LongPollReadFailure =
  | "before-headers"
  | "response-body"
  | "invalid-json"
  | "invalid-body"
  | "request-limit-before-headers"
  | "request-limit-reading-body";

function longPollFailureReason(failure: number | LongPollReadFailure): string {
  return typeof failure === "number"
    ? `long-poll-http-${String(failure)}`
    : `long-poll-network:${failure}`;
}

/**
 * The same WebSocket look-alike over short complete responses: open with
 * `GET /ws/events?…&lp=1`, then poll with the highest sequence applied.
 * Frames go out by the same POST as the streaming mode.
 */
export class LongPollEventStreamSocket implements RealtimeSocket {
  private state = CONNECTING;
  private streamId: string | null = null;
  private ack = 0;
  private readonly abort = new AbortController();
  private readonly sender = new StreamFrameSender(
    () => this.url,
    () => (this.state === OPEN ? this.streamId : null),
    this.abort.signal,
    (failure) => {
      // A lost subscribe frame would leave a channel silent. Drop the stream
      // instead: the client reconnects and resubscribes every channel from
      // its cursor (404 = another node holds the stream, or it ended).
      this.abort.abort();
      recordStreamAbort(
        this.abort.signal,
        streamRequestId(this.url),
        "long-poll-post",
      );
      this.fail(`long-poll-post-${failure}`);
    },
  );
  private readonly listeners = new Map<
    "open" | "error" | "message" | "close",
    Set<(event: AnyRealtimeEvent) => void>
  >();

  constructor(private readonly url: string) {
    queueMicrotask(() => {
      nameOwnPromise(this.run(), "long-poll-read-loop");
    });
  }

  get readyState(): number {
    return this.state;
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
    listener: (event: AnyRealtimeEvent) => void,
  ): void {
    const set = this.listeners.get(type) ?? new Set();
    set.add(listener);
    this.listeners.set(type, set);
  }

  private emit(
    type: "open" | "error" | "message" | "close",
    event: Partial<AnyRealtimeEvent> = {},
  ): void {
    const full: AnyRealtimeEvent = {
      data: event.data ?? "",
      code: event.code ?? 0,
      reason: event.reason ?? "",
      wasClean: event.wasClean ?? true,
    };
    for (const listener of this.listeners.get(type) ?? []) {
      listener(full);
    }
  }

  send(data: string): void {
    if (this.state !== OPEN) {
      return;
    }
    this.sender.send(data);
  }

  renewPendingSend(): void {
    this.sender.renewPending();
  }

  sendEvidence(): StreamSendEvidence {
    return this.sender.evidence();
  }

  close(code = 1000, reason = ""): void {
    if (this.state === CLOSING || this.state === CLOSED) {
      return;
    }
    this.state = CLOSING;
    this.abort.abort();
    recordStreamAbort(
      this.abort.signal,
      streamRequestId(this.url),
      reason || "long-poll-close",
    );
    setTimeout(() => this.finish(code, reason, true), 0);
  }

  private pollUrl(): string {
    const target = new URL(this.url);
    target.search = "";
    target.searchParams.set(EVENT_STREAM_LONG_POLL_PARAM, "1");
    target.searchParams.set(EVENT_STREAM_ID_PARAM, this.streamId ?? "");
    target.searchParams.set(EVENT_STREAM_ACK_PARAM, String(this.ack));
    // The edge records each poll's outcome under its own request ID.
    target.searchParams.set("requestId", mintRequestId());
    return target.toString();
  }

  /** One request; the parsed answer, an HTTP status, or "network". */
  private async request(
    url: string,
  ): Promise<LongPollResponse | number | LongPollReadFailure> {
    const limit = new AbortController();
    const cancelled = Promise.withResolvers<LongPollReadFailure>();
    let responseStatus: number | null = null;
    const cancel = (phase: "long-poll-limit" | "long-poll-close"): void => {
      if (limit.signal.aborted) {
        return;
      }
      limit.abort();
      recordStreamAbort(
        limit.signal,
        streamRequestId(url),
        phase,
        responseStatus,
        responseStatus === null
          ? "before-headers"
          : this.streamId === null
            ? "before-open"
            : "open",
      );
      // Some fetch wrappers never settle after the signal aborts. The poll
      // still has to hand back control at its existing request limit.
      if (phase === "long-poll-limit") {
        cancelled.resolve(
          responseStatus === null
            ? "request-limit-before-headers"
            : "request-limit-reading-body",
        );
      } else {
        cancelled.resolve(
          responseStatus === null ? "before-headers" : "response-body",
        );
      }
    };
    const timer = setTimeout(
      () => cancel("long-poll-limit"),
      LONG_POLL_REQUEST_LIMIT_MS,
    );
    const stop = (): void => cancel("long-poll-close");
    this.abort.signal.addEventListener("abort", stop, { once: true });
    const read = async (): Promise<
      LongPollResponse | number | LongPollReadFailure
    > => {
      try {
        // oxlint-disable-next-line restricted/no-raw-fetch -- realtime transport (long-poll fallback of the WebSocket), not an endpoint call
        const request = fetch(url, {
          method: "GET",
          headers: { Accept: "application/json" },
          credentials: "same-origin",
          cache: "no-store",
          signal: limit.signal,
        });
        nameOwnPromise(request, "long-poll-fetch");
        const response = await request;
        if (limit.signal.aborted || !response.ok) {
          void response.body?.cancel().catch(() => undefined);
          return response.status;
        }
        responseStatus = response.status;
        const body = response.json();
        nameOwnPromise(body, "long-poll-body-read");
        const parsed = longPollResponseSchema.safeParse(await body);
        return parsed.success ? parsed.data : "invalid-body";
      } catch (error) {
        if (error instanceof Error) {
          recordStreamRequestFailure(error, url, "GET", responseStatus);
        }
        if (responseStatus === null) {
          return "before-headers";
        }
        return error instanceof SyntaxError ? "invalid-json" : "response-body";
      }
    };
    try {
      return await Promise.race([read(), cancelled.promise]);
    } finally {
      clearTimeout(timer);
      this.abort.signal.removeEventListener("abort", stop);
    }
  }

  private async run(): Promise<void> {
    if (this.state !== CONNECTING) {
      return;
    }
    const opening = new URL(this.url);
    opening.searchParams.set(EVENT_STREAM_LONG_POLL_PARAM, "1");
    const first = await this.request(opening.toString());
    if (this.state !== CONNECTING) {
      return;
    }
    if (typeof first !== "object") {
      this.fail(longPollFailureReason(first));
      return;
    }
    this.streamId = first.streamId;
    this.state = OPEN;
    this.emit("open");
    let answer: LongPollResponse | number | LongPollReadFailure = first;
    let retried = false;
    while (this.state === OPEN) {
      if (typeof answer === "object") {
        retried = false;
        if (answer.frames.length === 0 && answer.close === null) {
          // An empty answer still proves the line, like a heartbeat.
          this.emit("message", { data: WS_BROWSER_HEARTBEAT_FRAME });
        }
        this.deliver(answer);
        if (answer.close !== null) {
          this.finish(answer.close.code, answer.close.reason, true);
          return;
        }
      } else if (typeof answer === "string" && !retried) {
        // The hub keeps every unacknowledged frame: asking again is safe.
        retried = true;
        await new Promise((resolve) => {
          setTimeout(resolve, LONG_POLL_RETRY_DELAY_MS);
        });
      } else {
        this.fail(longPollFailureReason(answer));
        return;
      }
      if (this.state !== OPEN) {
        return;
      }
      answer = await this.request(this.pollUrl());
    }
  }

  private deliver(answer: LongPollResponse): void {
    for (const frame of answer.frames) {
      if (this.state !== OPEN) {
        return;
      }
      if (frame.seq <= this.ack) {
        continue; // already applied: an answer that was lost and resent
      }
      this.ack = frame.seq;
      this.emit("message", { data: frame.data });
    }
  }

  private fail(reason: string): void {
    if (this.state === CLOSING || this.state === CLOSED) {
      return;
    }
    this.emit("error");
    this.finish(ABNORMAL_CLOSE_CODE, reason, false);
  }

  private finish(code: number, reason: string, wasClean: boolean): void {
    if (this.state === CLOSED) {
      return;
    }
    this.state = CLOSED;
    this.abort.abort();
    recordStreamAbort(
      this.abort.signal,
      streamRequestId(this.url),
      reason || "event-stream-finish",
    );
    this.emit("close", { code, reason, wasClean });
  }
}

/** Streams by default, with polling for a held stream or an explicit candidate. */
export const createEventStreamSocket: EventStreamSocketFactory = (url) =>
  bufferedEventStreamSeen ||
  new URL(url).searchParams.get(EVENT_STREAM_LONG_POLL_PARAM) === "1"
    ? new LongPollEventStreamSocket(url)
    : new EventStreamSocket(url);
