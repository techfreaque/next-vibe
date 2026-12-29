/**
 * HTTP event stream: the fallback transport for a tab whose WebSocket
 * handshakes never reach us (a proxy, extension or carrier on the visitor's
 * path blocks the HTTP/1.1 Upgrade while ordinary HTTPS gets through).
 *
 * The hub answers `GET /ws/events` with `text/event-stream` and writes the
 * exact frame strings a socket would receive, one per `data:` line. The page
 * sends its subscribe/unsubscribe frames as `POST /ws/events?streamId=…`.
 * Same identity, channel keys, authorization and payloads as `/ws`.
 *
 * Shared by the hub (server/) and the browser client (client/): wire names,
 * the SSE encoder and an incremental SSE parser.
 */

import { z } from "zod";

/** Path of the stream (GET) and of its frame sink (POST). */
export const EVENT_STREAM_PATH = "/ws/events";

/** Query parameter that names the stream a POST belongs to. */
export const EVENT_STREAM_ID_PARAM = "streamId";

/**
 * The page's question whether the hub answers at all (client/line-check.ts):
 * a poll of a stream with this name, which never exists. With the request id
 * of the page's connection the hub also says how long ago it last heard from
 * that connection, when this node holds it.
 */
export const LINE_CHECK_STREAM_ID = "line-check";
export const LINE_CHECK_CONNECTION_PARAM = "connection";
/** Id of a request of the page: the hub says whether it reached this node. */
export const LINE_CHECK_REQUEST_PARAM = "request";

/** "begun": its headers are here, the rest of its upload is not yet. */
export const RequestArrival = z.enum(["no", "begun", "whole"]);
export type RequestArrival = z.infer<typeof RequestArrival>;

export const lineCheckAnswerSchema = z.object({
  error: z.literal("unknown-stream"),
  heardMsAgo: z.number().nonnegative().optional(),
  requestArrived: RequestArrival.optional(),
});
export type LineCheckAnswer = z.infer<typeof lineCheckAnswerSchema>;

/** SSE event that opens the stream and hands out its id. */
export const EVENT_STREAM_OPEN_EVENT = "open";
/** SSE event that carries the close code and reason before the body ends. */
export const EVENT_STREAM_CLOSE_EVENT = "close";

/**
 * Long-poll mode of the same stream, for a path that buffers a streaming
 * response until it ends (UC Browser's speed-mode proxy, prod kFmo4rJKgq-5Ab6F
 * / G4sEpYjef4Bkwej8 2026-12-18: the open event never arrived within the
 * page's 15 s deadline, short complete responses passed). `GET /ws/events`
 * with `lp=1` opens a stream and answers at once; `lp=1&streamId=…&ack=N`
 * waits up to LONG_POLL_HOLD_MS for frames after sequence N. The hub keeps
 * unacknowledged frames, so a lost poll response loses nothing.
 */
export const EVENT_STREAM_LONG_POLL_PARAM = "lp";
/** Highest frame sequence the page has applied (long-poll mode). */
export const EVENT_STREAM_ACK_PARAM = "ack";
/** How long one poll waits for a frame before answering empty. */
export const LONG_POLL_HOLD_MS = 10_000;
/** A long-poll stream with no poll for this long has lost its page. */
export const LONG_POLL_IDLE_MS = 35_000;

/** Frames one POST may carry (a reconnect resubscribes every channel). */
export const MAX_EVENT_STREAM_FRAMES_PER_POST = 64;

/** Answer of the frame sink when this node holds no such stream. */
export const EVENT_STREAM_UNKNOWN = "unknown-stream";

/**
 * Comment written first. Some buffering proxies and antivirus filters hold
 * a response until a few KB arrived; 2 KB gets the open event through them.
 */
export const EVENT_STREAM_PADDING = `:${" ".repeat(2048)}\n\n`;

const openPayloadSchema = z.object({
  streamId: z.string().regex(/^[A-Za-z0-9_-]{16,128}$/),
});

const closePayloadSchema = z.object({
  code: z.number().int().min(1000).max(4999),
  reason: z.string().max(200),
});

export const eventStreamPostBodySchema = z
  .array(z.string().min(1))
  .min(1)
  .max(MAX_EVENT_STREAM_FRAMES_PER_POST);

export const longPollResponseSchema = z.object({
  streamId: z.string().regex(/^[A-Za-z0-9_-]{16,128}$/),
  frames: z.array(
    z.object({ seq: z.number().int().positive(), data: z.string() }),
  ),
  close: closePayloadSchema.nullable(),
});

export type LongPollResponse = z.infer<typeof longPollResponseSchema>;

export type EventStreamOpenPayload = z.infer<typeof openPayloadSchema>;
export type EventStreamClosePayload = z.infer<typeof closePayloadSchema>;

/**
 * One SSE event. A frame string never contains a raw newline (JSON escapes
 * them), but split anyway so a multi-line value still round-trips.
 */
export function encodeEventStreamEvent(data: string, event?: string): string {
  const lines = data.split("\n").map((line) => `data: ${line}`);
  return `${event ? `event: ${event}\n` : ""}${lines.join("\n")}\n\n`;
}

export function encodeEventStreamOpen(payload: EventStreamOpenPayload): string {
  return encodeEventStreamEvent(
    JSON.stringify(payload),
    EVENT_STREAM_OPEN_EVENT,
  );
}

export function encodeEventStreamClose(
  payload: EventStreamClosePayload,
): string {
  return encodeEventStreamEvent(
    JSON.stringify({
      code: payload.code,
      reason: payload.reason.slice(0, 200),
    }),
    EVENT_STREAM_CLOSE_EVENT,
  );
}

export function parseEventStreamOpen(
  raw: string,
): EventStreamOpenPayload | null {
  try {
    const result = openPayloadSchema.safeParse(JSON.parse(raw));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

export function parseEventStreamClose(
  raw: string,
): EventStreamClosePayload | null {
  try {
    const result = closePayloadSchema.safeParse(JSON.parse(raw));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

export interface ParsedEventStreamEvent {
  /** "message" when the event names no type (the default SSE type). */
  event: string;
  data: string;
}

/**
 * Index of the next complete line break, or -1. A lone "\r" at the end of
 * the buffer may be the first half of "\r\n": wait for the next chunk.
 */
function nextLineBreak(buffer: string): number {
  const index = buffer.search(/[\r\n]/);
  if (index === -1) {
    return -1;
  }
  return buffer[index] === "\r" && index === buffer.length - 1 ? -1 : index;
}

/**
 * Incremental SSE parser (WHATWG "event stream interpretation", the subset
 * the hub writes: `event`, `data`, comments). Feed decoded text chunks; each
 * call returns the events completed by that chunk.
 */
export function createEventStreamParser(): (
  chunk: string,
) => ParsedEventStreamEvent[] {
  let buffer = "";
  let eventName = "";
  let dataLines: string[] = [];
  return (chunk) => {
    buffer += chunk;
    const events: ParsedEventStreamEvent[] = [];
    let newline = nextLineBreak(buffer);
    while (newline !== -1) {
      const line = buffer.slice(0, newline);
      const width =
        buffer[newline] === "\r" && buffer[newline + 1] === "\n" ? 2 : 1;
      buffer = buffer.slice(newline + width);
      if (line === "") {
        if (dataLines.length > 0) {
          events.push({
            event: eventName || "message",
            data: dataLines.join("\n"),
          });
        }
        eventName = "";
        dataLines = [];
      } else if (!line.startsWith(":")) {
        const colon = line.indexOf(":");
        const field = colon === -1 ? line : line.slice(0, colon);
        let value = colon === -1 ? "" : line.slice(colon + 1);
        if (value.startsWith(" ")) {
          value = value.slice(1);
        }
        if (field === "data") {
          dataLines.push(value);
        } else if (field === "event") {
          eventName = value;
        }
      }
      newline = nextLineBreak(buffer);
    }
    return events;
  };
}

export type EventStreamPostParseFailureReason =
  | "truncated"
  | "json-parse"
  | "schema";

export type EventStreamPostParseResult =
  | { ok: true; frames: string[] }
  | {
      ok: false;
      reason: EventStreamPostParseFailureReason;
      receivedBytes: number;
      schemaIssue: string | null;
    };

/**
 * Parse a `POST /ws/events` body and classify why it failed so server logs
 * distinguish a mid-body client abort (`truncated`) from invalid JSON or a
 * schema violation without logging payload contents.
 */
export function parseEventStreamPostBody(
  text: string,
  declaredLength: number | null,
): EventStreamPostParseResult {
  const receivedBytes = new TextEncoder().encode(text).byteLength;
  let parsed: ReturnType<typeof eventStreamPostBodySchema.safeParse>;
  try {
    parsed = eventStreamPostBodySchema.safeParse(JSON.parse(text));
  } catch {
    const truncated =
      declaredLength !== null &&
      declaredLength > 0 &&
      receivedBytes < declaredLength;
    return {
      ok: false,
      reason: truncated ? "truncated" : "json-parse",
      receivedBytes,
      schemaIssue: null,
    };
  }
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return {
      ok: false,
      reason: "schema",
      receivedBytes,
      schemaIssue: firstIssue?.code ?? null,
    };
  }
  return { ok: true, frames: parsed.data };
}

const BODY_READ_ABORT_PATTERN =
  /abort|connection closed|econnreset|socket closed|stream closed|unexpected eof/i;

/**
 * True when `req.text()` failed because the client closed or aborted the
 * `POST /ws/events` request before the body finished arriving.
 */
export function isEventStreamBodyReadAbort(
  signalAborted: boolean,
  errorMessage: string,
): boolean {
  return signalAborted || BODY_READ_ABORT_PATTERN.test(errorMessage);
}
