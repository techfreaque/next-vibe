/**
 * Stored-file owner index.
 *
 * Stored files (S3/MinIO on prod, local disk in dev) are not rows, so finding
 * every file one account or guest lead owns meant listing the whole bucket
 * (storage purge, prod 12-19: 4,467 namespaces in 94 s per account deletion).
 * This table maps each owned file (metadata `uploadedBy` / `leadId`) to its
 * object: written by the storage adapter BEFORE the metadata object (a failed
 * insert fails the write), removed after the metadata object is deleted.
 * Files without an owner (thread namespaces) need no row: their namespace
 * names them. A stale row is harmless; readers re-read the metadata.
 */

import {
  index,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const storedFileOwners = pgTable(
  "stored_file_owners",
  {
    /** Storage namespace (thread id, standalone tool namespace, cache). */
    threadId: text("thread_id").notNull(),
    fileId: text("file_id").notNull(),
    /** Stored name `{fileId}.{ext}`: object key `{threadId}/{filename}`. */
    filename: text("filename").notNull(),
    /** Metadata `uploadedBy`. Text like the metadata (no FK: rows outlive users until purged). */
    userId: text("user_id"),
    /** Metadata `leadId` (incognito / guest media). */
    leadId: text("lead_id"),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.threadId, table.fileId] }),
    index("stored_file_owners_user_idx").on(table.userId),
    index("stored_file_owners_lead_idx").on(table.leadId),
  ],
);

export type StoredFileOwner = typeof storedFileOwners.$inferSelect;
