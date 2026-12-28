/**
 * Attachments on a posted message are client-written URLs. A storage URL the
 * caller does not own would later be read into the model (and rendered to
 * every thread viewer), so before a message is stored its storage
 * attachments must point at the caller's own files or at files of the thread
 * the caller is posting into (write access to that thread is already checked).
 *
 * An own file of another chat is copied into this thread. Files follow the
 * chat they are stored under, so whoever sees the message also sees the file,
 * and nobody gets into the other chat through it.
 */

import type { JwtPayloadType } from "next-vibe/identity/auth/types";

import type { MessageMetadata } from "./db";
import { getStorageAdapter } from "./storage/index";
import { mayReadStorageFile, parseStorageUrl } from "./storage/url-utils";

type Attachment = NonNullable<MessageMetadata["attachments"]>[number];

/** The caller's own file as a new file of `threadId`; null when not theirs. */
async function copyIntoThread(
  attachment: Attachment,
  ref: { threadId: string; fileId: string },
  threadId: string,
  user: JwtPayloadType,
): Promise<Attachment | null> {
  const storage = getStorageAdapter();
  const metadata = await storage.getFileMetadata(ref.fileId, ref.threadId, {
    strict: true,
  });
  // Not checkStorageFileAccess: an admin may read every file, but must not
  // publish someone else's by posting its link.
  if (!metadata || !(await mayReadStorageFile(metadata, user))) {
    return null;
  }
  // Metadata can outlive its file. Only a missing file is dropped here.
  if ((await storage.getFileSize(ref.threadId, metadata.filename)) === null) {
    return null;
  }
  const copy = await storage.copyFile(metadata, {
    filename: metadata.originalFilename,
    mimeType: metadata.mimeType,
    threadId,
    userId: user.isPublic ? undefined : user.id,
    leadId: user.isPublic ? user.leadId : undefined,
  });
  return { ...attachment, url: copy.url };
}

/**
 * `metadata` without attachments whose storage URL names another thread's
 * file the caller does not own. Non-storage URLs are left to the fetch-time
 * SSRF guard.
 */
export async function withOwnedPostedAttachments(
  metadata: MessageMetadata,
  threadId: string,
  user: JwtPayloadType,
): Promise<MessageMetadata> {
  if (!metadata.attachments?.length) {
    return metadata;
  }
  const kept: Attachment[] = [];
  for (const attachment of metadata.attachments) {
    const ref = parseStorageUrl(attachment.url);
    if (!ref || ref.threadId === threadId) {
      kept.push(attachment);
      continue;
    }
    const copy = await copyIntoThread(attachment, ref, threadId, user);
    if (copy) {
      kept.push(copy);
    }
  }
  return { ...metadata, attachments: kept };
}
