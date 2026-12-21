import {
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { contactTicketMessages } from "../db";
import { staffNotificationStates } from "./states";

export const staffNotifications = pgTable(
  "contact_staff_notifications",
  {
    id: uuid("id").primaryKey(),
    ticketMessageId: uuid("ticket_message_id")
      .notNull()
      .references(() => contactTicketMessages.id, { onDelete: "cascade" }),
    kind: text("kind", { enum: ["customer-mail"] }).notNull(),
    recipient: text("recipient").notNull(),
    messageId: text("message_id").notNull().unique(),
    locale: text("locale").$type<CountryLanguage>().notNull(),
    subject: text("subject").notNull(),
    html: text("html").notNull(),
    replyTo: text("reply_to"),
    state: text("state", { enum: staffNotificationStates })
      .notNull()
      .default("queued"),
    nextAttemptAt: timestamp("next_attempt_at").notNull().defaultNow(),
    attemptToken: uuid("attempt_token"),
    attemptStartedAt: timestamp("attempt_started_at"),
  },
  (table) => [
    uniqueIndex("contact_staff_notifications_message_kind_recipient_uq").on(
      table.ticketMessageId,
      table.kind,
      table.recipient,
    ),
    index("contact_staff_notifications_due_idx").on(
      table.state,
      table.nextAttemptAt,
    ),
    index("contact_staff_notifications_claim_idx").on(
      table.state,
      table.attemptStartedAt,
    ),
  ],
);

export const staffNotificationEvents = pgTable(
  "contact_staff_notification_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    notificationId: uuid("notification_id")
      .notNull()
      .references(() => staffNotifications.id, { onDelete: "cascade" }),
    attemptToken: uuid("attempt_token").notNull(),
    phase: text("phase", {
      enum: ["claim", "pre-submit", "smtp", "lease", "ledger"],
    }).notNull(),
    state: text("state", { enum: staffNotificationStates }).notNull(),
    command: text("command"),
    smtpStatus: integer("smtp_status"),
    response: text("response"),
    observedMessageId: text("observed_message_id"),
    recordedAt: timestamp("recorded_at").notNull().defaultNow(),
  },
  (table) => [
    index("contact_staff_notification_events_attempt_idx").on(
      table.notificationId,
      table.attemptToken,
    ),
  ],
);
