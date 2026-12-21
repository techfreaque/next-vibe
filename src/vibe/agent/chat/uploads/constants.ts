/**
 * Large chat uploads: video and audio files bigger than one request body
 * (MAX_UPLOAD_BYTES) go to storage in parts before the message is sent, then
 * the message names the stored file. Kept dependency-free: the browser
 * (composer, send path) and the server (upload endpoint, stream intake) both
 * read these limits.
 */

const MEGABYTE = 1024 * 1024;

/** Largest video or audio file one large upload stores. */
export const CHAT_LARGE_UPLOAD_MAX_BYTES = 500 * MEGABYTE;

/** Maximum number of large stored attachments allowed on one message. */
export const CHAT_LARGE_UPLOAD_MAX_FILES = 10;

/**
 * Video and audio files from this size on take the parted upload; smaller
 * ones stay in the message request. Well under the request limit, so a
 * message with a mid-sized video still leaves room for photos and text.
 */
export const CHAT_LARGE_UPLOAD_THRESHOLD_BYTES = 16 * MEGABYTE;

/**
 * Bytes per part. S3 multipart needs at least 5 MiB for every part except
 * the last; each part request stays far below the request body limit.
 */
export const CHAT_LARGE_UPLOAD_PART_BYTES = 8 * MEGABYTE;

/** Hours an upload session token stays valid. */
export const CHAT_LARGE_UPLOAD_SESSION_HOURS = 24;

/** Upload sessions this old are aborted by storage cleanup. */
export const CHAT_LARGE_UPLOAD_STALE_MS =
  CHAT_LARGE_UPLOAD_SESSION_HOURS * 60 * 60 * 1000;

/** Largest number of parts one upload can have. */
export const CHAT_LARGE_UPLOAD_MAX_PARTS = Math.ceil(
  CHAT_LARGE_UPLOAD_MAX_BYTES / CHAT_LARGE_UPLOAD_PART_BYTES,
);

/** True for a media type the parted upload accepts (video or audio). */
export function isLargeUploadMediaType(mimeType: string): boolean {
  const mediaType = mimeType.split(";", 1)[0]?.trim().toLowerCase() ?? "";
  return mediaType.startsWith("video/") || mediaType.startsWith("audio/");
}

/** True when a picked file goes to storage before the message is sent. */
export function usesLargeUpload(file: { size: number; type: string }): boolean {
  return (
    isLargeUploadMediaType(file.type) &&
    file.size >= CHAT_LARGE_UPLOAD_THRESHOLD_BYTES
  );
}

/** Parts a file of `size` bytes is split into. */
export function largeUploadPartCount(size: number): number {
  return Math.max(1, Math.ceil(size / CHAT_LARGE_UPLOAD_PART_BYTES));
}
