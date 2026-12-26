/**
 * Visitors who may open the stored files of an incognito chat although
 * another guest id uploaded them.
 *
 * An incognito chat's text lives in the browser, its media in our storage
 * under the guest id (lead) of that moment. When the browser gets a new guest
 * id (lost cookie, native sign-out), the text is still there. The chat keeps a
 * pass for its files (./index); presenting it adds one row here, and every
 * file check reads it.
 *
 * A row must never tell who has which incognito chats: it names no person,
 * only a keyed hash that can be checked for a visitor already asking for this
 * chat's file, not listed or reversed. No title, content or time is stored.
 * Rows go with the chat's last stored file (../owner-index/index-store).
 */

import { pgTable, primaryKey, text } from "drizzle-orm/pg-core";

export const incognitoChatViewers = pgTable(
  "incognito_chat_viewers",
  {
    /** Storage namespace of the chat's files, as in `stored_file_owners`. */
    threadId: text("thread_id").notNull(),
    /** HMAC over chat, file owner and viewer (`viewerKey` in ./index). */
    viewerKey: text("viewer_key").notNull(),
  },
  (table) => [primaryKey({ columns: [table.threadId, table.viewerKey] })],
);
