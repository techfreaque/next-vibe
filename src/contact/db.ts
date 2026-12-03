import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
/**
 * NOTE: Using text() with enum constraint instead of pgEnum() because translation keys
 * exceed PostgreSQL's 63-byte enum label limit. Type safety is maintained through
 * Drizzle's enum constraint and Zod validation.
 */
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { z } from "zod";

import { ContactPriorityDB, ContactStatus, ContactStatusDB } from "./enum";

// Database enums

/**
 * Contact table schema
 * Database schema for contact form submissions
 */
export const contacts = pgTable("contact", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email"),
  company: text("company"),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  priority: text("priority", { enum: ContactPriorityDB }),
  status: text("status", { enum: ContactStatusDB })
    .notNull()
    .default(ContactStatus.NEW),
  userId: uuid("user_id"),
  leadId: uuid("lead_id"),
  locale: text("locale").$type<CountryLanguage>(),
  page: text("page"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

/**
 * Zod schemas for contact table
 */
export const insertContactSchema = createInsertSchema(contacts);
export const selectContactSchema = createSelectSchema(contacts);

/**
 * TypeScript types
 */
export type Contact = z.infer<typeof selectContactSchema>;
export type NewContact = typeof contacts.$inferInsert;

// Legacy exports for backward compatibility
export type InsertContactType = NewContact;
export type SelectContactType = Contact;
