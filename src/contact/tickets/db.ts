/**
 * Support ticket messages. A ticket is a contact submission (src/contact/db.ts);
 * this table holds its conversation: the user's messages, support replies and
 * internal notes (author NOTE, admins only).
 */

import {
  boolean,
  customType,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import type { z } from "zod";

import { contacts } from "../db";
import { TicketAuthorTypeDB } from "./enum";
import { staffNotificationIntakeStates } from "./staff-notifications/states";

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
    /**
     * Message-ID of the mail this message was sent as or filed from (support
     * mails, customer answers read from a support mailbox); filing the same
     * mail twice is refused.
     */
    sourceMessageId: text("source_message_id"),
    /**
     * Address of the support mailbox the mail was read from, for messages
     * the mail sync filed (a reply written in a mail client, a customer
     * answer). Null for messages written in the app.
     */
    sourceMailbox: text("source_mailbox"),
    /** Null for messages filed before the staff notification outbox. */
    staffNotificationIntake: text("staff_notification_intake", {
      enum: staffNotificationIntakeStates,
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("contact_ticket_messages_contact_created_idx").on(
      table.contactId,
      table.createdAt,
    ),
    uniqueIndex("contact_ticket_messages_source_message_id_uq").on(
      table.sourceMessageId,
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

const bytea = customType<{ data: Buffer; driverData: Uint8Array }>({
  dataType: () => "bytea",
  fromDriver: (bytes) => Buffer.from(bytes),
});

export const contactTicketAttachments = pgTable(
  "contact_ticket_attachments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    messageId: uuid("message_id")
      .notNull()
      .references(() => contactTicketMessages.id, { onDelete: "cascade" }),
    filename: text("filename").notNull(),
    mimeType: text("mime_type").notNull(),
    length: integer("length").notNull(),
    contents: bytea("contents").notNull(),
  },
  (table) => [
    index("contact_ticket_attachments_message_idx").on(table.messageId),
  ],
);
