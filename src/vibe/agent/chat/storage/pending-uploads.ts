/**
 * Files whose upload is still running in this process.
 *
 * A turn starts answering before its attachments are stored, and it names
 * them to the model by their final path. A tool that opens such a path has to
 * wait for the upload instead of reading "not found".
 */

const pending = new Map<string, Promise<void>>();

/** Hold reads of these file ids until `upload` settles, either way. */
export function trackPendingUpload<T>(
  fileIds: readonly string[],
  upload: Promise<T>,
): void {
  const clear = (): void => {
    for (const fileId of fileIds) {
      pending.delete(fileId);
    }
  };
  const settled = upload.then(clear, clear);
  for (const fileId of fileIds) {
    pending.set(fileId, settled);
  }
}

/** Resolves once the stored file name's upload is over (at once if none runs). */
export async function pendingUploadSettled(filename: string): Promise<void> {
  await pending.get(filename.split(".")[0] ?? filename);
}
