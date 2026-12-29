/**
 * Aspect ratios the generate_video tool accepts (pure, server + client safe).
 * The repository snaps any listed ratio to the nearest one the route supports.
 */

import {
  ASPECT_RATIO_AUTO,
  IMAGE_ASPECT_RATIOS,
} from "../image-generation/aspect-ratio";

export const VIDEO_ASPECT_RATIOS = [...IMAGE_ASPECT_RATIOS, "9:21"] as const;

export type VideoAspectRatio = (typeof VIDEO_ASPECT_RATIOS)[number];

/** Ratios plus "auto" (no ratio: the model's own default). */
export const VIDEO_ASPECT_RATIO_CHOICES = [
  ...VIDEO_ASPECT_RATIOS,
  ASPECT_RATIO_AUTO,
] as const;
