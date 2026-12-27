export const STORAGE_PURGE_TASK_ID = "storage-purge";
export const STORAGE_PURGE_OWNER_AUDIT_TASK_ID = "storage-purge-owner-audit";

export const StoragePurgeReasonDB = [
  "accountDeletion",
  "leadRetention",
  "threadDeletion",
  "fileDeletion",
  // A moderator removed the file: it goes even if another entry uses it.
  "fileRemoval",
] as const;
export type StoragePurgeReason = (typeof StoragePurgeReasonDB)[number];

export const StoragePurgeStatusDB = [
  "pending",
  "pendingOwnerAudit",
  // Single files. A status of its own: a node still on the previous build
  // must not take such a job for a thread purge and complete it.
  "pendingFiles",
  "completed",
] as const;
export type StoragePurgeStatus = (typeof StoragePurgeStatusDB)[number];

/** Pending jobs handled per run; the rest waits for the next run. */
export const STORAGE_PURGE_JOB_BATCH = 50;

/** Files deleted between short pauses, to keep S3 request bursts small. */
export const STORAGE_PURGE_DELETE_CHUNK = 25;
export const STORAGE_PURGE_PAUSE_MS = 200;

/** Single files looked up together before they are deleted. */
export const STORAGE_PURGE_FILE_BATCH = 100;
