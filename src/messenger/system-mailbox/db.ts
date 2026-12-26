import { pgTable, text, timestamp } from "drizzle-orm/pg-core";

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
