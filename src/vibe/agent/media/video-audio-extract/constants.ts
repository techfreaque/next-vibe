/**
 * Video Audio Extract Constants
 *
 * Client-safe: no server-only imports.
 */

/** Primary alias used to register the extract_video_audio AI tool */
export const VIDEO_AUDIO_EXTRACT_ALIAS = "extract_video_audio" as const;

/** Most bytes read from the source video, like the other video tools. */
export const VIDEO_AUDIO_EXTRACT_MAX_BYTES = 500 * 1024 * 1024;

/** Longest sound track written: 2 hours, like image_audio_to_video. */
export const VIDEO_AUDIO_EXTRACT_MAX_SECONDS = 2 * 60 * 60;
