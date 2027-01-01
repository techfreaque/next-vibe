/**
 * What the handover to a tax adviser needs beyond the books: the adviser's
 * numbers, accounts that differ from DATEV's, the personal accounts of
 * customers and suppliers, and which files were handed over.
 */

import {
  date,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "next-vibe/identity/user/db";

import { companies } from "@/companies/db";
import { contactPartners } from "@/contacts/db";

import { accountNodes } from "../db";

export const datevSettings = pgTable("datev_settings", {
  companyId: uuid("company_id")
    .primaryKey()
    .references(() => companies.id, { onDelete: "cascade" }),
  /** Beraternummer and Mandantennummer: the adviser tells both. */
  consultantNumber: integer("consultant_number"),
  clientNumber: integer("client_number"),
  /** Digits of a general ledger account at the adviser, 4 to 8. */
  accountLength: integer("account_length").notNull().default(4),
  updatedByUserId: uuid("updated_by_user_id").references(() => users.id, {
    onDelete: "set null",
  }),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

/** The company's own account and the DATEV account it goes to. */
export const datevAccounts = pgTable(
  "datev_accounts",
  {
    accountId: uuid("account_id")
      .primaryKey()
      .references(() => accountNodes.id, { onDelete: "cascade" }),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    datevAccount: text("datev_account").notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [index("datev_accounts_company_idx").on(table.companyId)],
);

export const DatevPartnerSideDB = ["customer", "supplier"] as const;

/** Account of a customer or supplier. A number is never given out twice. */
export const datevPartnerAccounts = pgTable(
  "datev_partner_accounts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    partnerId: uuid("partner_id").references(() => contactPartners.id, {
      onDelete: "set null",
    }),
    side: text("side", { enum: DatevPartnerSideDB }).notNull(),
    /** As with four-digit accounts: 10000-69999 customers, 70000-99999 suppliers. */
    number: integer("number").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    unique("datev_partner_accounts_number_key").on(
      table.companyId,
      table.number,
    ),
    unique("datev_partner_accounts_partner_key").on(
      table.companyId,
      table.partnerId,
      table.side,
    ),
  ],
);

export const datevExports = pgTable(
  "datev_exports",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    dateFrom: date("date_from").notNull(),
    dateTo: date("date_to").notNull(),
    filename: text("filename").notNull(),
    sha256: text("sha256").notNull(),
    bookingCount: integer("booking_count").notNull(),
    documentCount: integer("document_count").notNull(),
    createdByUserId: uuid("created_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("datev_exports_company_idx").on(table.companyId, table.createdAt),
  ],
);

/** Files of the adviser whose bookings are in the books; each only once. */
export const datevImports = pgTable(
  "datev_imports",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    filename: text("filename").notNull(),
    sha256: text("sha256").notNull(),
    dateFrom: date("date_from").notNull(),
    dateTo: date("date_to").notNull(),
    bookingCount: integer("booking_count").notNull(),
    createdByUserId: uuid("created_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    unique("datev_imports_file_key").on(table.companyId, table.sha256),
  ],
);
