/** Format presets shared by image and video tools. */
export const MEDIA_ASPECT_RATIO_PRESETS = [
  "1:1",
  "16:9",
  "9:16",
  "4:3",
  "3:4",
  "3:2",
  "2:3",
  "21:9",
] as const;

/** Explicitly omit the saved ratio and let the provider choose the format. */
export const ASPECT_RATIO_AUTO = "auto";
