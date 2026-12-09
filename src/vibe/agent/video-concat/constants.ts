/**
 * Video Concat Constants
 */

/** Primary alias used to register the concat_video AI tool */
export const VIDEO_CONCAT_ALIAS = "concat_video" as const;

/** Most clips one join takes. */
export const VIDEO_CONCAT_MAX_CLIPS = 20;

/** Longest joined file: 30 minutes. */
export const VIDEO_CONCAT_MAX_SECONDS = 30 * 60;

/** Most bytes read across all clips. */
export const VIDEO_CONCAT_MAX_BYTES = 500 * 1024 * 1024;

/** Longest side of a re-encoded join; larger first clips are scaled down. */
export const VIDEO_CONCAT_MAX_DIMENSION = 1920;
