/**
 * Audio Trim Constants
 *
 * Client-safe: no server-only imports.
 */

/** Primary alias used to register the trim_audio AI tool */
export const AUDIO_TRIM_ALIAS = "trim_audio" as const;

/** Longest output segment: 2 hours, like concat_audio. */
export const AUDIO_TRIM_MAX_SECONDS = 2 * 60 * 60;

/** Most bytes read from the source (a video's sound track is accepted too). */
export const AUDIO_TRIM_MAX_BYTES = 500 * 1024 * 1024;
