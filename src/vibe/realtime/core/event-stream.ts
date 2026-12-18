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

/** SSE event that opens the stream and hands out its id. */
export const EVENT_STREAM_OPEN_EVENT = "open";
/** SSE event that carries the close code and reason before the body ends. */
export const EVENT_STREAM_CLOSE_EVENT = "close";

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
