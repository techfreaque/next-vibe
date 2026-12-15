import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  pgTable,
  serial,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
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
import {
  TicketCategory,
  TicketCategoryDB,
  TicketImpactDB,
} from "./tickets/enum";

// Database enums

/**
 * Contact table schema
 * Every contact form submission is a support ticket: status, category and
 * priority live here, the conversation in contact_ticket_messages.
 */
export const contacts = pgTable(
  "contact",
  {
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
    feedbackImpact: text("feedback_impact", { enum: TicketImpactDB }),
    /** Work required to ship this ticket. Unresolvable IDs never count as done. */
    feedbackTaskIds: uuid("feedback_task_ids")
      .array()
      .notNull()
      .default(sql`'{}'::uuid[]`),
    /** Customer-facing release summary in the reporter's language. */
    feedbackSummary: text("feedback_summary"),
    /** Explicit exception to the one-reward policy for a promise made before rollout. */
    feedbackTopUpPromised: boolean("feedback_top_up_promised")
      .notNull()
      .default(false),
    /** Reviewed ledger reference for an older manual grant without a ticket key. */
    feedbackLegacyGrantId: uuid("feedback_legacy_grant_id"),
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
  },
  (table) => [
    check(
      "contact_feedback_impact_check",
      sql`${table.feedbackImpact} IN (${sql.join(
        TicketImpactDB.map((value) => sql.raw(`'${value}'`)),
        sql`, `,
      )})`,
    ),
    index("contact_feedback_task_ids_idx").using("gin", table.feedbackTaskIds),
  ],
);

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
