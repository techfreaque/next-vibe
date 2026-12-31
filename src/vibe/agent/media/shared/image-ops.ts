/**
 * Plain image operations for the free image tools (concat_image, crop_image)
 * and the exact-size step of upscale_image: read, crop, resize, compose and
 * encode with sharp on this server. No provider, no AI, nothing billed.
 * Every pipeline turns the image upright by its EXIF orientation first, so
 * sizes and crop boxes mean what the viewer sees.
 */

import "server-only";

import type { ErrorResponseType } from "next-vibe/core/route/response.schema";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type sharpFactory from "sharp";
import type { Sharp } from "sharp";

import {
  IMAGE_TOOL_MAX_PIXELS,
  type ImageOutputFormat,
  type RgbaColor,
} from "./image-format";

export interface ImageSize {
  width: number;
  height: number;
}

/** A loaded image reached the format check. Keep its failure distinct from lookup or download. */
export function withImageInputFailure(
  error: ErrorResponseType,
  bytes: number,
  check: "header" | "metadata" | "decode",
  position?: number,
): ErrorResponseType {
  return withRouteFailureSource(
    error,
    "handler-result",
    "media-image-input-unreadable",
    { bytes, check, position },
  );
}

async function loadSharp(): Promise<typeof sharpFactory> {
  const { default: sharp } = await import("sharp");
  return sharp;
}

/**
 * Upright size of PNG, JPEG, WebP, GIF, AVIF or TIFF bytes, read from the
 * header. null = not an image this server reads, or more than
 * IMAGE_TOOL_MAX_PIXELS pixels.
 */
export async function probeImage(bytes: Buffer): Promise<ImageSize | null> {
  const sharp = await loadSharp();
  try {
    const metadata = await sharp(bytes).metadata();
    const { width, height } = metadata.autoOrient;
    if (!(width > 0) || !(height > 0)) {
      return null;
    }
    return width * height > IMAGE_TOOL_MAX_PIXELS ? null : { width, height };
  } catch {
    return null;
  }
}

/** A pipeline over the upright image. */
export async function openImage(bytes: Buffer): Promise<Sharp> {
  const sharp = await loadSharp();
  return sharp(bytes, {
    autoOrient: true,
    limitInputPixels: IMAGE_TOOL_MAX_PIXELS,
  });
}

/** Decode the raster body without retaining a full-size output image. */
export async function canDecodeImage(bytes: Buffer): Promise<boolean> {
  const sharp = await loadSharp();
  try {
    await sharp(bytes, {
      failOn: "warning",
      limitInputPixels: IMAGE_TOOL_MAX_PIXELS,
    })
      .resize(1, 1, { fit: "fill", fastShrinkOnLoad: false })
      .raw()
      .toBuffer();
    return true;
  } catch {
    return false;
  }
}

/** The upright image scaled to exactly width x height, as RGBA pixels. */
export async function resizeToRaw(
  bytes: Buffer,
  size: ImageSize,
): Promise<Buffer> {
  const pipeline = await openImage(bytes);
  return pipeline
    .resize(size.width, size.height, { fit: "fill" })
    .ensureAlpha()
    .raw()
    .toBuffer();
}

/** RGBA pixels placed on one canvas. */
export interface CanvasLayer {
  pixels: Buffer;
  left: number;
  top: number;
  width: number;
  height: number;
}

/** A canvas filled with one colour, with the layers drawn on top in order. */
export async function composeCanvas(
  size: ImageSize,
  background: RgbaColor,
  layers: readonly CanvasLayer[],
): Promise<Sharp> {
  const sharp = await loadSharp();
  return sharp({
    create: {
      width: size.width,
      height: size.height,
      channels: 4,
      background,
    },
    limitInputPixels: IMAGE_TOOL_MAX_PIXELS,
  }).composite(
    layers.map((layer) => ({
      input: layer.pixels,
      raw: { width: layer.width, height: layer.height, channels: 4 },
      left: layer.left,
      top: layer.top,
    })),
  );
}

/** Encode a pipeline as the chosen format; the size is the written file's. */
export async function encodeImage(
  pipeline: Sharp,
  format: ImageOutputFormat,
): Promise<{ bytes: Buffer; width: number; height: number }> {
  const encoded =
    format === "webp"
      ? pipeline.webp({ quality: 92, effort: 4 })
      : format === "jpeg"
        ? // JPEG has no transparency: without a fill it would turn black.
          pipeline.flatten({ background: "#ffffff" }).jpeg({ quality: 92 })
        : pipeline.png({ compressionLevel: 6 });
  const { data, info } = await encoded.toBuffer({ resolveWithObject: true });
  return { bytes: data, width: info.width, height: info.height };
}
