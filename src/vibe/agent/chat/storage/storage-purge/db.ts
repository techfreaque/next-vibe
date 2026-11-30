/**
 * Storage purge queue.
 *
 * Stored files (S3/MinIO on prod, local disk in dev) are not rows, so a DB
 * cascade never reaches them. Every deletion that must also remove files
 * (account deletion, lead retention) enqueues one row here in the SAME
 * transaction as its DB deletes. The storage-purge cron task then deletes the
 * files, retrying until every listed owner is gone from storage.
 *
 * Owner ids are kept only until the job completes; a completed row keeps the
 * counts as an audit trail (no personal data).
 */

import {
  bigint,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

import { StoragePurgeReasonDB, StoragePurgeStatusDB } from "./constants";

export const storagePurgeJobs = pgTable(
  "storage_purge_jobs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    reason: text("reason", { enum: StoragePurgeReasonDB }).notNull(),
    status: text("status", { enum: StoragePurgeStatusDB })
      .notNull()
      .default("pending"),
    /**
     * Id of the deleted account: files whose `uploadedBy` matches go.
     * No FK on purpose, the user row is already gone. Cleared on completion.
     */
    userId: uuid("user_id"),
    /** Leads whose `leadId`-owned files go (incognito / guest media). */
    leadIds: jsonb("lead_ids").$type<string[]>().notNull().default([]),
    /** Thread namespaces deleted with the account: every file in them goes. */
    threadIds: jsonb("thread_ids").$type<string[]>().notNull().default([]),
    attempts: integer("attempts").notNull().default(0),
    filesDeleted: integer("files_deleted").notNull().default(0),
    bytesDeleted: bigint("bytes_deleted", { mode: "number" })
      .notNull()
      .default(0),
    lastError: text("last_error"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
    completedAt: timestamp("completed_at"),
  },
  (table) => [
    index("storage_purge_jobs_status_created_idx").on(
      table.status,
      table.createdAt,
    ),
  ],
);

export type StoragePurgeJob = typeof storagePurgeJobs.$inferSelect;
