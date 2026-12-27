/**
 * Stored files of a deleted item (Studio result, chat message, attachment).
 *
 * The item's row goes first, then its file. `recordFileDeletion` runs in the
 * transaction that deletes the row, so the row delete and the promise to
 * delete the file commit or roll back together. `purgeDeletedFiles` runs after
 * the commit; what it cannot delete stays queued for the storage-purge cron.
 *
 * Never delete a file inside the transaction: a rollback cannot bring it back,
 * and the storage adapter updates its owner index on a second connection.
 * PGlite has only one, so such a delete waited for itself until it timed out.
 */

import "server-only";

import type { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { enqueueStoragePurge } from "./enqueue";
import { StoragePurgeRepository } from "./repository";

/** One stored file, as parseStorageFileRef names it. */
export interface DeletedFileRef {
  threadId: string;
  filename: string;
}

/** Queue single files for deletion; null when there is none. */
export async function recordFileDeletion(
  database: Pick<typeof db, "insert">,
  files: readonly DeletedFileRef[],
): Promise<string | null> {
  return enqueueStoragePurge(database, {
    reason: "fileDeletion",
    userId: null,
    leadIds: [],
    threadIds: files.map(({ threadId, filename }) => `${threadId}/${filename}`),
  });
}

/**
 * Delete the queued files now, after the commit. Never throws: a failure is
 * logged and the job stays queued.
 */
export async function purgeDeletedFiles(
  jobId: string | null,
  logger: EndpointLogger,
): Promise<void> {
  if (jobId) {
    await StoragePurgeRepository.runJobsNow([jobId], logger);
  }
}
