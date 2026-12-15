/**
 * Video Frame Constants
 *
 * Client-safe: no server-only imports.
 */

/** Primary alias used to register the extract_video_frame AI tool */
export const VIDEO_FRAME_ALIAS = "extract_video_frame" as const;

/** Which frame to take: the first, the last, or the one at a timestamp. */
export const VIDEO_FRAME_POSITIONS = ["first", "last", "timestamp"] as const;
export type VideoFramePosition = (typeof VIDEO_FRAME_POSITIONS)[number];

/** Without a position or timestamp: the last frame (next clip's start frame). */
export const DEFAULT_VIDEO_FRAME_POSITION: VideoFramePosition = "last";

/** "14.9", "0:14.9" or "1:02:03.5" (seconds, m:ss or h:mm:ss, decimals ok). */
export const VIDEO_FRAME_TIMESTAMP_PATTERN =
  /^\s*(?:(?:(\d{1,2}):)?(\d{1,3}):)?(\d{1,5}(?:[.,]\d{1,3})?)\s*$/;

/** Most bytes read from the source video. */
export const VIDEO_FRAME_MAX_BYTES = 500 * 1024 * 1024;
