import { MAX_UPLOAD_BYTES } from "next-vibe/core/route/body-limit";

import { withHandledFileType } from "../../../chat/incognito/file-type-from-name";
import { usesLargeUpload } from "../../../chat/uploads/constants";
import { isBackingFileGone } from "./attachment-readability";

/**
 * Files at most this big are copied into memory the moment they are picked.
 * Larger ones cannot go inline anyway (the stream body limit) and video/audio
 * from the large-upload threshold goes to chat storage in parts.
 */
export const PICKED_FILE_COPY_MAX_BYTES = MAX_UPLOAD_BYTES;

export interface PickedFileCopyResult {
  /** The picked files: in-memory copies where possible, else the originals. */
  files: File[];
  /** Picked files the browser could not read even right after the pick. */
  gone: Array<{ index: number; bytes: number; errorName: string | null }>;
}

/**
 * Android in-app browsers (Twitter, Instagram WebViews) hand the page a File
 * backed by a content:// grant that can lapse or change before the send reads
 * it; the full read then fails with NotReadableError and the attachment is
 * lost (prod 12-19: 7 CHAT_ATTACHMENT_FILE_GONE in one hour, a guest's two
 * sends rolled back). Reading the bytes in the picker's change handler, while
 * the grant is fresh, makes every later read (draft save, send, resend) use
 * memory, never the original. A file the browser cannot read even now is
 * reported at once, so the user re-picks it before typing a message.
 */
export async function copyPickedFiles(
  picked: readonly File[],
): Promise<PickedFileCopyResult> {
  const files: File[] = [];
  const gone: PickedFileCopyResult["gone"] = [];
  for (const [index, file] of picked.entries()) {
    if (usesLargeUpload(file) || file.size > PICKED_FILE_COPY_MAX_BYTES) {
      files.push(file);
      continue;
    }
    try {
      const bytes = await file.arrayBuffer();
      files.push(
        await withHandledFileType(
          new File([bytes], file.name, {
            type: file.type,
            lastModified: file.lastModified,
          }),
        ),
      );
    } catch (error) {
      const errorName = error instanceof Error ? error.name : null;
      if (isBackingFileGone(errorName)) {
        gone.push({ index, bytes: file.size, errorName });
      } else {
        // Not a lost grant: keep the file; the send path reports the error.
        files.push(file);
      }
    }
  }
  return { files, gone };
}
