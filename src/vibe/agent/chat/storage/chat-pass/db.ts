/**
 * Visitors who may open the stored files of an incognito chat although
 * another guest id uploaded them.
 *
 * An incognito chat's text lives in the browser, its media in our storage
 * under the guest id (lead) of that moment. When the browser gets a new guest
 * id (lost cookie, native sign-out), the text is still there. The chat keeps a
 * pass for its files (./index); presenting it adds one row here, and every
 * file check reads it. Rows exist only after such an identity change.
 */

import {
  index,
  pgTable,
  primaryKey,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { leads } from "next-vibe/identity/lead/db";

export const incognitoChatViewers = pgTable(
  "incognito_chat_viewers",
  {
    /** Storage namespace of the browser-kept chat (it has no thread row). */
    threadId: uuid("thread_id").notNull(),
    /** `leadId` in the file metadata. No FK: files can outlive their lead. */
    ownerLeadId: uuid("owner_lead_id").notNull(),
    viewerLeadId: uuid("viewer_lead_id")
      .notNull()
      .references(() => leads.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    primaryKey({
      columns: [table.threadId, table.ownerLeadId, table.viewerLeadId],
    }),
    index("incognito_chat_viewers_viewer_idx").on(table.viewerLeadId),
  ],
);
