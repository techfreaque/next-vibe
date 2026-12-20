import { describe, expect, it } from "bun:test";

import { LineFrameBuffer } from "./line-frame-buffer";

describe("LineFrameBuffer", () => {
  it("frames lines split across chunks and multiple lines in a single chunk", () => {
    const buffer = new LineFrameBuffer();
    buffer.push('{"type":"ready"');
    expect(buffer.shiftLine()).toBeUndefined();
    expect(buffer.bufferedBytes).toBe(15);

    buffer.push(',"bootMs":12}\n{"type":"phase"}\npartial');
    expect(buffer.shiftLine()).toBe('{"type":"ready","bootMs":12}');
    expect(buffer.shiftLine()).toBe('{"type":"phase"}');
    expect(buffer.shiftLine()).toBeUndefined();
    expect(buffer.bufferedBytes).toBe(7);

    buffer.push("-end\n");
    expect(buffer.shiftLine()).toBe("partial-end");
    expect(buffer.bufferedBytes).toBe(0);
  });

  it("tracks exact UTF-8 byte length for multibyte incomplete lines", () => {
    const buffer = new LineFrameBuffer();
    buffer.push("héllo");
    expect(buffer.bufferedBytes).toBe(Buffer.byteLength("héllo"));
    buffer.push(" 🚀");
    expect(buffer.bufferedBytes).toBe(Buffer.byteLength("héllo 🚀"));
    buffer.push("\n");
    expect(buffer.shiftLine()).toBe("héllo 🚀");
    expect(buffer.bufferedBytes).toBe(0);
  });

  it("handles empty lines and clear()", () => {
    const buffer = new LineFrameBuffer();
    buffer.push("\n\nabc");
    expect(buffer.shiftLine()).toBe("");
    expect(buffer.shiftLine()).toBe("");
    expect(buffer.bufferedBytes).toBe(3);

    buffer.clear();
    expect(buffer.shiftLine()).toBeUndefined();
    expect(buffer.bufferedBytes).toBe(0);
  });

  it("frames a 32 MB line across 512 chunks in linear time without quadratic copies", () => {
    const buffer = new LineFrameBuffer();
    const chunk = "a".repeat(64 * 1024);
    const chunkCount = 512;
    const startedAt = performance.now();
    for (let i = 0; i < chunkCount; i++) {
      buffer.push(chunk);
    }
    expect(buffer.shiftLine()).toBeUndefined();
    expect(buffer.bufferedBytes).toBe(chunk.length * chunkCount);

    buffer.push("\n");
    const line = buffer.shiftLine();
    const elapsedMs = performance.now() - startedAt;

    expect(line?.length).toBe(chunk.length * chunkCount);
    expect(buffer.bufferedBytes).toBe(0);
    // O(N^2) string flattening takes several seconds here; O(N) is < 50 ms.
    expect(elapsedMs).toBeLessThan(500);
  });
});
