/**
 * Video + Audio Mux Constants
 *
 * Client-safe: no server-only imports.
 */

/** Primary alias used to register the mux_video_audio AI tool */
export const VIDEO_AUDIO_MUX_ALIAS = "mux_video_audio" as const;

/** How to handle any existing sound track on the video. */
export const VIDEO_AUDIO_MUX_MODES = ["replace", "mix"] as const;
export type VideoAudioMuxMode = (typeof VIDEO_AUDIO_MUX_MODES)[number];
export const DEFAULT_VIDEO_AUDIO_MUX_MODE: VideoAudioMuxMode = "replace";

/** How to fit the audio track to the video length. */
export const VIDEO_AUDIO_MUX_FITS = ["trim", "loop"] as const;
export type VideoAudioMuxFit = (typeof VIDEO_AUDIO_MUX_FITS)[number];
export const DEFAULT_VIDEO_AUDIO_MUX_FIT: VideoAudioMuxFit = "trim";

/** Volume multiplier bounds for audio mixing / replacement. */
export const VIDEO_AUDIO_MUX_MIN_VOLUME = 0;
export const VIDEO_AUDIO_MUX_MAX_VOLUME = 4;

/** Longest output video: 30 minutes, like concat_video. */
export const VIDEO_AUDIO_MUX_MAX_SECONDS = 30 * 60;

/** Most bytes read for the source video. */
export const VIDEO_AUDIO_MUX_MAX_VIDEO_BYTES = 500 * 1024 * 1024;

/** Most bytes read for the source audio. */
export const VIDEO_AUDIO_MUX_MAX_AUDIO_BYTES = 250 * 1024 * 1024;

/** Longest side when re-encoding non-H.264 input video. */
export const VIDEO_AUDIO_MUX_MAX_DIMENSION = 1920;
