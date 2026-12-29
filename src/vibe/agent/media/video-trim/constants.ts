/**
 * Video Trim Constants
 *
 * Client-safe: no server-only imports.
 */

/** Primary alias used to register the trim_video AI tool */
export const VIDEO_TRIM_ALIAS = "trim_video" as const;

/** Longest output segment allowed: 30 minutes, like concat_video. */
export const VIDEO_TRIM_MAX_SECONDS = 30 * 60;

/** Most bytes read from the source video. */
export const VIDEO_TRIM_MAX_BYTES = 500 * 1024 * 1024;

/** Longest side of a re-encoded output frame; larger sources are scaled down. */
export const VIDEO_TRIM_MAX_DIMENSION = 1920;
