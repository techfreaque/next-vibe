import {
  boolean,
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

import type { ReplyTarget } from "./reply-guard";

/** Durable before SMTP, including when SMTP acceptance cannot be confirmed. */
export const systemMailboxReplyReservations = pgTable(
  "system_mailbox_reply_reservations",
  {
    parentId: text("parent_id").primaryKey(),
    subject: text("subject").notNull(),
    date: timestamp("date", { withTimezone: true }).notNull(),
    sentAt: timestamp("sent_at", { withTimezone: true }),
  },
);

/**
 * Composed mails that met the mailbox's hourly limit. They go out by
 * themselves, answers to people first, and leave the table then.
 */
export const systemMailboxWaitingMails = pgTable(
  "system_mailbox_waiting_mails",
  {
    messageId: text("message_id").primaryKey(),
    inReplyTo: text("in_reply_to"),
    sender: text("sender").notNull(),
    fromName: text("from_name").notNull(),
    recipient: text("recipient").notNull(),
    subject: text("subject").notNull(),
    /** The RFC822 message, base64. */
    raw: text("raw").notNull(),
    isAnswer: boolean("is_answer").notNull(),
    replyTarget: jsonb("reply_target").$type<ReplyTarget>(),
    userId: uuid("user_id"),
    waitingSince: timestamp("waiting_since", { withTimezone: true })
      .notNull()
      .defaultNow(),
    /** Set by the process that sends it, so that no second one does. */
    claimedAt: timestamp("claimed_at", { withTimezone: true }),
  },
  (table) => [
    index("system_mailbox_waiting_mails_order_idx").on(
      table.isAnswer,
      table.waitingSince,
    ),
  ],
);
