import { describe, expect, it } from "bun:test";

import {
  isJsonObject,
  isNullishNumber,
  isNullishString,
  isOptionalString,
  parseJsonObject,
  sseEventData,
  SseEventDecoder,
} from "./sse-events";

describe("sse-events JSON structural helpers", () => {
  it("parses valid JSON objects and strips __proto__", () => {
    const parsed = parseJsonObject(
      '{"id":"c1","__proto__":{"polluted":true},"nested":{"ok":1}}',
    );
    expect(parsed).not.toBeNull();
    expect(parsed?.["id"]).toBe("c1");
    expect(Object.hasOwn(parsed ?? {}, "__proto__")).toBe(false);
    expect(Object.hasOwn(Object.prototype, "polluted")).toBe(false);
  });

  it("rejects non-objects and malformed JSON", () => {
    expect(parseJsonObject("[]")).toBeNull();
    expect(parseJsonObject('"str"')).toBeNull();
    expect(parseJsonObject("123")).toBeNull();
    expect(parseJsonObject("null")).toBeNull();
    expect(parseJsonObject("{bad")).toBeNull();
  });

  it("validates primitive guards accurately", () => {
    expect(isJsonObject({ a: 1 })).toBe(true);
    expect(isJsonObject([])).toBe(false);
    expect(isJsonObject(null)).toBe(false);
    expect(isJsonObject("x")).toBe(false);

    expect(isNullishString(undefined)).toBe(true);
    expect(isNullishString(null)).toBe(true);
    expect(isNullishString("ok")).toBe(true);
    expect(isNullishString(42)).toBe(false);

    expect(isNullishNumber(undefined)).toBe(true);
    expect(isNullishNumber(null)).toBe(true);
    expect(isNullishNumber(0)).toBe(true);
    expect(isNullishNumber(Number.NaN)).toBe(false);
    expect(isNullishNumber("0")).toBe(false);

    expect(isOptionalString(undefined)).toBe(true);
    expect(isOptionalString("ok")).toBe(true);
    expect(isOptionalString(null)).toBe(false);
    expect(isOptionalString(1)).toBe(false);
  });

  it("decodes SSE events across chunks and extracts data lines", () => {
    const decoder = new SseEventDecoder();
    const enc = new TextEncoder();
    const first = [...decoder.read(enc.encode('data: {"a":1}\r\n\r\ndata: '))];
    const second = [...decoder.read(enc.encode("[DONE]"))];
    const flushed = [...decoder.read()];
    expect(first).toEqual(['data: {"a":1}\n\n']);
    expect(second).toEqual([]);
    expect(flushed).toEqual(["data: [DONE]\n\n"]);
    expect(sseEventData(first[0] ?? "")).toBe('{"a":1}');
    expect(sseEventData(flushed[0] ?? "")).toBe("[DONE]");
  });
});
