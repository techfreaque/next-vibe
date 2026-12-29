/**
 * Image Crop Constants
 *
 * Client-safe: no server-only imports.
 */

/** Primary alias used to register the crop_image AI tool */
export const IMAGE_CROP_ALIAS = "crop_image" as const;

/**
 * How a new aspect ratio or a target size with another shape is reached:
 * crop = cut the edges evenly (centre stays), pad = fit the whole image and
 * fill the rest with the background, stretch = scale width and height apart.
 */
export const IMAGE_CROP_FIT_MODES = ["crop", "pad", "stretch"] as const;
export type ImageCropFit = (typeof IMAGE_CROP_FIT_MODES)[number];
export const DEFAULT_IMAGE_CROP_FIT: ImageCropFit = "crop";

/** "W:H" with positive numbers, e.g. 9:16 or 1.91:1. */
export const IMAGE_CROP_RATIO_PATTERN = /^\d+(?:\.\d+)?:\d+(?:\.\d+)?$/;

export const DEFAULT_IMAGE_CROP_BACKGROUND = "#000000";
