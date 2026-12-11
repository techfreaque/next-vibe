import { pgTable, serial, text, timestamp, uuid } from "drizzle-orm/pg-core";
/**
 * NOTE: Using text() with enum constraint instead of pgEnum() because translation keys
 * exceed PostgreSQL's 63-byte enum label limit. Type safety is maintained through
 * Drizzle's enum constraint and Zod validation.
 */
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import {
  ContactPriorityDB,
  ContactStatus,
  ContactStatusDB,
  ContactSubjectDB,
} from "./enum";
import { TicketCategory, TicketCategoryDB } from "./tickets/enum";

// Database enums

/**
 * Contact table schema
 * Every contact form submission is a support ticket: status, category and
 * priority live here, the conversation in contact_ticket_messages.
 */
export const contacts = pgTable("contact", {
  id: uuid("id").primaryKey().defaultRandom(),
  /** Public reference "T-<ticketNumber>", also the mail subject tag. */
  ticketNumber: serial("ticket_number").notNull().unique(),
  name: text("name").notNull(),
  email: text("email"),
  company: text("company"),
  subject: text("subject", { enum: ContactSubjectDB }).notNull(),
  message: text("message").notNull(),
  priority: text("priority", { enum: ContactPriorityDB }),
  status: text("status", { enum: ContactStatusDB })
    .notNull()
    .default(ContactStatus.NEW),
  category: text("category", { enum: TicketCategoryDB })
    .notNull()
    .default(TicketCategory.OTHER),
  userId: uuid("user_id"),
  leadId: uuid("lead_id"),
  /** Support agent (platform admin) who owns the ticket; null = unassigned. */
  assignedToUserId: uuid("assigned_to_user_id"),
  locale: text("locale").$type<CountryLanguage>(),
  page: text("page"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  /** Last message from either side; ticket lists sort by it. */
  lastActivityAt: timestamp("last_activity_at").defaultNow().notNull(),
});

/**
 * Zod schemas for contact table
 */
export const insertContactSchema = createInsertSchema(contacts);
export const selectContactSchema = createSelectSchema(contacts);

/**
 * TypeScript types
 */
export type Contact = typeof contacts.$inferSelect;
export type NewContact = typeof contacts.$inferInsert;

// Legacy exports for backward compatibility
export type InsertContactType = NewContact;
export type SelectContactType = Contact;
