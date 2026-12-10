/**
 * Image Concat Constants
 *
 * Client-safe: no server-only imports.
 */

/** Primary alias used to register the concat_image AI tool */
export const IMAGE_CONCAT_ALIAS = "concat_image" as const;

/** Fewest and most images one combine takes. */
export const IMAGE_CONCAT_MIN_IMAGES = 2;
export const IMAGE_CONCAT_MAX_IMAGES = 12;

/** Widest gap between images, in pixels. */
export const IMAGE_CONCAT_MAX_GAP = 400;

/** Side by side, stacked, or rows and columns. */
export const IMAGE_CONCAT_LAYOUTS = ["horizontal", "vertical", "grid"] as const;
export type ImageConcatLayout = (typeof IMAGE_CONCAT_LAYOUTS)[number];
export const DEFAULT_IMAGE_CONCAT_LAYOUT: ImageConcatLayout = "horizontal";

export const DEFAULT_IMAGE_CONCAT_BACKGROUND = "#000000";
