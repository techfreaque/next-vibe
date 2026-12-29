/**
 * Audio Concat Constants
 */

/** Primary alias used to register the concat_audio AI tool */
export const AUDIO_CONCAT_ALIAS = "concat_audio" as const;

/** Most clips one join takes. */
export const AUDIO_CONCAT_MAX_CLIPS = 50;

/** Longest joined file: 2 hours. */
export const AUDIO_CONCAT_MAX_SECONDS = 2 * 60 * 60;

/** Most bytes read across all clips (2 h at 256 kbps fits). */
export const AUDIO_CONCAT_MAX_BYTES = 250 * 1024 * 1024;
