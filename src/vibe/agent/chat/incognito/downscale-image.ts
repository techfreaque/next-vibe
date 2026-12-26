/**
 * Downscale incognito image attachments before they are stored as base64.
 *
 * Incognito files never reach our storage: the base64 copy lives in the
 * browser (IndexedDB) and every later turn of the thread sends it again in
 * `messageHistory`, because the server has no other copy. A phone photo
 * (4032x3024, 3-5 MB, ~4-7 MB as base64) therefore rode along in every
 * request of the thread. Prod 2026-12-08: a 15.7 MB JSON send from an iPhone
 * on a slow uplink (3.2 MB uploaded in 257 s), and Firefox Android running
 * out of memory while serializing an incognito send (FSXtwp, SZSi-c, aze-O4,
 * 8pMEIh).
 *
 * Vision models work on far smaller images (providers scale inputs to about
 * 1.5-2k px on the long edge), so a 2048 px long edge keeps everything the
 * model can use. The user's original file stays on their device.
 */

import { createElement } from "next-vibe/ui/lib/dom";

/** Long edge in px; providers scale larger inputs down to about this. */
export const INCOGNITO_IMAGE_MAX_EDGE_PX = 2048;
/** Encoder quality for lossy formats (JPEG/WebP). */
const LOSSY_QUALITY = 0.85;

/**
 * How much smaller a same-size re-encode must be to replace the original:
 * a second lossy pass that saves a few percent only costs quality.
 */
const MAX_REENCODE_RATIO = 0.8;

/** Formats the browser can decode and re-encode without losing meaning. */
const RESIZABLE_MIME_TYPES: Readonly<Record<string, string>> = {
  "image/jpeg": "image/jpeg",
  "image/jpg": "image/jpeg",
  "image/png": "image/png",
  "image/webp": "image/webp",
};

/**
 * Output mime type for a resizable image, or null when the format must stay
 * as is (GIF animation, SVG vectors, non-images).
 */
export function resizableImageMimeType(mimeType: string): string | null {
  const mediaType = mimeType.split(";", 1)[0]?.trim().toLowerCase() ?? "";
  return RESIZABLE_MIME_TYPES[mediaType] ?? null;
}

/**
 * Target size that fits `maxEdge` with the aspect ratio kept, or null when
 * the image already fits (or has no usable size).
 */
export function fitWithinLongEdge(
  width: number,
  height: number,
  maxEdge: number = INCOGNITO_IMAGE_MAX_EDGE_PX,
): { width: number; height: number } | null {
  if (width <= 0 || height <= 0) {
    return null;
  }
  const longEdge = Math.max(width, height);
  if (longEdge <= maxEdge) {
    return null;
  }
  const scale = maxEdge / longEdge;
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

/** RIFF header (12), VP8X chunk header (8), then the flags byte. */
const WEBP_FLAGS_OFFSET = 20;
const WEBP_ANIMATION_FLAG = 0x02;
const PNG_SIGNATURE_BYTES = 8;
/** Length and type (8) before, checksum (4) after each PNG chunk's data. */
const PNG_CHUNK_OVERHEAD = 12;

function chunkName(bytes: Uint8Array, offset: number): string {
  return String.fromCharCode(...bytes.subarray(offset, offset + 4));
}

/**
 * Whether a WebP or PNG holds an animation. A canvas draws only its first
 * frame, so such a file is never re-encoded. An APNG declares itself with an
 * `acTL` chunk before the first image data (`IDAT`).
 */
export async function isAnimatedImage(file: Blob): Promise<boolean> {
  const head = new Uint8Array(
    await file.slice(0, WEBP_FLAGS_OFFSET + 1).arrayBuffer(),
  );
  if (chunkName(head, 0) === "RIFF" && chunkName(head, 8) === "WEBP") {
    return (
      chunkName(head, 12) === "VP8X" &&
      ((head[WEBP_FLAGS_OFFSET] ?? 0) & WEBP_ANIMATION_FLAG) !== 0
    );
  }
  if (chunkName(head, 1) !== "PNG\r") {
    return false;
  }
  let offset = PNG_SIGNATURE_BYTES;
  while (offset + 8 <= file.size) {
    const buffer = await file.slice(offset, offset + 8).arrayBuffer();
    const type = chunkName(new Uint8Array(buffer), 4);
    if (type === "acTL") {
      return true;
    }
    if (type === "IDAT") {
      return false;
    }
    offset += new DataView(buffer).getUint32(0) + PNG_CHUNK_OVERHEAD;
  }
  return false;
}

function isOpaque(context: CanvasRenderingContext2D): boolean {
  const { width, height } = context.canvas;
  const pixels = context.getImageData(0, 0, width, height).data;
  for (let alpha = 3; alpha < pixels.length; alpha += 4) {
    if (pixels[alpha] !== 255) {
      return false;
    }
  }
  return true;
}

/**
 * Browser-only: a smaller re-encoded copy of an oversized image, or null when
 * the original should be kept (not resizable, already small enough, no canvas
 * in this environment, animated, decode/encode failed, or the copy is not
 * smaller). `reencode` is for a file that is too heavy at any size: an image
 * that already fits is re-encoded as well, and a PNG without transparency
 * becomes a JPEG.
 */
export async function downscaleIncognitoImage(
  file: File,
  maxEdge: number = INCOGNITO_IMAGE_MAX_EDGE_PX,
  lossyQuality: number = LOSSY_QUALITY,
  reencode = false,
): Promise<{ blob: Blob; mimeType: string } | null> {
  const outputType = resizableImageMimeType(file.type);
  // No createImageBitmap: server, tests and React Native keep the original.
  if (!outputType || typeof createImageBitmap !== "function") {
    return null;
  }
  let bitmap: ImageBitmap;
  try {
    if (await isAnimatedImage(file)) {
      return null;
    }
    // Bake the EXIF rotation into the pixels: the re-encoded copy carries no
    // EXIF block, so a sideways photo must be turned before it is drawn.
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    // Undecodable in this browser: the original is stored as before.
    return null;
  }
  try {
    const scaled = fitWithinLongEdge(bitmap.width, bitmap.height, maxEdge);
    if (!scaled && !reencode) {
      return null;
    }
    const target = scaled ?? { width: bitmap.width, height: bitmap.height };
    const canvas = createElement("canvas");
    canvas.width = target.width;
    canvas.height = target.height;
    const context = canvas.getContext("2d");
    if (!context) {
      return null;
    }
    context.drawImage(bitmap, 0, 0, target.width, target.height);
    const encodeType =
      reencode && outputType === "image/png" && isOpaque(context)
        ? "image/jpeg"
        : outputType;
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(
        resolve,
        encodeType,
        encodeType === "image/png" ? undefined : lossyQuality,
      );
    });
    // Release the backing store now: mobile browsers keep it until GC.
    canvas.width = 0;
    canvas.height = 0;
    // A browser that cannot encode the type (WebP on older Safari) falls
    // back to PNG: keep the original rather than mislabel the bytes.
    const sizeLimit = scaled ? file.size : file.size * MAX_REENCODE_RATIO;
    if (!blob || blob.type !== encodeType || blob.size >= sizeLimit) {
      return null;
    }
    return { blob, mimeType: encodeType };
  } finally {
    bitmap.close();
  }
}
