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

import {
  createEventStreamParser,
  EVENT_STREAM_CLOSE_EVENT,
  EVENT_STREAM_ID_PARAM,
  EVENT_STREAM_OPEN_EVENT,
  EVENT_STREAM_PATH,
  MAX_EVENT_STREAM_FRAMES_PER_POST,
  parseEventStreamClose,
  parseEventStreamOpen,
} from "../core/event-stream";

const CONNECTING = 0;
const OPEN = 1;
const CLOSING = 2;
const CLOSED = 3;

/** Browser close code for a connection that ended without a close frame. */
const ABNORMAL_CLOSE_CODE = 1006;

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
  private streamId: string | null = null;
  private readonly abort = new AbortController();
  private readonly outbox: string[] = [];
  private posting = false;
  /** One set per event type; every listener gets the full event shape. */
  private readonly listeners = new Map<
    "open" | "error" | "message" | "close",
    Set<(event: AnyRealtimeEvent) => void>
  >();

  constructor(private readonly url: string) {
    // Listeners attach right after construction, like on a WebSocket.
    queueMicrotask(() => {
      void this.read();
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
    this.outbox.push(data);
    void this.flush();
  }

  close(code = 1000, reason = ""): void {
    if (this.state === CLOSING || this.state === CLOSED) {
      return;
    }
    this.state = CLOSING;
    this.abort.abort();
    // A WebSocket reports its own close() asynchronously too.
    setTimeout(() => this.finish(code, reason, true), 0);
  }

  private async read(): Promise<void> {
    if (this.state !== CONNECTING) {
      return;
    }
    let response: Response;
    try {
      // oxlint-disable-next-line restricted/no-raw-fetch -- realtime transport (the WebSocket's HTTP fallback), not an endpoint call
      response = await fetch(this.url, {
        method: "GET",
        headers: { Accept: "text/event-stream" },
        credentials: "same-origin",
        cache: "no-store",
        signal: this.abort.signal,
      });
    } catch {
      this.fail("event-stream-network");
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
    const decoder = new TextDecoder();
    const parse = createEventStreamParser();
    let closeFrame: { code: number; reason: string } | null = null;
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) {
          break;
        }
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
    } catch {
      if (this.state === CLOSING || this.state === CLOSED) {
        return; // our own close() aborted the read
      }
    }
    if (this.state === CLOSING || this.state === CLOSED) {
      return;
    }
    if (closeFrame) {
      this.finish(closeFrame.code, closeFrame.reason, true);
      return;
    }
    this.fail(
      this.state === OPEN ? "event-stream-ended" : "event-stream-no-open",
    );
  }

  /** POST queued frames one request at a time, in order. */
  private async flush(): Promise<void> {
    if (this.posting || this.outbox.length === 0 || this.streamId === null) {
      return;
    }
    this.posting = true;
    const frames = this.outbox.splice(0, MAX_EVENT_STREAM_FRAMES_PER_POST);
    const target = new URL(this.url);
    target.pathname = EVENT_STREAM_PATH;
    target.search = "";
    target.searchParams.set(EVENT_STREAM_ID_PARAM, this.streamId);
    let status: number | null = null;
    try {
      // oxlint-disable-next-line restricted/no-raw-fetch -- realtime transport (the WebSocket's send() over HTTP), not an endpoint call
      const response = await fetch(target.toString(), {
        method: "POST",
        // text/plain keeps the same-origin request free of a preflight.
        headers: { "Content-Type": "text/plain;charset=UTF-8" },
        body: JSON.stringify(frames),
        credentials: "same-origin",
        cache: "no-store",
        signal: this.abort.signal,
      });
      status = response.status;
      void response.body?.cancel().catch(() => undefined);
    } catch {
      status = null;
    }
    this.posting = false;
    if (this.state !== OPEN) {
      return;
    }
    if (status === null || status < 200 || status >= 300) {
      // A lost subscribe frame would leave a channel silent. Drop the stream
      // instead: the client reconnects and resubscribes every channel from
      // its cursor (404 = another node holds the stream, or it ended).
      this.abort.abort();
      this.fail(
        status === null
          ? "event-stream-post-network"
          : `event-stream-post-http-${String(status)}`,
      );
      return;
    }
    void this.flush();
  }

  private fail(reason: string): void {
    if (this.state === CLOSED) {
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
    this.emit("close", { code, reason, wasClean });
  }
}

export const createEventStreamSocket: EventStreamSocketFactory = (url) =>
  new EventStreamSocket(url);
