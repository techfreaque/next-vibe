/**
 * Enqueue a storage purge inside the caller's transaction, so the DB delete
 * and the promise to delete its files commit (or roll back) together.
 */

import "server-only";

import type { db } from "next-vibe/database";

import type { StoragePurgeReason } from "./constants";
import { storagePurgeJobs } from "./db";

/** Jobs of these reasons name single files instead of owners. */
export function isSingleFileReason(reason: StoragePurgeReason): boolean {
  return reason === "fileDeletion" || reason === "fileRemoval";
}

export interface StoragePurgeInput {
  reason: StoragePurgeReason;
  /** Deleted account id (matches `uploadedBy`), null for lead-only purges. */
  userId: string | null;
  leadIds: string[];
  /** Whole namespaces; `threadId/filename` of single files (isSingleFileReason). */
  threadIds: string[];
}

export async function enqueueStoragePurge(
  database: Pick<typeof db, "insert">,
  input: StoragePurgeInput,
): Promise<string | null> {
  const leadIds = [...new Set(input.leadIds.map((id) => id.toLowerCase()))];
  const threadIds = [...new Set(input.threadIds)];
  if (!input.userId && leadIds.length === 0 && threadIds.length === 0) {
    return null;
  }
  const [row] = await database
    .insert(storagePurgeJobs)
    .values({
      reason: input.reason,
      status: isSingleFileReason(input.reason) ? "pendingFiles" : "pending",
      userId: input.userId,
      leadIds,
      threadIds,
    })
    .returning({ id: storagePurgeJobs.id });
  return row?.id ?? null;
}
