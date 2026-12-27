import { sql } from "drizzle-orm";
import {
  foreignKey,
  index,
  pgTable,
  primaryKey,
  text,
  uuid,
} from "drizzle-orm/pg-core";

import { chatMessages } from "../../../chat/db";
import { storedFileOwners } from "../../../chat/storage/owner-index/db";

/** Search text from an attachment. The message and the stored file both own
 * its lifetime. Upload contents stay out of the embedding and Cortex sync. */
export const cortexUploadText = pgTable(
  "cortex_upload_text",
  {
    messageId: uuid("message_id")
      .notNull()
      .references(() => chatMessages.id, { onDelete: "cascade" }),
    storageThreadId: text("storage_thread_id").notNull(),
    storageFileId: text("storage_file_id").notNull(),
    sourceUrl: text("source_url").notNull(),
    path: text("path").notNull(),
    content: text("content").notNull(),
  },
  (table) => [
    primaryKey({
      columns: [table.messageId, table.storageThreadId, table.storageFileId],
    }),
    foreignKey({
      columns: [table.storageThreadId, table.storageFileId],
      foreignColumns: [storedFileOwners.threadId, storedFileOwners.fileId],
      name: "cortex_upload_text_stored_file_fk",
    }).onDelete("cascade"),
    index("cortex_upload_text_storage_idx").on(
      table.storageThreadId,
      table.storageFileId,
    ),
    index("cortex_upload_text_content_idx").using(
      "gin",
      sql`to_tsvector('simple', ${table.content})`,
    ),
  ],
);
