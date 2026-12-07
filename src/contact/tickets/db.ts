/**
 * Support ticket messages. A ticket is a contact submission (src/contact/db.ts);
 * this table holds its conversation: the user's messages, support replies and
 * internal notes (author NOTE, admins only).
 */

import {
  boolean,
  index,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import type { z } from "zod";

import { contacts } from "../db";
import { TicketAuthorTypeDB } from "./enum";

export const contactTicketMessages = pgTable(
  "contact_ticket_messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    contactId: uuid("contact_id")
      .notNull()
      .references(() => contacts.id, { onDelete: "cascade" }),
    authorType: text("author_type", { enum: TicketAuthorTypeDB }).notNull(),
    /** Account that wrote it (user or admin); null for guests and imports. */
    authorUserId: uuid("author_user_id"),
    /** Display name at the time of writing. */
    authorName: text("author_name"),
    body: text("body").notNull(),
    /** Support replies: whether the mail to the user went out. */
    emailDelivered: boolean("email_delivered"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("contact_ticket_messages_contact_created_idx").on(
      table.contactId,
      table.createdAt,
    ),
  ],
);

export const selectContactTicketMessageSchema = createSelectSchema(
  contactTicketMessages,
);
export const insertContactTicketMessageSchema = createInsertSchema(
  contactTicketMessages,
);

export type ContactTicketMessage = z.infer<
  typeof selectContactTicketMessageSchema
>;
export type NewContactTicketMessage = typeof contactTicketMessages.$inferInsert;
