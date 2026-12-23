import { describe, expect, it } from "bun:test";

import {
  createEventStreamParser,
  encodeEventStreamClose,
  encodeEventStreamEvent,
  encodeEventStreamOpen,
  EVENT_STREAM_PADDING,
  eventStreamPostBodySchema,
  isEventStreamBodyReadAbort,
  MAX_EVENT_STREAM_FRAMES_PER_POST,
  parseEventStreamClose,
  parseEventStreamOpen,
  parseEventStreamPostBody,
} from "./event-stream";

describe("event stream wire", () => {
  it("round-trips open, frames and close through chunk boundaries", () => {
    const frame = '{"channel":"ws-a","event":"__event__","data":{},"seq":3}';
    const wire =
      EVENT_STREAM_PADDING +
      encodeEventStreamOpen({ streamId: "abcdefghijklmnop_-123" }) +
      encodeEventStreamEvent(frame) +
      encodeEventStreamEvent("line one\nline two") +
      encodeEventStreamClose({ code: 1012, reason: "server-draining" });
    const parse = createEventStreamParser();
    const events = [];
    // One character at a time: every split point must work.
    for (const char of wire) {
      events.push(...parse(char));
    }
    expect(events).toEqual([
      { event: "open", data: '{"streamId":"abcdefghijklmnop_-123"}' },
      { event: "message", data: frame },
      { event: "message", data: "line one\nline two" },
      { event: "close", data: '{"code":1012,"reason":"server-draining"}' },
    ]);
    expect(parseEventStreamOpen(events[0]?.data ?? "")).toEqual({
      streamId: "abcdefghijklmnop_-123",
    });
    expect(parseEventStreamClose(events[3]?.data ?? "")).toEqual({
      code: 1012,
      reason: "server-draining",
    });
  });

  it("accepts CRLF line breaks split across chunks", () => {
    const parse = createEventStreamParser();
    expect(parse("event: close\r")).toEqual([]);
    expect(parse('\ndata: {"code":1000,"reason":""}\r')).toEqual([]);
    expect(parse("\n\r\n")).toEqual([
      { event: "close", data: '{"code":1000,"reason":""}' },
    ]);
  });

  it("rejects malformed control payloads and oversized frame posts", () => {
    expect(parseEventStreamOpen('{"streamId":"short"}')).toBeNull();
    expect(parseEventStreamOpen("not json")).toBeNull();
    expect(parseEventStreamClose('{"code":99,"reason":""}')).toBeNull();
    expect(eventStreamPostBodySchema.safeParse([]).success).toBe(false);
    expect(
      eventStreamPostBodySchema.safeParse(
        Array.from({ length: MAX_EVENT_STREAM_FRAMES_PER_POST + 1 }, () => "x"),
      ).success,
    ).toBe(false);
    expect(eventStreamPostBodySchema.safeParse(["{}"]).success).toBe(true);
  });

  it("classifies truncated, non-JSON, and schema-invalid event stream frame posts", () => {
    expect(parseEventStreamPostBody('["{}"]', 6)).toEqual({
      ok: true,
      frames: ["{}"],
    });
    expect(parseEventStreamPostBody('["{\\"channel\\":', 2520)).toEqual({
      ok: false,
      reason: "truncated",
      receivedBytes: 15,
      schemaIssue: null,
    });
    expect(parseEventStreamPostBody("not json", 8)).toEqual({
      ok: false,
      reason: "json-parse",
      receivedBytes: 8,
      schemaIssue: null,
    });
    expect(parseEventStreamPostBody("[]", 2)).toEqual({
      ok: false,
      reason: "schema",
      receivedBytes: 2,
      schemaIssue: "too_small",
    });
  });

  it("distinguishes client-aborted body reads from unexpected body-read failures", () => {
    expect(isEventStreamBodyReadAbort(true, "")).toBe(true);
    expect(isEventStreamBodyReadAbort(false, "Connection closed")).toBe(true);
    expect(isEventStreamBodyReadAbort(false, "The operation was aborted")).toBe(
      true,
    );
    expect(isEventStreamBodyReadAbort(false, "read ECONNRESET")).toBe(true);
    expect(
      isEventStreamBodyReadAbort(false, "Invalid UTF-8 byte sequence"),
    ).toBe(false);
  });
});
