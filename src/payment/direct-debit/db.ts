/**
 * SEPA direct debit: mandates, the creditor identifier and collection files.
 *
 * A mandate belongs to a contact (contact_partners, the one customer source).
 * A collection picks open customer invoices of contacts with an active
 * mandate and produces one pain.008 file for the company's bank. Nothing here
 * moves money or books anything: the incoming payment is booked when its bank
 * statement line is matched to the invoice, like any other payment.
 */

import { sql } from "drizzle-orm";
import {
  check,
  date,
  index,
  integer,
  numeric,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "next-vibe/identity/user/db";

import { companies } from "@/companies/db";
import { contactPartners } from "@/contacts/db";
import { paymentInvoices } from "@/payment/db";

import {
  DirectDebitItemStatusDB,
  MandateSchemeDB,
  MandateStatusDB,
  SequenceTypeDB,
} from "./enum";

export const sepaMandates = pgTable(
  "sepa_mandates",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    partnerId: uuid("partner_id")
      .notNull()
      .references(() => contactPartners.id, { onDelete: "cascade" }),
    /** Unique mandate reference (UMR), max 35 characters. */
    reference: text("reference").notNull(),
    scheme: text("scheme", { enum: MandateSchemeDB }).notNull(),
    signedOn: date("signed_on", { mode: "string" }).notNull(),
    debtorName: text("debtor_name").notNull(),
    iban: text("iban").notNull(),
    bic: text("bic"),
    status: text("status", { enum: MandateStatusDB }).notNull(),
    /** Last day a collection under this mandate was requested. */
    lastCollectionOn: date("last_collection_on", { mode: "string" }),
    revokedAt: timestamp("revoked_at"),
    revokeReason: text("revoke_reason"),
    note: text("note"),
    createdByUserId: uuid("created_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (row) => [
    uniqueIndex("uq_sepa_mandates_company_reference").on(
      row.companyId,
      row.reference,
    ),
    uniqueIndex("uq_sepa_mandates_active_partner_scheme")
      .on(row.partnerId, row.scheme)
      .where(sql`${row.status} = 'enums.mandateStatus.active'`),
    index("idx_sepa_mandates_company").on(row.companyId, row.status),
  ],
);

export const directDebitSettings = pgTable("direct_debit_settings", {
  companyId: uuid("company_id")
    .primaryKey()
    .references(() => companies.id, { onDelete: "cascade" }),
  /** SEPA creditor identifier issued by the national bank / authority. */
  creditorId: text("creditor_id").notNull(),
  updatedByUserId: uuid("updated_by_user_id").references(() => users.id, {
    onDelete: "set null",
  }),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const directDebitCollections = pgTable(
  "direct_debit_collections",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    collectionNumber: text("collection_number").notNull(),
    collectionDate: date("collection_date", { mode: "string" }).notNull(),
    currency: text("currency").notNull(),
    total: numeric("total", { precision: 14, scale: 2 }).notNull(),
    itemCount: integer("item_count").notNull(),
    messageId: text("message_id").notNull(),
    creditorId: text("creditor_id").notNull(),
    fileName: text("file_name").notNull(),
    /** The pain.008 file as sent to the bank, kept for audit and re-download. */
    xml: text("xml").notNull(),
    xmlSha256: text("xml_sha256").notNull(),
    createdByUserId: uuid("created_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (row) => [
    uniqueIndex("uq_direct_debit_collections_number").on(
      row.companyId,
      row.collectionNumber,
    ),
    check("ck_direct_debit_collections_total", sql`${row.total} > 0`),
  ],
);

export const directDebitCollectionItems = pgTable(
  "direct_debit_collection_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    collectionId: uuid("collection_id")
      .notNull()
      .references(() => directDebitCollections.id, { onDelete: "cascade" }),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    invoiceId: uuid("invoice_id")
      .notNull()
      .references(() => paymentInvoices.id, { onDelete: "restrict" }),
    mandateId: uuid("mandate_id")
      .notNull()
      .references(() => sepaMandates.id, { onDelete: "restrict" }),
    amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
    sequenceType: text("sequence_type", { enum: SequenceTypeDB }).notNull(),
    endToEndId: text("end_to_end_id").notNull(),
    status: text("status", { enum: DirectDebitItemStatusDB }).notNull(),
    /** ISO 20022 return reason code (AC04, AM04, MD01, MS02 ...). */
    returnReason: text("return_reason"),
    returnedAt: timestamp("returned_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (row) => [
    index("idx_direct_debit_items_collection").on(row.collectionId),
    index("idx_direct_debit_items_invoice").on(row.invoiceId, row.status),
    check("ck_direct_debit_items_amount", sql`${row.amount} > 0`),
  ],
);

export type SepaMandate = typeof sepaMandates.$inferSelect;
export type DirectDebitCollection = typeof directDebitCollections.$inferSelect;
