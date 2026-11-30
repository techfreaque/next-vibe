/**
 * Storage purge: pure matching logic.
 *
 * A stored file belongs to a pending purge job when ANY holds:
 * - its namespace is one of the job's deleted thread namespaces
 * - `uploadedBy` is the job's deleted account id
 * - `leadId` is one of the job's leads
 * Files that fail the path-safety checks are never touched: their metadata
 * could point the delete at a key outside their own namespace.
 */

import type { FileMetadata } from "../index";

const SAFE_NAMESPACE = /^[a-z0-9_-]+$/i;
const SAFE_FILENAME = /^[a-z0-9_-]+(?:\.[a-z0-9]+)?$/i;

export interface PurgeOwners {
  jobId: string;
  userId: string | null;
  leadIds: readonly string[];
  threadIds: readonly string[];
}

export interface PurgeIndex {
  byThread: Map<string, string>;
  byUser: Map<string, string>;
  byLead: Map<string, string>;
}

/** Owner lookups across all jobs of a run (ids compared lowercase). */
export function buildPurgeIndex(jobs: readonly PurgeOwners[]): PurgeIndex {
  const index: PurgeIndex = {
    byThread: new Map(),
    byUser: new Map(),
    byLead: new Map(),
  };
  for (const job of jobs) {
    for (const threadId of job.threadIds) {
      index.byThread.set(threadId.toLowerCase(), job.jobId);
    }
    if (job.userId) {
      index.byUser.set(job.userId.toLowerCase(), job.jobId);
    }
    for (const leadId of job.leadIds) {
      index.byLead.set(leadId.toLowerCase(), job.jobId);
    }
  }
  return index;
}

/** A file whose metadata can be deleted without escaping its namespace. */
export function isSafeStoredFile(
  file: FileMetadata,
  namespace: string,
): boolean {
  return (
    file.threadId === namespace &&
    SAFE_NAMESPACE.test(namespace) &&
    SAFE_FILENAME.test(file.filename) &&
    SAFE_FILENAME.test(file.id)
  );
}

/** The job a file belongs to, or null when no pending purge owns it. */
export function matchPurgeJob(
  file: Pick<FileMetadata, "threadId" | "uploadedBy" | "leadId">,
  index: PurgeIndex,
): string | null {
  return (
    index.byThread.get(file.threadId.toLowerCase()) ??
    (file.uploadedBy
      ? index.byUser.get(file.uploadedBy.toLowerCase())
      : undefined) ??
    (file.leadId ? index.byLead.get(file.leadId.toLowerCase()) : undefined) ??
    null
  );
}
