/**
 * Where each image goes on the combined canvas (pure, no image decoding).
 *
 * - horizontal: every image scaled to the smallest height, left to right.
 * - vertical: every image scaled to the smallest width, top to bottom.
 * - grid: every image scaled to the smallest height and centred in an equal
 *   cell, row by row.
 *
 * Nothing is cropped and nothing is scaled up beyond the smallest image's
 * side. A canvas over the size limits is scaled down as a whole.
 */

import {
  IMAGE_TOOL_MAX_PIXELS,
  IMAGE_TOOL_MAX_SIDE,
} from "../shared/image-format";
import type { ImageConcatLayout } from "./constants";

export interface PlannedImage {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface ImageConcatPlan {
  width: number;
  height: number;
  images: PlannedImage[];
  /** Columns of a grid (1 row = horizontal, 1 column = vertical). */
  columns: number;
}

interface Size {
  width: number;
  height: number;
}

function scaledSide(side: number, from: number, to: number): number {
  return Math.max(1, Math.round((side * to) / from));
}

function layoutAt(
  sizes: readonly Size[],
  layout: ImageConcatLayout,
  gap: number,
  columns: number,
  base: number,
): ImageConcatPlan {
  if (layout === "vertical") {
    const images: PlannedImage[] = [];
    let top = 0;
    for (const size of sizes) {
      const height = scaledSide(size.height, size.width, base);
      images.push({ left: 0, top, width: base, height });
      top += height + gap;
    }
    return { width: base, height: top - gap, images, columns: 1 };
  }
  const widths = sizes.map((size) => scaledSide(size.width, size.height, base));
  if (layout === "horizontal") {
    const images: PlannedImage[] = [];
    let left = 0;
    for (const width of widths) {
      images.push({ left, top: 0, width, height: base });
      left += width + gap;
    }
    return {
      width: left - gap,
      height: base,
      images,
      columns: sizes.length,
    };
  }
  const cellWidth = Math.max(...widths);
  const rows = Math.ceil(sizes.length / columns);
  const images = widths.map((width, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    return {
      left: column * (cellWidth + gap) + Math.floor((cellWidth - width) / 2),
      top: row * (base + gap),
      width,
      height: base,
    };
  });
  return {
    width: columns * cellWidth + gap * (columns - 1),
    height: rows * base + gap * (rows - 1),
    images,
    columns,
  };
}

function fits(plan: ImageConcatPlan): boolean {
  return (
    plan.width <= IMAGE_TOOL_MAX_SIDE &&
    plan.height <= IMAGE_TOOL_MAX_SIDE &&
    plan.width * plan.height <= IMAGE_TOOL_MAX_PIXELS
  );
}

/** Grid columns: the requested count (1..images), else a near-square grid. */
export function gridColumns(count: number, requested?: number): number {
  if (requested !== undefined && requested >= 1) {
    return Math.min(Math.floor(requested), count);
  }
  return Math.ceil(Math.sqrt(count));
}

/** null = even 1-pixel images with this gap do not fit the size limits. */
export function planImageConcat(
  sizes: readonly Size[],
  options: { layout: ImageConcatLayout; gap: number; columns?: number },
): ImageConcatPlan | null {
  if (sizes.length === 0) {
    return null;
  }
  const { layout, gap } = options;
  const columns =
    layout === "grid" ? gridColumns(sizes.length, options.columns) : 1;
  let base =
    layout === "vertical"
      ? Math.min(...sizes.map((size) => size.width))
      : Math.min(...sizes.map((size) => size.height));
  let plan = layoutAt(sizes, layout, gap, columns, base);
  if (fits(plan)) {
    return plan;
  }
  const shrink = Math.min(
    IMAGE_TOOL_MAX_SIDE / plan.width,
    IMAGE_TOOL_MAX_SIDE / plan.height,
    Math.sqrt(IMAGE_TOOL_MAX_PIXELS / (plan.width * plan.height)),
  );
  base = Math.max(1, Math.floor(base * shrink));
  plan = layoutAt(sizes, layout, gap, columns, base);
  // Gaps do not shrink with the images: step down until it fits.
  while (!fits(plan) && base > 1) {
    base = Math.max(1, Math.floor(base * 0.95));
    plan = layoutAt(sizes, layout, gap, columns, base);
  }
  return fits(plan) ? plan : null;
}
