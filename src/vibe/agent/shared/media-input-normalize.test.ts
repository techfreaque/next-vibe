import { describe, expect, it } from "bun:test";
import { createEndpointLogger } from "next-vibe/logger/server";
import sharp from "sharp";

import {
  normalizeReferenceImageSource,
  PROVIDER_REFERENCE_MAX_BYTES,
  PROVIDER_REFERENCE_MAX_SIDE,
} from "./media-input-normalize";

const logger = createEndpointLogger(false, "en-US");

async function solidPng(width: number, height: number): Promise<Buffer> {
  return await sharp({
    create: {
      width,
      height,
      channels: 4,
      background: { r: 40, g: 120, b: 200, alpha: 0.5 },
    },
  })
    .png()
    .toBuffer();
}

async function noisyPng(width: number, height: number): Promise<Buffer> {
  // High-entropy RGBA pixels produce an uncompressed PNG well above 1.5 MB.
  const raw = Buffer.alloc(width * height * 3);
  let seed = 0x1234_5678;
  for (let i = 0; i < raw.length; i++) {
    seed = (seed * 1_664_525 + 1_013_904_223) >>> 0;
    raw[i] = seed >>> 24;
  }
  return await sharp(raw, { raw: { width, height, channels: 3 } })
    .png({ compressionLevel: 0 })
    .toBuffer();
}

describe("normalizeReferenceImageSource", () => {
  it("passes small images through untouched", async () => {
    const png = await solidPng(512, 256);
    const source = {
      kind: "bytes" as const,
      mimeType: "image/png",
      data: png,
    };
    const result = await normalizeReferenceImageSource(source, logger);
    expect(result.normalized).toBe(false);
    expect(result.source).toBe(source);
    expect(result.dimensions).toEqual({ width: 512, height: 256 });
  });

  it("downscales images wider than PROVIDER_REFERENCE_MAX_SIDE while preserving aspect ratio", async () => {
    const png = await solidPng(3200, 1600);
    const result = await normalizeReferenceImageSource(
      { kind: "bytes", mimeType: "image/png", data: png },
      logger,
    );
    expect(result.normalized).toBe(true);
    expect(result.source.kind).toBe("bytes");
    if (result.source.kind !== "bytes") {
      expect.unreachable("expected bytes source");
    }
    expect(result.source.mimeType).toBe("image/jpeg");
    expect(result.dimensions).toEqual({
      width: PROVIDER_REFERENCE_MAX_SIDE,
      height: 1024,
    });
    expect(result.bytes?.byteLength ?? 0).toBeLessThan(
      PROVIDER_REFERENCE_MAX_BYTES,
    );
  });

  it("re-encodes oversized-byte PNGs under the side limit as compact JPEG", async () => {
    const bigPng = await noisyPng(900, 900);
    expect(bigPng.byteLength).toBeGreaterThan(PROVIDER_REFERENCE_MAX_BYTES);
    const result = await normalizeReferenceImageSource(
      {
        kind: "inline",
        mimeType: "image/png",
        data: bigPng.toString("base64"),
        url: `data:image/png;base64,${bigPng.toString("base64")}`,
      },
      logger,
    );
    expect(result.normalized).toBe(true);
    expect(result.source.kind).toBe("bytes");
    if (result.source.kind !== "bytes") {
      expect.unreachable("expected bytes source");
    }
    expect(result.source.mimeType).toBe("image/jpeg");
    expect(result.dimensions).toEqual({ width: 900, height: 900 });
    expect(result.source.data.byteLength).toBeLessThan(
      PROVIDER_REFERENCE_MAX_BYTES,
    );
  });

  it("leaves remote URLs, non-image media, and undecodable bytes unchanged", async () => {
    const remote = {
      kind: "remote" as const,
      url: "https://example.com/photo.png",
    };
    expect((await normalizeReferenceImageSource(remote, logger)).source).toBe(
      remote,
    );

    const video = {
      kind: "bytes" as const,
      mimeType: "video/mp4",
      data: Buffer.from("mp4"),
    };
    expect((await normalizeReferenceImageSource(video, logger)).source).toBe(
      video,
    );

    const corrupt = {
      kind: "bytes" as const,
      mimeType: "image/png",
      data: Buffer.from("not-a-real-png"),
    };
    const corruptResult = await normalizeReferenceImageSource(corrupt, logger);
    expect(corruptResult.normalized).toBe(false);
    expect(corruptResult.source).toBe(corrupt);
  });
});
