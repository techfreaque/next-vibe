/**
 * Payment terms database schema
 * Named terms such as "14 days 2%, 30 days net" or "50% now, 50% in 30 days".
 * Each line is an instalment: a share of the total due after N days (or at
 * the end of that month), optionally with an early-payment discount.
 */

import { relations } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

import { companies } from "@/companies/db";

export const paymentTerms = pgTable(
  "payment_terms",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    /** User-defined name; default terms store a translation key in nameKey. */
    name: text("name"),
    nameKey: text("name_key"),
    /** Text printed on documents; null = generated from the lines. */
    note: text("note"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [index("payment_terms_company_idx").on(table.companyId)],
);

export const paymentTermLines = pgTable(
  "payment_term_lines",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    termId: uuid("term_id")
      .notNull()
      .references(() => paymentTerms.id, { onDelete: "cascade" }),
    sequence: integer("sequence").notNull().default(0),
    /** Share of the document total in percent; the lines sum to 100. */
    percent: numeric("percent", { precision: 7, scale: 4 }).notNull(),
    days: integer("days").notNull().default(0),
    /** Due at the end of the month reached after `days`. */
    endOfMonth: boolean("end_of_month").notNull().default(false),
    /** Early-payment discount (Skonto) for this instalment, if paid within discountDays. */
    discountPercent: numeric("discount_percent", { precision: 7, scale: 4 }),
    discountDays: integer("discount_days"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [index("payment_term_lines_term_idx").on(table.termId)],
);

export const paymentTermsRelations = relations(paymentTerms, ({ many }) => ({
  lines: many(paymentTermLines),
}));

export const paymentTermLinesRelations = relations(
  paymentTermLines,
  ({ one }) => ({
    term: one(paymentTerms, {
      fields: [paymentTermLines.termId],
      references: [paymentTerms.id],
    }),
  }),
);

export type PaymentTerm = typeof paymentTerms.$inferSelect;
export type PaymentTermLine = typeof paymentTermLines.$inferSelect;
