import { describe, expect, it } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import sharp from "sharp";

import {
  compactImageForVision,
  VISION_IMAGE_COMPACT_THRESHOLD_BYTES,
  VISION_IMAGE_MAX_EDGE_PX,
} from "./compact-vision-image";

const logger = createEndpointLogger(false, defaultLocale);

describe("compactImageForVision", () => {
  it("skips small images at or below the threshold", async () => {
    const small = await sharp({
      create: {
        width: 128,
        height: 128,
        channels: 3,
        background: { r: 20, g: 80, b: 160 },
      },
    })
      .png()
      .toBuffer();
    expect(small.byteLength).toBeLessThan(VISION_IMAGE_COMPACT_THRESHOLD_BYTES);
    const result = await compactImageForVision(small, "image/png", logger);
    expect(result.compacted).toBe(false);
    expect(result.bytes).toBe(small);
    expect(result.mimeType).toBe("image/png");
  });

  it("downscales oversized noisy opaque PNGs to <= 2048px JPEG well below original size", async () => {
    // High-entropy 3200x2400 uncompressed RGB PNG (> 1 MiB).
    const width = 3200;
    const height = 2400;
    const pixels = Buffer.alloc(width * height * 3);
    for (let i = 0; i < pixels.length; i += 3) {
      pixels[i] = (i * 13) & 0xff;
      pixels[i + 1] = (i * 29) & 0xff;
      pixels[i + 2] = (i * 47) & 0xff;
    }
    const largePng = await sharp(pixels, {
      raw: { width, height, channels: 3 },
    })
      .png({ compressionLevel: 0 })
      .toBuffer();
    expect(largePng.byteLength).toBeGreaterThan(
      VISION_IMAGE_COMPACT_THRESHOLD_BYTES,
    );

    const result = await compactImageForVision(largePng, "image/png", logger);
    expect(result.compacted).toBe(true);
    expect(result.mimeType).toBe("image/jpeg");
    expect(result.bytes.byteLength).toBeLessThan(largePng.byteLength);
    const outMeta = await sharp(result.bytes).metadata();
    expect(outMeta.width).toBeLessThanOrEqual(VISION_IMAGE_MAX_EDGE_PX);
    expect(outMeta.height).toBeLessThanOrEqual(VISION_IMAGE_MAX_EDGE_PX);

    // The next step or turn that sends the same photo reuses the result.
    const again = await compactImageForVision(
      Buffer.from(largePng),
      "image/png",
      logger,
    );
    expect(again.bytes).toBe(result.bytes);
  });

  it("never alters GIF or SVG payloads even above the size threshold", async () => {
    const fakeGif = Buffer.alloc(VISION_IMAGE_COMPACT_THRESHOLD_BYTES + 1024, 1);
    const result = await compactImageForVision(fakeGif, "image/gif", logger);
    expect(result.compacted).toBe(false);
    expect(result.bytes).toBe(fakeGif);
  });
});
