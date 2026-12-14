/**
 * Image + Audio to Video Constants
 */

/** Primary alias used to register the image_audio_to_video AI tool */
export const IMAGE_AUDIO_VIDEO_ALIAS = "image_audio_to_video" as const;

/** Longest audio track: 2 hours, like concat_audio. */
export const IMAGE_AUDIO_VIDEO_MAX_SECONDS = 2 * 60 * 60;

/** Most bytes read for the audio file. */
export const IMAGE_AUDIO_VIDEO_MAX_AUDIO_BYTES = 250 * 1024 * 1024;

/** Most bytes read for the image. */
export const IMAGE_AUDIO_VIDEO_MAX_IMAGE_BYTES = 25 * 1024 * 1024;

/** Longest side of the video frame; larger images are scaled down. */
export const IMAGE_AUDIO_VIDEO_MAX_DIMENSION = 1920;

/** Quality presets for still-image MP4 encoding. */
export const IMAGE_AUDIO_VIDEO_QUALITY_PRESETS = [
  "compact",
  "balanced",
  "high",
] as const;

export type ImageAudioVideoQuality =
  (typeof IMAGE_AUDIO_VIDEO_QUALITY_PRESETS)[number];

/** Lowest constant frame rate allowed (prevents 1 fps mobile decoder stalls). */
export const IMAGE_AUDIO_VIDEO_MIN_FPS = 5;

/** Highest constant frame rate allowed. */
export const IMAGE_AUDIO_VIDEO_MAX_FPS = 60;
