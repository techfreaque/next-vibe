/**
 * DB side of the stored-file owner index (see ./db.ts). The storage adapters
 * call it from writeFileMetadata / deleteFile / deleteFileMetadata, so every
 * upload, multipart completion and metadata rewrite is covered in one place.
 */

import "server-only";

import { and, eq, inArray, or, type SQL } from "drizzle-orm";
import { db } from "next-vibe/database";

import type { FileMetadata, StoredFileOwnerIndex } from "../index";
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

/** Drop the row of a file whose metadata object is gone. */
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

export const storedFileOwnerIndex: StoredFileOwnerIndex = {
  record: recordStoredFileOwner,
  forget: forgetStoredFileOwner,
};
