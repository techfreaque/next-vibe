/**
 * Reference image limits per route: the documented shape/size a provider
 * accepts for an image reference, checked on the bytes we already hold before
 * the paid call. A violating route is skipped for the model's next route that
 * accepts the image; with none left the user gets an honest refusal instead
 * of the provider's HTTP 400 (prod 2026-12-15: a 33:1 strip sent to Seedream
 * on AI/ML API, "expected the aspect ratio to be between 0.06 and 16.00").
 * The user's image is never cropped or altered.
 */

import type { ReferenceImageLimits } from "../models/models";
import type { ImageDimensions } from "./image-dimensions";
import { readImageDimensions } from "./image-dimensions";

/**
 * Seedream (ByteDance) reference images, the model's own limits whichever
 * host serves it: width/height ratio in [1/16, 16], each side > 14 px, total
 * pixels 196 to 6000×6000. AI/ML API enforces the same ratio bound
 * (its 400 says 0.06 to 16.00).
 */
export const SEEDREAM_REFERENCE_LIMITS: ReferenceImageLimits = {
  minAspectRatio: 1 / 16,
  maxAspectRatio: 16,
  minSidePx: 15,
  minPixels: 196,
  maxPixels: 36_000_000,
  source:
    "docs.byteplus.com/docs/en/modelark/image-generation-api (image parameter), 2026-12-15",
};

export type ReferenceLimitViolation =
  | {
      kind: "aspectRatio";
      dimensions: ImageDimensions;
      aspectRatio: number;
      limits: ReferenceImageLimits;
    }
  | {
      kind: "tooSmall";
      dimensions: ImageDimensions;
      limits: ReferenceImageLimits;
    }
  | {
      kind: "tooLarge";
      dimensions: ImageDimensions;
      limits: ReferenceImageLimits;
    };

/**
 * Pixel size of a reference we hold as bytes (data URI). Null for a link the
 * provider fetches itself or an image format whose header we cannot read:
 * those are not judged here.
 */
export function referenceDimensions(reference: string): ImageDimensions | null {
  // Pure parse (this file is also read by the client-side model catalog).
  const match = /^data:[^,;]+(?:;[^,;]+)*;base64,/i.exec(reference);
  if (!match) {
    return null;
  }
  return readImageDimensions(
    Buffer.from(reference.slice(match[0].length), "base64"),
  );
}

/** The first documented limit the image breaks, null when the route accepts it. */
export function checkReferenceLimits(
  dimensions: ImageDimensions,
  limits: ReferenceImageLimits | undefined,
): ReferenceLimitViolation | null {
  if (!limits) {
    return null;
  }
  const { width, height } = dimensions;
  const aspectRatio = width / height;
  if (
    aspectRatio < limits.minAspectRatio ||
    aspectRatio > limits.maxAspectRatio
  ) {
    return { kind: "aspectRatio", dimensions, aspectRatio, limits };
  }
  if (
    (limits.minSidePx !== undefined &&
      Math.min(width, height) < limits.minSidePx) ||
    (limits.minPixels !== undefined && width * height < limits.minPixels)
  ) {
    return { kind: "tooSmall", dimensions, limits };
  }
  if (limits.maxPixels !== undefined && width * height > limits.maxPixels) {
    return { kind: "tooLarge", dimensions, limits };
  }
  return null;
}

/** "33:1" / "1:16" for a width/height ratio (rounded, readable). */
export function formatAspectRatio(ratio: number): string {
  if (ratio >= 1) {
    return `${String(Math.round(ratio))}:1`;
  }
  return `1:${String(Math.round(1 / ratio))}`;
}
