/**
 * Documents database schema
 * Files attached to any business record of a company. The bytes live in the
 * row (bytea), like the accounting originals archive, so backups and company
 * exports carry them without a separate object store.
 */

import { sql } from "drizzle-orm";
import {
  customType,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "next-vibe/identity/user/db";

import { companies } from "@/companies/db";

import { AttachmentRecordTypeDB } from "./enum";

const bytea = customType<{ data: Buffer; driverData: Uint8Array }>({
  dataType: () => "bytea",
  fromDriver: (bytes) => Buffer.from(bytes),
});

export const recordAttachments = pgTable(
  "record_attachments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    /** Kind of record the file belongs to (AttachmentRecordType key). */
    recordType: text("record_type", { enum: AttachmentRecordTypeDB }).notNull(),
    /** Id of the record; soft reference, validated against the company on upload. */
    recordId: uuid("record_id").notNull(),
    filename: text("filename").notNull(),
    folder: text("folder"),
    mimeType: text("mime_type").notNull(),
    length: integer("length").notNull(),
    sha256: text("sha256").notNull(),
    contents: bytea("contents").notNull(),
    note: text("note"),
    tags: jsonb("tags").$type<string[]>().notNull().default([]),
    uploadedByUserId: uuid("uploaded_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    /** Soft delete: removed files stay for the audit trail until retention allows purge. */
    deletedAt: timestamp("deleted_at"),
    deletedByUserId: uuid("deleted_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
  },
  (row) => [
    index("record_attachments_record_idx").on(
      row.companyId,
      row.recordType,
      row.recordId,
    ),
    index("record_attachments_company_created_idx").on(
      row.companyId,
      row.createdAt,
    ),
    index("record_attachments_company_sha_idx").on(row.companyId, row.sha256),
    // One live copy of the same bytes per record (concurrent uploads).
    uniqueIndex("record_attachments_live_sha_uq")
      .on(row.companyId, row.recordType, row.recordId, row.sha256)
      .where(sql`${row.deletedAt} is null`),
  ],
);

export type RecordAttachment = typeof recordAttachments.$inferSelect;
export type NewRecordAttachment = typeof recordAttachments.$inferInsert;
