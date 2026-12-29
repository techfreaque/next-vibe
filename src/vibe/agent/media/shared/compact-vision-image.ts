/**
 * Downscale oversized inline images before sending them to vision models.
 *
 * Regular (non-incognito) uploads store the full original photo in storage
 * for user downloads, so vision-bridge calls can end up inlining 4-6 MB
 * base64 camera photos (prod 2026-12-14 oNPBtHeGhCNWLiQ3: 5.16 MB inline
 * payload to NanoGPT deepseek-v4.1-flash-uncensored; IscD3JLGCTQQ3ip5 /
 * AxW4xAahMAimA-eK: 22-41 s Venice vision waits).
 *
 * Vision models rescale inputs down to ~1.5-2k px on the long edge anyway,
 * so compacting images > 1 MiB to a 2048 px long edge keeps full visual
 * fidelity while shrinking POST bodies ~10-20x. Small images skip sharp
 * entirely; animated GIFs and SVGs are left untouched.
 */

import "server-only";

import type { EndpointLogger } from "next-vibe/logger/types";

import { canDecodeImage } from "./image-ops";
import { mediaContentKey, PreparedMediaCache } from "./prepared-media-cache";

/** Images at or below 1 MiB skip re-encoding (fast path). */
export const VISION_IMAGE_COMPACT_THRESHOLD_BYTES = 1 * 1024 * 1024;

/** Long edge in px matching INCOGNITO_IMAGE_MAX_EDGE_PX. */
export const VISION_IMAGE_MAX_EDGE_PX = 2048;

const VISION_IMAGE_QUALITY = 85;

const SKIP_COMPACT_MIME_TYPES: ReadonlySet<string> = new Set([
  "image/gif",
  "image/svg+xml",
]);

export interface CompactImageResult {
  readonly bytes: Buffer;
  readonly mimeType: string;
  readonly compacted: boolean;
}

const preparedImages = new PreparedMediaCache<CompactImageResult>();

/** Resizes an oversized image once, however many steps and turns send it. */
export async function compactImageForVision(
  rawBytes: Buffer,
  mimeType: string,
  logger: EndpointLogger,
): Promise<CompactImageResult> {
  const normalizedMime = mimeType.split(";", 1)[0]?.trim().toLowerCase() ?? "";
  const unchanged = { bytes: rawBytes, mimeType, compacted: false };
  if (
    rawBytes.byteLength <= VISION_IMAGE_COMPACT_THRESHOLD_BYTES ||
    SKIP_COMPACT_MIME_TYPES.has(normalizedMime)
  ) {
    return unchanged;
  }
  const prepared = await preparedImages.get(
    mediaContentKey(rawBytes, normalizedMime),
    async () => {
      const value = await resizeImageForVision(
        rawBytes,
        mimeType,
        normalizedMime,
        logger,
      );
      return value.compacted ? { value, size: value.bytes.byteLength } : null;
    },
  );
  return prepared ?? unchanged;
}

async function resizeImageForVision(
  rawBytes: Buffer,
  mimeType: string,
  normalizedMime: string,
  logger: EndpointLogger,
): Promise<CompactImageResult> {
  try {
    const { default: sharp } = await import("sharp");
    const metadata = await sharp(rawBytes, { failOn: "none" }).metadata();
    // Never flatten animated images (e.g. animated WebP/GIF).
    if ((metadata.pages ?? 1) > 1) {
      return { bytes: rawBytes, mimeType, compacted: false };
    }
    const pipeline = sharp(rawBytes, { failOn: "none" }).rotate().resize({
      width: VISION_IMAGE_MAX_EDGE_PX,
      height: VISION_IMAGE_MAX_EDGE_PX,
      fit: "inside",
      withoutEnlargement: true,
    });
    const useWebp = metadata.hasAlpha;
    const outputMime = useWebp ? "image/webp" : "image/jpeg";
    const compactBytes = useWebp
      ? await pipeline.webp({ quality: VISION_IMAGE_QUALITY }).toBuffer()
      : await pipeline
          .jpeg({ quality: VISION_IMAGE_QUALITY, mozjpeg: true })
          .toBuffer();
    if (
      compactBytes.byteLength === 0 ||
      compactBytes.byteLength >= rawBytes.byteLength
    ) {
      return { bytes: rawBytes, mimeType, compacted: false };
    }
    logger.debug(
      "[Vision] Downscaled oversized inline image for vision model",
      {
        originalBytes: rawBytes.byteLength,
        compactBytes: compactBytes.byteLength,
        width: metadata.width ?? null,
        height: metadata.height ?? null,
        outputMime,
      },
    );
    return {
      bytes: compactBytes,
      mimeType: outputMime,
      compacted: true,
    };
  } catch (error) {
    logger.debug(
      "[Vision] Could not downscale oversized inline image; sending original",
      {
        originalBytes: rawBytes.byteLength,
        mimeType: normalizedMime,
        error: error instanceof Error ? error.message : String(error),
      },
    );
    return { bytes: rawBytes, mimeType, compacted: false };
  }
}

/** Formats every vision provider we route to accepts (OpenAI-style image_url). */
const VISION_NATIVE_MIME_TYPES: ReadonlySet<string> = new Set([
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
]);

export type VisionImageFormatResult =
  | {
      readonly ok: true;
      readonly bytes: Buffer;
      readonly mimeType: string;
      readonly converted: boolean;
    }
  | {
      readonly ok: false;
      readonly declaredMimeType: string;
      readonly reason: "unreadable" | "unsupported-format";
    };

/**
 * Bring an image into a format vision providers decode. Native raster formats
 * pass through after validation; anything else (AVIF, TIFF, SVG, HEIF) is
 * re-encoded to PNG with sharp. Formats sharp cannot decode either (ICO,
 * BMP) are reported back so the caller can refuse honestly instead of
 * spending a provider call that 400s (prod 2026-12-15 1JTd6PIgpVczBD83: a
 * favicon.ico failed on NanoGPT and the Venice fallback).
 */
export async function toVisionImageFormat(
  rawBytes: Buffer,
  sniffedMimeType: string | null,
  declaredMimeType: string,
  logger: EndpointLogger,
): Promise<VisionImageFormatResult> {
  if (sniffedMimeType && VISION_NATIVE_MIME_TYPES.has(sniffedMimeType)) {
    if (!(await canDecodeImage(rawBytes))) {
      return { ok: false, declaredMimeType, reason: "unreadable" };
    }
    return {
      ok: true,
      bytes: rawBytes,
      mimeType: sniffedMimeType,
      converted: false,
    };
  }
  try {
    const { default: sharp } = await import("sharp");
    const png = await sharp(rawBytes, { pages: 1 })
      .rotate()
      .resize({
        width: VISION_IMAGE_MAX_EDGE_PX,
        height: VISION_IMAGE_MAX_EDGE_PX,
        fit: "inside",
        withoutEnlargement: true,
      })
      .png()
      .toBuffer();
    logger.debug("[Vision] Re-encoded image to PNG for the vision model", {
      declaredMimeType,
      originalBytes: rawBytes.byteLength,
      pngBytes: png.byteLength,
    });
    return { ok: true, bytes: png, mimeType: "image/png", converted: true };
  } catch (error) {
    logger.debug("[Vision] Image format cannot be decoded for vision", {
      declaredMimeType,
      originalBytes: rawBytes.byteLength,
      error: error instanceof Error ? error.message : String(error),
    });
    return { ok: false, declaredMimeType, reason: "unsupported-format" };
  }
}
