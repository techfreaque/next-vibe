/**
 * Media billing gate: only real bytes count as a delivered generation. A 200
 * with an empty body, a 4xx/5xx download or an empty data URI must never be
 * billed (image, video, music, TTS and streaming TTS all use these checks).
 */

import { describe, expect, it } from "bun:test";

import { dataUriPayloadBytes, isDeliveredMediaUrl, readDeliveredMedia } from "./delivered-media";

describe("readDeliveredMedia", () => {
  it("delivers a 200 with bytes", async () => {
    const download = await readDeliveredMedia(
      new Response(new Uint8Array([0x89, 0x50, 0x4e, 0x47]), { status: 200 }),
    );
    expect(download.delivered).toBe(true);
    if (download.delivered) {
      expect(download.buffer.byteLength).toBe(4);
    }
  });

  it("rejects a 200 with an empty body", async () => {
    const download = await readDeliveredMedia(new Response(new Uint8Array(0), { status: 200 }));
    expect(download).toEqual({ delivered: false, reason: "empty", status: 200 });
  });

  it("rejects an HTTP error even when it has a body", async () => {
    const download = await readDeliveredMedia(new Response('{"error":"expired"}', { status: 404 }));
    expect(download).toEqual({
      delivered: false,
      reason: "httpStatus",
      status: 404,
    });
  });
});

describe("dataUriPayloadBytes", () => {
  it("returns null for a regular URL", () => {
    expect(dataUriPayloadBytes("https://cdn.example/a.mp3")).toBeNull();
  });

  it("decodes base64 payload size", () => {
    expect(dataUriPayloadBytes("data:audio/mpeg;base64,AAEC")).toBe(3);
  });

  it("counts an empty or comma-less data URI as 0 bytes", () => {
    expect(dataUriPayloadBytes("data:audio/mpeg;base64,")).toBe(0);
    expect(dataUriPayloadBytes("data:audio/mpeg")).toBe(0);
  });
});

describe("isDeliveredMediaUrl", () => {
  it("accepts a URL or a non-empty data URI", () => {
    expect(isDeliveredMediaUrl("https://cdn.example/a.mp3")).toBe(true);
    expect(isDeliveredMediaUrl("data:audio/mpeg;base64,AAEC")).toBe(true);
  });

  it("rejects missing, blank and empty-payload results", () => {
    expect(isDeliveredMediaUrl(null)).toBe(false);
    expect(isDeliveredMediaUrl(undefined)).toBe(false);
    expect(isDeliveredMediaUrl("  ")).toBe(false);
    expect(isDeliveredMediaUrl("data:audio/mpeg;base64,")).toBe(false);
  });
});
