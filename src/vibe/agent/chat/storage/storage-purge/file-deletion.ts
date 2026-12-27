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

import { and, eq, sql } from "drizzle-orm";
import { trackBackgroundWork } from "next-vibe/core/utils/background-work";
import type { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { storagePurgeJobs } from "./db";
import { enqueueStoragePurge } from "./enqueue";
import { StoragePurgeRepository } from "./repository";

/** One stored file, as parseStorageFileRef names it. */
export interface DeletedFileRef {
  threadId: string;
  filename: string;
}

function fileKey({ threadId, filename }: DeletedFileRef): string {
  return `${threadId}/${filename}`;
}

/**
 * Queue single files for deletion; null when there is none. A file another
 * entry still uses when the purge gets to it stays (./file-references.ts),
 * except with `fileRemoval`: what a moderator removed goes everywhere.
 */
export async function recordFileDeletion(
  database: Pick<typeof db, "insert">,
  files: readonly DeletedFileRef[],
  reason: "fileDeletion" | "fileRemoval" = "fileDeletion",
): Promise<string | null> {
  return enqueueStoragePurge(database, {
    reason,
    userId: null,
    leadIds: [],
    threadIds: files.map(fileKey),
  });
}

/** Whether the file waits for its deletion: it is served to nobody anymore. */
export async function isFileQueuedForDeletion(
  database: Pick<typeof db, "select">,
  file: DeletedFileRef,
): Promise<boolean> {
  const [queued] = await database
    .select({ id: storagePurgeJobs.id })
    .from(storagePurgeJobs)
    .where(
      and(
        eq(storagePurgeJobs.status, "pendingFiles"),
        sql`${storagePurgeJobs.threadIds} @> ${JSON.stringify([fileKey(file)])}::jsonb`,
      ),
    )
    .limit(1);
  return queued !== undefined;
}

/**
 * Start deleting the queued files, after the commit. Nobody waits for it: the
 * files are refused from the commit on, and finding out who else uses one can
 * take seconds. A failure is logged and the job stays queued.
 */
export function purgeDeletedFiles(
  jobId: string | null,
  logger: EndpointLogger,
): void {
  if (jobId) {
    trackBackgroundWork(StoragePurgeRepository.runJobsNow([jobId], logger));
  }
}
