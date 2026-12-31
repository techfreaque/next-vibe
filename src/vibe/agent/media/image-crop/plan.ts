/**
 * What crop_image does to an image of a given size (pure, no decoding):
 * 1. cut out the box x, y, cropWidth, cropHeight (when given; a side left
 *    out runs to the image edge),
 * 2. reach the aspect ratio and/or target size with the fit mode:
 *    crop = cut the edges evenly, pad = fit inside and fill the rest,
 *    stretch = scale width and height apart.
 * Without a target size a ratio change keeps the pixels (crop and pad) or
 * the width (stretch); with one, the result is exactly that size.
 */

import {
  IMAGE_TOOL_MAX_PIXELS,
  IMAGE_TOOL_MAX_SIDE,
} from "../shared/image-format";
import type { ImageCropFit } from "./constants";

export interface CropBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

export type ImageCropResizeFit = "cover" | "contain" | "fill";

export type ImageCropPlan =
  | {
      ok: true;
      /** Box to cut out first; null = the whole image. */
      extract: CropBox | null;
      /** Final scaling; null = keep the size after the cut. */
      resize: { width: number; height: number; fit: ImageCropResizeFit } | null;
      width: number;
      height: number;
    }
  | {
      ok: false;
      reason: "boxOutside" | "ratioConflict" | "tooLarge";
    };

export interface ImageCropOptions {
  x?: number;
  y?: number;
  cropWidth?: number;
  cropHeight?: number;
  /** Target width / height ratio (e.g. 9/16), null = keep the shape. */
  ratio: number | null;
  fit: ImageCropFit;
  targetWidth?: number;
  targetHeight?: number;
}

const RESIZE_FIT: Readonly<Record<ImageCropFit, ImageCropResizeFit>> = {
  crop: "cover",
  pad: "contain",
  stretch: "fill",
};

/** Two ratios that differ by less than 1 % count as the same. */
function sameRatio(a: number, b: number): boolean {
  return Math.abs(Math.log(a) - Math.log(b)) < 0.01;
}

/**
 * A box side inside the image. One that ends up to 1 % past the edge ends at
 * the edge: models estimate boxes (prod U_T6L25_: 85 + 400 on 482 px).
 */
function lengthInside(
  start: number,
  length: number | undefined,
  size: number,
): number | undefined {
  const room = size - start;
  return room <= 0 || (length !== undefined && length - room > size * 0.01)
    ? undefined
    : Math.min(length ?? room, room);
}

/** An exact size must agree with the requested shape before reading media. */
export function imageCropRatioConflicts({
  ratio,
  targetWidth,
  targetHeight,
}: Pick<ImageCropOptions, "ratio" | "targetWidth" | "targetHeight">): boolean {
  return (
    ratio !== null &&
    targetWidth !== undefined &&
    targetHeight !== undefined &&
    !sameRatio(targetWidth / targetHeight, ratio)
  );
}

export function planImageCrop(
  source: { width: number; height: number },
  options: ImageCropOptions,
): ImageCropPlan {
  const { x, y, cropWidth, cropHeight, ratio, fit } = options;
  const { targetWidth, targetHeight } = options;

  let extract: CropBox | null = null;
  let width = source.width;
  let height = source.height;
  const wantsBox =
    x !== undefined ||
    y !== undefined ||
    cropWidth !== undefined ||
    cropHeight !== undefined;
  if (wantsBox) {
    const left = x ?? 0;
    const top = y ?? 0;
    // A side left out runs to the image edge, as x and y default to 0
    // (prod 2026-12-19 XHAJ56Na: glm-5.3 sent x, y and cropHeight to keep
    // the top of a screenshot and was refused for the missing cropWidth).
    const boxWidth = lengthInside(left, cropWidth, source.width);
    const boxHeight = lengthInside(top, cropHeight, source.height);
    if (boxWidth === undefined || boxHeight === undefined) {
      return { ok: false, reason: "boxOutside" };
    }
    if (
      left !== 0 ||
      top !== 0 ||
      boxWidth !== source.width ||
      boxHeight !== source.height
    ) {
      extract = { left, top, width: boxWidth, height: boxHeight };
    }
    width = boxWidth;
    height = boxHeight;
  }

  if (imageCropRatioConflicts(options)) {
    return { ok: false, reason: "ratioConflict" };
  }
  const current = width / height;
  const shape =
    ratio ??
    (targetWidth !== undefined && targetHeight !== undefined
      ? targetWidth / targetHeight
      : current);

  let finalWidth: number;
  let finalHeight: number;
  if (targetWidth !== undefined && targetHeight !== undefined) {
    finalWidth = targetWidth;
    finalHeight = targetHeight;
  } else if (targetWidth !== undefined) {
    finalWidth = targetWidth;
    finalHeight = Math.round(targetWidth / shape);
  } else if (targetHeight !== undefined) {
    finalWidth = Math.round(targetHeight * shape);
    finalHeight = targetHeight;
  } else if (sameRatio(shape, current)) {
    finalWidth = width;
    finalHeight = height;
  } else if (fit === "stretch") {
    finalWidth = width;
    finalHeight = Math.round(width / shape);
  } else {
    // crop keeps the side that already fits, pad grows the other one.
    const wider = current > shape;
    const keepHeight = fit === "crop" ? wider : !wider;
    finalWidth = keepHeight ? Math.round(height * shape) : width;
    finalHeight = keepHeight ? height : Math.round(width / shape);
  }
  finalWidth = Math.max(1, finalWidth);
  finalHeight = Math.max(1, finalHeight);
  if (
    finalWidth > IMAGE_TOOL_MAX_SIDE ||
    finalHeight > IMAGE_TOOL_MAX_SIDE ||
    finalWidth * finalHeight > IMAGE_TOOL_MAX_PIXELS
  ) {
    return { ok: false, reason: "tooLarge" };
  }
  const resize =
    finalWidth === width && finalHeight === height
      ? null
      : { width: finalWidth, height: finalHeight, fit: RESIZE_FIT[fit] };
  return { ok: true, extract, resize, width: finalWidth, height: finalHeight };
}
