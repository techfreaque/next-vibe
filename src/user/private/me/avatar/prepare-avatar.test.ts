import { afterEach, describe, expect, it, mock } from "bun:test";

import { AVATAR_MAX_BYTES, prepareAvatarFile } from "./prepare-avatar";

const originalCreateImageBitmap = globalThis.createImageBitmap;
const originalDocument = globalThis.document;

function stubBrowserCanvas(params: {
  width: number;
  height: number;
  blobBytesByType: Record<string, Uint8Array<ArrayBuffer>>;
}): { drawCalls: Array<[number, number, number, number]>; closed: () => boolean } {
  let isClosed = false;
  const drawCalls: Array<[number, number, number, number]> = [];
  const fakeBitmap = {
    width: params.width,
    height: params.height,
    close: (): void => {
      isClosed = true;
    },
  };
  Object.defineProperty(globalThis, "createImageBitmap", {
    configurable: true,
    writable: true,
    value: mock(async () => fakeBitmap),
  });
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    writable: true,
    value: {
      createElement: () => ({
        width: 0,
        height: 0,
        getContext: () => ({
          drawImage: (
            _bitmap: object,
            x: number,
            y: number,
            w: number,
            h: number,
          ): void => {
            drawCalls.push([x, y, w, h]);
          },
        }),
        toBlob: (
          done: (blob: Blob | null) => void,
          type?: string,
        ): void => {
          const mime = type ?? "image/png";
          const bytes = params.blobBytesByType[mime];
          done(bytes ? new Blob([bytes], { type: mime }) : null);
        },
      }),
    },
  });
  return { drawCalls, closed: () => isClosed };
}

afterEach(() => {
  Object.defineProperty(globalThis, "createImageBitmap", {
    configurable: true,
    writable: true,
    value: originalCreateImageBitmap,
  });
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    writable: true,
    value: originalDocument,
  });
});

describe("prepareAvatarFile", () => {
  it("rejects non-image files before upload", async () => {
    const file = new File(["pdf"], "resume.pdf", { type: "application/pdf" });
    const result = await prepareAvatarFile(file);
    expect(result).toEqual({
      ok: false,
      errorKey: "upload.fields.file.validation.imageOnly",
    });
  });

  it("rejects unsupported image formats such as SVG", async () => {
    const file = new File(["<svg/>"], "icon.svg", { type: "image/svg+xml" });
    const result = await prepareAvatarFile(file);
    expect(result).toEqual({
      ok: false,
      errorKey: "upload.fields.file.validation.unsupportedFormat",
    });
  });

  it("rejects oversized GIFs without attempting to rasterize animation", async () => {
    const gif = new File([new Uint8Array(AVATAR_MAX_BYTES + 1)], "big.gif", {
      type: "image/gif",
    });
    const result = await prepareAvatarFile(gif);
    expect(result).toEqual({
      ok: false,
      errorKey: "upload.fields.file.validation.maxSize",
    });
  });

  it("downscales a 12 MB mobile JPEG photo so it fits under 5 MB", async () => {
    const { drawCalls, closed } = stubBrowserCanvas({
      width: 4032,
      height: 3024,
      blobBytesByType: {
        "image/jpeg": new Uint8Array(42_000),
      },
    });
    const bigPhoto = new File([new Uint8Array(12 * 1024 * 1024)], "IMG_001.jpg", {
      type: "image/jpeg",
    });

    const result = await prepareAvatarFile(bigPhoto);
    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.file.type).toBe("image/jpeg");
    expect(result.file.size).toBe(42_000);
    expect(drawCalls).toEqual([[0, 0, 512, 384]]);
    expect(closed()).toBe(true);
  });

  it("falls back to JPEG when an oversized PNG stays above 5 MB", async () => {
    stubBrowserCanvas({
      width: 2048,
      height: 2048,
      blobBytesByType: {
        "image/png": new Uint8Array(AVATAR_MAX_BYTES + 1024),
        "image/jpeg": new Uint8Array(55_000),
      },
    });
    const bigPng = new File([new Uint8Array(6 * 1024 * 1024)], "photo.png", {
      type: "image/png",
    });

    const result = await prepareAvatarFile(bigPng);
    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.file.type).toBe("image/jpeg");
    expect(result.file.name).toBe("photo.jpg");
    expect(result.file.size).toBe(55_000);
  });

  it("normalizes image/jpg to image/jpeg when canvas is unavailable", async () => {
    Object.defineProperty(globalThis, "createImageBitmap", {
      configurable: true,
      writable: true,
      value: undefined,
    });
    const file = new File([new Uint8Array(1024)], "avatar.jpg", {
      type: "image/jpg",
    });
    const result = await prepareAvatarFile(file);
    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.file.type).toBe("image/jpeg");
    expect(result.file.size).toBe(1024);
  });

  it("rejects oversized JPEG when browser cannot downscale it", async () => {
    Object.defineProperty(globalThis, "createImageBitmap", {
      configurable: true,
      writable: true,
      value: undefined,
    });
    const bigPhoto = new File([new Uint8Array(AVATAR_MAX_BYTES + 1)], "huge.jpg", {
      type: "image/jpeg",
    });
    const result = await prepareAvatarFile(bigPhoto);
    expect(result).toEqual({
      ok: false,
      errorKey: "upload.fields.file.validation.maxSize",
    });
  });
});
