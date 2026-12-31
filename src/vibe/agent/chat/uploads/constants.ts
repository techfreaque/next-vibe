/**
 * Large chat uploads: video and audio files bigger than one request body
 * (MAX_UPLOAD_BYTES) go to storage in parts before the message is sent, then
 * the message names the stored file. Kept dependency-free: the browser
 * (composer, send path) and the server (upload endpoint, stream intake) both
 * read these limits.
 */

import { MAX_UPLOAD_BYTES } from "next-vibe/core/route/body-limit";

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
 * Combined attachment size on a server thread from which all attachments are
 * pre-uploaded individually in parts before POST /ai-stream/stream. Keeps the
 * stream request tiny and lets mobile browsers retry individual files/parts
 * instead of losing a multi-megabyte batch on a single mid-upload drop.
 */
export const CHAT_PREUPLOAD_THRESHOLD_BYTES = 4 * MEGABYTE;

/**
 * Bytes per part: the smallest S3 multipart takes for every part except the
 * last, because a dropped connection costs the whole part it was sending
 * (prod F5sKToSkN1jwRv9T: 7 of 8 MiB lost after 18 s).
 */
export const CHAT_LARGE_UPLOAD_PART_BYTES = 5 * MEGABYTE;

/** Part size of upload sessions whose token does not name one yet. */
export const CHAT_LARGE_UPLOAD_UNNAMED_PART_BYTES = 8 * MEGABYTE;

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

/** Largest file size the parted pre-upload accepts for this MIME type. */
export function maxPreUploadBytes(mimeType: string): number {
  return isLargeUploadMediaType(mimeType)
    ? CHAT_LARGE_UPLOAD_MAX_BYTES
    : MAX_UPLOAD_BYTES;
}

/**
 * Split a message's picked files between parted pre-upload (`chat/uploads`)
 * and inline multipart fields on `POST /ai-stream/stream`.
 *
 * Large video/audio files always pre-upload (including incognito). On server
 * threads, when the remaining files total at least
 * `CHAT_PREUPLOAD_THRESHOLD_BYTES`, eligible files also pre-upload (up to
 * `CHAT_LARGE_UPLOAD_MAX_FILES` total, largest first if more than the cap)
 * so heavy multi-file batches upload one resilient part at a time instead of
 * one monolithic stream POST.
 */
export function splitPreUploadedAttachments<
  T extends { size: number; type: string },
>(
  files: readonly T[],
  options: { isIncognito: boolean },
): { preUpload: T[]; inline: T[] } {
  const preUploadSet = new Set<number>();
  let remainingBytes = 0;
  const eligibleRest: Array<{ index: number; size: number }> = [];

  for (let index = 0; index < files.length; index++) {
    const file = files[index];
    if (usesLargeUpload(file)) {
      preUploadSet.add(index);
    } else {
      remainingBytes += file.size;
      eligibleRest.push({ index, size: file.size });
    }
  }

  if (
    !options.isIncognito &&
    remainingBytes >= CHAT_PREUPLOAD_THRESHOLD_BYTES
  ) {
    const availableSlots = Math.max(
      0,
      CHAT_LARGE_UPLOAD_MAX_FILES - preUploadSet.size,
    );
    if (availableSlots > 0 && eligibleRest.length > 0) {
      const toPromote =
        eligibleRest.length <= availableSlots
          ? eligibleRest
          : [...eligibleRest]
              .toSorted((a, b) => b.size - a.size)
              .slice(0, availableSlots);
      for (const item of toPromote) {
        preUploadSet.add(item.index);
      }
    }
  }

  const preUpload: T[] = [];
  const inline: T[] = [];
  for (let index = 0; index < files.length; index++) {
    const file = files[index];
    if (preUploadSet.has(index)) {
      preUpload.push(file);
    } else {
      inline.push(file);
    }
  }
  return { preUpload, inline };
}

/** Parts a file of `size` bytes is split into. */
export function largeUploadPartCount(size: number): number {
  return Math.max(1, Math.ceil(size / CHAT_LARGE_UPLOAD_PART_BYTES));
}
