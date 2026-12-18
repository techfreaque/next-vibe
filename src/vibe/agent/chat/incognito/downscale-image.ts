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

/**
 * Browser-only: a smaller re-encoded copy of an oversized image, or null when
 * the original should be kept (not resizable, already small enough, no canvas
 * in this environment, decode/encode failed, or the copy is not smaller).
 * Keeping the original is the behaviour before this step existed.
 */
export async function downscaleIncognitoImage(
  file: File,
  maxEdge: number = INCOGNITO_IMAGE_MAX_EDGE_PX,
  lossyQuality: number = LOSSY_QUALITY,
): Promise<{ blob: Blob; mimeType: string } | null> {
  const outputType = resizableImageMimeType(file.type);
  // No createImageBitmap: server, tests and React Native keep the original.
  if (!outputType || typeof createImageBitmap !== "function") {
    return null;
  }
  let bitmap: ImageBitmap;
  try {
    // Bake the EXIF rotation into the pixels: the re-encoded copy carries no
    // EXIF block, so a sideways photo must be turned before it is drawn.
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    // Undecodable in this browser: the original is stored as before.
    return null;
  }
  try {
    const target = fitWithinLongEdge(bitmap.width, bitmap.height, maxEdge);
    if (!target) {
      return null;
    }
    const canvas = createElement("canvas");
    canvas.width = target.width;
    canvas.height = target.height;
    const context = canvas.getContext("2d");
    if (!context) {
      return null;
    }
    context.drawImage(bitmap, 0, 0, target.width, target.height);
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(
        resolve,
        outputType,
        outputType === "image/png" ? undefined : lossyQuality,
      );
    });
    // Release the backing store now: mobile browsers keep it until GC.
    canvas.width = 0;
    canvas.height = 0;
    // A browser that cannot encode the type (WebP on older Safari) falls
    // back to PNG: keep the original rather than mislabel the bytes.
    if (!blob || blob.type !== outputType || blob.size >= file.size) {
      return null;
    }
    return { blob, mimeType: outputType };
  } finally {
    bitmap.close();
  }
}
