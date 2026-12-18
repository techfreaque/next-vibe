/**
 * Venice's Qwen Edit Uncensored returns an all-black 1024x1024 image for
 * tall references, with or without an aspect_ratio (prod 2026-12-05 "9:16";
 * 2026-12-14 A9p5/KH5U: 17 runs on a 1024x1822 reference; 2026-12-18 hK2O:
 * 1080x2400). Every black output was 2626 bytes, unbilled, no content flag.
 * A reference longer than 3:2 on its long side is padded to exactly 3:2
 * (2:3 for portrait) by repeating its edge pixels before it is sent, so the
 * model gets a shape it edits. The user's file stays unchanged; only the
 * copy sent to Venice is padded.
 */

import "server-only";

import { IMAGE_TOOL_MAX_PIXELS } from "../../shared/image-format";
import { openImage, probeImage } from "../../shared/image-ops";

/** Longest side : shortest side the Qwen edit reference may have. */
export const QWEN_EDIT_MAX_REFERENCE_RATIO = 3 / 2;

export interface ReferenceCanvas {
  width: number;
  height: number;
}

/**
 * Canvas that brings `width x height` to at most `maxRatio` by adding rows
 * (portrait) or columns (landscape), or null when it is within the ratio.
 */
export function referencePaddingCanvas(
  width: number,
  height: number,
  maxRatio: number = QWEN_EDIT_MAX_REFERENCE_RATIO,
): ReferenceCanvas | null {
  if (!(width > 0) || !(height > 0)) {
    return null;
  }
  if (height > width * maxRatio) {
    return { width: Math.ceil(height / maxRatio), height };
  }
  if (width > height * maxRatio) {
    return { width, height: Math.ceil(width / maxRatio) };
  }
  return null;
}

export interface PaddedReference {
  bytes: Buffer;
  original: ReferenceCanvas;
  sent: ReferenceCanvas;
}

/**
 * The reference padded to the Qwen edit shape (PNG, centred, edge pixels
 * repeated), or null when it needs no padding or cannot be read.
 */
export async function padReferenceForQwenEdit(
  bytes: Buffer,
): Promise<PaddedReference | null> {
  const size = await probeImage(bytes);
  if (!size) {
    return null;
  }
  const canvas = referencePaddingCanvas(size.width, size.height);
  if (!canvas || canvas.width * canvas.height > IMAGE_TOOL_MAX_PIXELS) {
    return null;
  }
  const extraX = canvas.width - size.width;
  const extraY = canvas.height - size.height;
  const pipeline = await openImage(bytes);
  const padded = await pipeline
    .extend({
      left: Math.floor(extraX / 2),
      right: Math.ceil(extraX / 2),
      top: Math.floor(extraY / 2),
      bottom: Math.ceil(extraY / 2),
      extendWith: "copy",
    })
    .png({ compressionLevel: 6 })
    .toBuffer();
  return { bytes: padded, original: size, sent: canvas };
}
