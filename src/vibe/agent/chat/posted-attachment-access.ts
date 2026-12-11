/**
 * Attachments on a posted message are client-written URLs. A storage URL the
 * caller does not own would later be read into the model (and rendered to
 * every thread viewer), so before a message is stored its storage
 * attachments must point at the caller's own files or at files of the thread
 * the caller is posting into (write access to that thread is already checked).
 */

import type { JwtPayloadType } from "next-vibe/identity/auth/types";

import type { MessageMetadata } from "./db";
import { checkStorageFileAccess, parseStorageUrl } from "./storage/url-utils";

type StorageRef = { threadId: string; fileId: string };
type AccessCheck = (ref: StorageRef, user: JwtPayloadType) => Promise<boolean>;

const defaultAccessCheck: AccessCheck = async (ref, user) =>
  (await checkStorageFileAccess(ref, user)) === "allowed";

/**
 * `metadata` without attachments whose storage URL names another thread's
 * file the caller does not own. Non-storage URLs are left to the fetch-time
 * SSRF guard.
 */
export async function withOwnedPostedAttachments(
  metadata: MessageMetadata,
  threadId: string,
  user: JwtPayloadType,
  canRead: AccessCheck = defaultAccessCheck,
): Promise<MessageMetadata> {
  if (!metadata.attachments?.length) {
    return metadata;
  }
  const kept: NonNullable<MessageMetadata["attachments"]> = [];
  for (const attachment of metadata.attachments) {
    const ref = parseStorageUrl(attachment.url);
    if (!ref || ref.threadId === threadId || (await canRead(ref, user))) {
      kept.push(attachment);
    }
  }
  return { ...metadata, attachments: kept };
}
