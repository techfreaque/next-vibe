import "server-only";

import { getStorageAdapter } from "../../../chat/storage";
import { readMp4DurationSeconds } from "../../video-generation/mp4-duration";
import { mediaFileExtension } from "./repository";
import type { MediaJobKind, RetrievedJob } from "./retrieve";

/** Staging a retried receipt writes the same storage key. */
export async function storeRecoveredMedia(
  params: {
    kind: MediaJobKind;
    fileId: string;
    threadId: string;
    userId: string;
  },
  file: Extract<RetrievedJob, { state: "ready" }>,
): Promise<{ url: string; seconds: number | undefined }> {
  const { kind, fileId, threadId, userId } = params;
  const { url } = await getStorageAdapter().uploadFile(file.bytes, {
    filename: `generated-${kind}.${mediaFileExtension(file.mimeType, kind)}`,
    mimeType: file.mimeType,
    fileId,
    threadId,
    userId,
  });
  return {
    url,
    seconds: kind === "video" ? readMp4DurationSeconds(file.bytes) : undefined,
  };
}
