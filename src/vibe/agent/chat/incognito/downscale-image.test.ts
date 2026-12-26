import { describe, expect, it } from "bun:test";

import {
  downscaleIncognitoImage,
  fitWithinLongEdge,
  isAnimatedImage,
  INCOGNITO_IMAGE_MAX_EDGE_PX,
  resizableImageMimeType,
} from "./downscale-image";

describe("fitWithinLongEdge", () => {
  it("scales a phone photo to the model-size long edge", () => {
    expect(fitWithinLongEdge(4032, 3024)).toEqual({
      width: INCOGNITO_IMAGE_MAX_EDGE_PX,
      height: 1536,
    });
    expect(fitWithinLongEdge(3024, 4032)).toEqual({
      width: 1536,
      height: INCOGNITO_IMAGE_MAX_EDGE_PX,
    });
  });

  it("keeps images that already fit and rejects unusable sizes", () => {
    expect(fitWithinLongEdge(2048, 1000)).toBeNull();
    expect(fitWithinLongEdge(800, 600)).toBeNull();
    expect(fitWithinLongEdge(0, 600)).toBeNull();
  });

  it("never rounds a very thin image to zero", () => {
    expect(fitWithinLongEdge(100_000, 2)).toEqual({
      width: INCOGNITO_IMAGE_MAX_EDGE_PX,
      height: 1,
    });
  });
});

describe("resizableImageMimeType", () => {
  it("re-encodes raster photos in their own format", () => {
    expect(resizableImageMimeType("image/jpg")).toBe("image/jpeg");
    expect(resizableImageMimeType("IMAGE/PNG")).toBe("image/png");
    expect(resizableImageMimeType("image/webp")).toBe("image/webp");
  });

  it("leaves animations, vectors and documents untouched", () => {
    expect(resizableImageMimeType("image/gif")).toBeNull();
    expect(resizableImageMimeType("image/svg+xml")).toBeNull();
    expect(resizableImageMimeType("application/pdf")).toBeNull();
  });
});

describe("downscaleIncognitoImage", () => {
  it("keeps the original where no canvas exists (server, tests)", async () => {
    const file = new File([new Uint8Array(16)], "photo.jpg", {
      type: "image/jpeg",
    });
    expect(await downscaleIncognitoImage(file)).toBeNull();
  });
});

describe("isAnimatedImage", () => {
  const ascii = (text: string): number[] => [...text].map((c) => c.charCodeAt(0));
  const pngChunk = (type: string, data: number[]): number[] => [
    0,
    0,
    0,
    data.length,
    ...ascii(type),
    ...data,
    ...[0, 0, 0, 0],
  ];
  const png = (...chunks: number[][]): Blob =>
    new Blob([
      new Uint8Array([
        ...[0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
        ...chunks.flat(),
      ]),
    ]);
  const webp = (chunk: string, flags: number): Blob =>
    new Blob([
      new Uint8Array([
        ...ascii("RIFF"),
        ...[0, 0, 0, 0],
        ...ascii("WEBP"),
        ...ascii(chunk),
        ...[10, 0, 0, 0],
        flags,
      ]),
    ]);

  it("finds an APNG by its acTL chunk before the image data", async () => {
    const header = pngChunk("IHDR", Array<number>(13).fill(1));
    const data = pngChunk("IDAT", [1, 2, 3]);
    const animation = pngChunk("acTL", Array<number>(8).fill(0));
    expect(await isAnimatedImage(png(header, animation, data))).toBe(true);
    expect(await isAnimatedImage(png(header, data))).toBe(false);
    expect(await isAnimatedImage(png(header))).toBe(false);
  });

  it("reads the WebP animation flag, not the alpha flag", async () => {
    expect(await isAnimatedImage(webp("VP8X", 0x02))).toBe(true);
    expect(await isAnimatedImage(webp("VP8X", 0x10))).toBe(false);
    expect(await isAnimatedImage(webp("VP8 ", 0x02))).toBe(false);
  });

  it("treats a JPEG and an empty file as still", async () => {
    expect(
      await isAnimatedImage(new Blob([new Uint8Array([0xff, 0xd8, 0xff])])),
    ).toBe(false);
    expect(await isAnimatedImage(new Blob([]))).toBe(false);
  });
});
