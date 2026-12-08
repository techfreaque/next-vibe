import { describe, expect, it } from "bun:test";

import {
  downscaleIncognitoImage,
  fitWithinLongEdge,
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
