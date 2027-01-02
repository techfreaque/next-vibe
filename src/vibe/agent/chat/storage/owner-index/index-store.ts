/**
 * DB side of the stored-file owner index (see ./db.ts). The storage adapters
 * call it from writeFileMetadata / deleteFile / deleteFileMetadata, so every
 * upload, multipart completion and metadata rewrite is covered in one place.
 */

import "server-only";

import { and, desc, eq, inArray, notExists, or, type SQL } from "drizzle-orm";
import { db } from "next-vibe/database";

import { isChatMediaName, isMediaNameOfPath } from "../chat-media-names";
import { incognitoChatViewers } from "../chat-pass/db";
import type { FileMetadata, StoredFileOwnerIndex } from "../index";
import { buildStorageFilePath } from "../storage-url";
import { type StoredFileOwner, storedFileOwners } from "./db";

/** Insert or refresh the row of one owned file. Unowned files are skipped. */
export async function recordStoredFileOwner(
  file: Pick<
    FileMetadata,
    "id" | "threadId" | "filename" | "uploadedBy" | "leadId"
  >,
): Promise<void> {
  if (!file.uploadedBy && !file.leadId) {
    return;
  }
  const owner = {
    filename: file.filename,
    userId: file.uploadedBy ?? null,
    leadId: file.leadId ?? null,
    updatedAt: new Date(),
  };
  await db
    .insert(storedFileOwners)
    .values({ threadId: file.threadId, fileId: file.id, ...owner })
    .onConflictDoUpdate({
      target: [storedFileOwners.threadId, storedFileOwners.fileId],
      set: owner,
    });
}

/**
 * Drop the row of a file whose metadata object is gone, and with the chat's
 * last file whoever could open it (../chat-pass/db).
 */
export async function forgetStoredFileOwner(
  file: Pick<FileMetadata, "id" | "threadId">,
): Promise<void> {
  await db
    .delete(storedFileOwners)
    .where(
      and(
        eq(storedFileOwners.threadId, file.threadId),
        eq(storedFileOwners.fileId, file.id),
      ),
    );
  await db
    .delete(incognitoChatViewers)
    .where(
      and(
        eq(incognitoChatViewers.threadId, file.threadId.toLowerCase()),
        notExists(
          db
            .select({ fileId: storedFileOwners.fileId })
            .from(storedFileOwners)
            .where(eq(storedFileOwners.threadId, file.threadId)),
        ),
      ),
    );
}

/** Rows of every file owned by one of these users or leads. */
export async function listStoredFilesByOwner(owners: {
  userIds: readonly string[];
  leadIds: readonly string[];
}): Promise<StoredFileOwner[]> {
  const filters: SQL[] = [];
  if (owners.userIds.length > 0) {
    filters.push(inArray(storedFileOwners.userId, [...owners.userIds]));
  }
  if (owners.leadIds.length > 0) {
    filters.push(inArray(storedFileOwners.leadId, [...owners.leadIds]));
  }
  if (filters.length === 0) {
    return [];
  }
  return await db
    .select()
    .from(storedFileOwners)
    .where(or(...filters));
}

/**
 * The newest stored file with this exact name that the user or lead owns, in
 * any namespace. The short name a model reads for a file finds it too: a note
 * carries such names into other chats, where models build links from them
 * (prod sncwfMX1wwicOPpJ 2026-12-31).
 */
export async function findOwnedStoredFile(
  filename: string,
  owner: { userId: string | null; leadId: string | null },
): Promise<Pick<StoredFileOwner, "threadId" | "filename"> | null> {
  const owners: SQL[] = [];
  if (owner.userId) {
    owners.push(eq(storedFileOwners.userId, owner.userId));
  }
  if (owner.leadId) {
    owners.push(eq(storedFileOwners.leadId, owner.leadId));
  }
  if (owners.length === 0) {
    return null;
  }
  if (isChatMediaName(filename)) {
    const own = await db
      .select()
      .from(storedFileOwners)
      .where(or(...owners))
      .orderBy(desc(storedFileOwners.updatedAt));
    return (
      own.find((file) =>
        isMediaNameOfPath(
          filename,
          buildStorageFilePath(file.threadId, file.filename),
        ),
      ) ?? null
    );
  }
  const [file] = await db
    .select({
      threadId: storedFileOwners.threadId,
      filename: storedFileOwners.filename,
    })
    .from(storedFileOwners)
    .where(and(eq(storedFileOwners.filename, filename), or(...owners)))
    .orderBy(desc(storedFileOwners.updatedAt))
    .limit(1);
  return file ?? null;
}

/** Whether anybody owns a stored file of this name. */
export async function isStoredFileName(filename: string): Promise<boolean> {
  const [file] = await db
    .select({ filename: storedFileOwners.filename })
    .from(storedFileOwners)
    .where(eq(storedFileOwners.filename, filename))
    .limit(1);
  return file !== undefined;
}

export const storedFileOwnerIndex: StoredFileOwnerIndex = {
  record: recordStoredFileOwner,
  forget: forgetStoredFileOwner,
};
