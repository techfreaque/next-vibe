import { fileToBase64 } from "../../../chat/incognito/file-utils";

interface UnreadableAttachment {
  index: number;
  bytes: number;
  errorName: string | null;
}

/** Detect a missing or changed backing file without allocating the whole upload. */
export async function findUnreadableAttachment(
  files: readonly File[],
): Promise<UnreadableAttachment | null> {
  for (const [index, file] of files.entries()) {
    try {
      // A browser can keep the selected File after the underlying file becomes
      // unavailable. Reading a small slice checks the handle before navigation.
      const sample = file.slice(0, 1);
      if (typeof sample.arrayBuffer === "function") {
        await sample.arrayBuffer();
      } else {
        await fileToBase64(sample);
      }
    } catch (error) {
      return {
        index,
        bytes: file.size,
        errorName: error instanceof Error ? error.name : null,
      };
    }
  }
  return null;
}

/**
 * The browser says the picked file itself is gone (deleted, moved, or its
 * Android content permission lapsed): the DOM File API reports that as
 * NotFoundError or NotReadableError. Nothing in our code can read it again;
 * the user gets a toast and the draft keeps the readable files. Any other
 * error name stays an error.
 */
export function isBackingFileGone(errorName: string | null): boolean {
  return errorName === "NotFoundError" || errorName === "NotReadableError";
}
