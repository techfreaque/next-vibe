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

/** Quality presets when re-encoding in concat_video. */
export const VIDEO_CONCAT_QUALITY_PRESETS = [
  "compact",
  "balanced",
  "high",
] as const;

export type VideoConcatQuality = (typeof VIDEO_CONCAT_QUALITY_PRESETS)[number];

/** Lowest constant frame rate allowed (prevents 1 fps mobile decoder stalls). */
export const VIDEO_CONCAT_MIN_FPS = 5;

/** Highest constant frame rate allowed. */
export const VIDEO_CONCAT_MAX_FPS = 60;

/** Transition effects available between joined clips. */
export const VIDEO_CONCAT_TRANSITIONS = [
  "none",
  "crossfade",
  "fadeToBlack",
] as const;

export type VideoConcatTransition = (typeof VIDEO_CONCAT_TRANSITIONS)[number];

/** Default transition mode: hard cut (preserves stream copy when clips match). */
export const VIDEO_CONCAT_DEFAULT_TRANSITION: VideoConcatTransition = "none";

/** Default transition duration in seconds when a transition is enabled. */
export const VIDEO_CONCAT_DEFAULT_TRANSITION_DURATION = 0.5;

/** Shortest allowed transition duration in seconds. */
export const VIDEO_CONCAT_MIN_TRANSITION_DURATION = 0.1;

/** Longest allowed transition duration in seconds. */
export const VIDEO_CONCAT_MAX_TRANSITION_DURATION = 5;
