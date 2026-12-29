/**
 * Shared provider reference-image normalization.
 *
 * Image and video providers (AI/ML API, BytePlus Seedream, OpenRouter, Venice,
 * ModelsLab, etc.) receive reference images as inline data URIs or multipart
 * uploads. Uncompressed multi-megapixel PNGs (4000x3000+, 5-18 MB) hit gateway
 * body limits (HTTP 413) or time out when upstream models download the
 * provider's staged file (prod 2026-12-21: Seedream "Timeout while downloading
 * url: https://files.aimlapi.com/files/...png").
 *
 * Images within the byte and side limits pass through untouched. Larger images
 * are auto-oriented, scaled to fit inside 2048 px on the longest side (keeping
 * aspect ratio), and re-encoded as compact JPEG before dispatch.
 */

import "server-only";

import type { EndpointLogger } from "next-vibe/logger/types";

import type { ImageDimensions } from "../image-generation/image-dimensions";
import { IMAGE_TOOL_MAX_PIXELS } from "./image-format";
import { openImage } from "./image-ops";
import type { ResolvedMediaSource } from "./media-generation";

/** Longest side sent to upstream media providers (2K covers every model). */
export const PROVIDER_REFERENCE_MAX_SIDE = 2048;

/** Byte threshold above which reference images are re-encoded as JPEG. */
export const PROVIDER_REFERENCE_MAX_BYTES = 1_500_000;

const JPEG_QUALITY_PRIMARY = 88;
const JPEG_QUALITY_FALLBACK = 78;

export interface NormalizedReferenceImage {
  source: ResolvedMediaSource;
  bytes: Buffer | null;
  dimensions: ImageDimensions | null;
  normalized: boolean;
}

function sourceToBuffer(source: ResolvedMediaSource): Buffer | null {
  if (source.kind === "remote") {
    return null;
  }
  return typeof source.data === "string"
    ? Buffer.from(source.data, "base64")
    : source.data;
}

/**
 * Downscale and/or re-encode an image reference when it exceeds the shared
 * provider size or dimension threshold. Non-image, remote, small, or
 * undecodable inputs are returned unchanged.
 */
export async function normalizeReferenceImageSource(
  source: ResolvedMediaSource,
  logger: EndpointLogger,
): Promise<NormalizedReferenceImage> {
  if (source.kind === "remote" || !source.mimeType.startsWith("image/")) {
    return { source, bytes: null, dimensions: null, normalized: false };
  }
  const bytes = sourceToBuffer(source);
  if (!bytes || bytes.byteLength === 0) {
    return { source, bytes, dimensions: null, normalized: false };
  }

  let width: number | undefined;
  let height: number | undefined;
  let hasAlpha = false;
  try {
    const pipeline = await openImage(bytes);
    const meta = await pipeline.metadata();
    width = meta.autoOrient.width;
    height = meta.autoOrient.height;
    hasAlpha = meta.hasAlpha;
  } catch {
    return { source, bytes, dimensions: null, normalized: false };
  }

  if (!width || !height) {
    return { source, bytes, dimensions: null, normalized: false };
  }

  const longestSide = Math.max(width, height);
  const withinSize =
    bytes.byteLength <= PROVIDER_REFERENCE_MAX_BYTES &&
    longestSide <= PROVIDER_REFERENCE_MAX_SIDE;
  if (withinSize) {
    return {
      source,
      bytes,
      dimensions: { width, height },
      normalized: false,
    };
  }

  try {
    const encodeJpeg = async (
      quality: number,
    ): Promise<{ data: Buffer; width: number; height: number }> => {
      let pipeline = await openImage(bytes);
      if (longestSide > PROVIDER_REFERENCE_MAX_SIDE) {
        pipeline = pipeline.resize({
          width: PROVIDER_REFERENCE_MAX_SIDE,
          height: PROVIDER_REFERENCE_MAX_SIDE,
          fit: "inside",
          withoutEnlargement: true,
        });
      }
      if (hasAlpha) {
        pipeline = pipeline.flatten({ background: "#ffffff" });
      }
      const { data, info } = await pipeline
        .jpeg({ quality, mozjpeg: true })
        .toBuffer({ resolveWithObject: true });
      return { data, width: info.width, height: info.height };
    };

    let encoded = await encodeJpeg(JPEG_QUALITY_PRIMARY);
    if (encoded.data.byteLength > PROVIDER_REFERENCE_MAX_BYTES) {
      encoded = await encodeJpeg(JPEG_QUALITY_FALLBACK);
    }

    // Only keep the re-encoded copy if it shrank the image or resized it.
    if (
      longestSide <= PROVIDER_REFERENCE_MAX_SIDE &&
      encoded.data.byteLength >= bytes.byteLength
    ) {
      return {
        source,
        bytes,
        dimensions: { width, height },
        normalized: false,
      };
    }

    logger.debug("[MediaInput] Normalized reference image for provider", {
      originalBytes: bytes.byteLength,
      normalizedBytes: encoded.data.byteLength,
      originalWidth: width,
      originalHeight: height,
      width: encoded.width,
      height: encoded.height,
      originalMimeType: source.mimeType,
      normalizedMimeType: "image/jpeg",
    });

    return {
      source: {
        kind: "bytes",
        mimeType: "image/jpeg",
        data: encoded.data,
      },
      bytes: encoded.data,
      dimensions: { width: encoded.width, height: encoded.height },
      normalized: true,
    };
  } catch {
    return {
      source,
      bytes,
      dimensions:
        width * height <= IMAGE_TOOL_MAX_PIXELS ? { width, height } : null,
      normalized: false,
    };
  }
}
