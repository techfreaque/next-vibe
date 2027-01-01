import { sql } from "drizzle-orm";
import {
  check,
  date,
  foreignKey,
  index,
  integer,
  numeric,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

import { accountNodes, journalEntries } from "@/chart-of-accounts/db";
import { companies } from "@/companies/db";
import { paymentBills, paymentInvoices } from "@/payment/db";

import { CashDirectionDB } from "./enum";

export const cashBookDesks = pgTable(
  "cash_book_desks",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "restrict" }),
    code: text("code").notNull(),
    currency: text("currency").notNull(),
    accountCode: text("account_code").notNull(),
    accountId: uuid("account_id")
      .notNull()
      .references(() => accountNodes.id, { onDelete: "restrict" }),
    openedOn: date("opened_on").notNull(),
    openingAmount: numeric("opening_amount", {
      precision: 14,
      scale: 4,
    }).notNull(),
    evidence: text("evidence").notNull(),
    /** Filled in when somebody else checked the opening amount. */
    accountant: text("accountant"),
    acceptedOn: date("accepted_on"),
    acceptanceReference: text("acceptance_reference"),
    openedBy: uuid("opened_by").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    requestDigest: text("request_digest").notNull(),
  },
  (table) => [
    unique("uq_cash_book_desk_series").on(
      table.companyId,
      table.code,
      table.currency,
    ),
    unique("uq_cash_book_desk_account").on(table.accountId),
    unique("uq_cash_book_desk_company_id").on(table.companyId, table.id),
    check("ck_cash_book_opening_amount", sql`${table.openingAmount} >= 0`),
  ],
);

export const cashBookVouchers = pgTable(
  "cash_book_vouchers",
  {
    id: uuid("id").primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "restrict" }),
    deskId: uuid("desk_id").notNull(),
    direction: text("direction", { enum: CashDirectionDB }).notNull(),
    sequence: integer("sequence").notNull(),
    position: integer("position").notNull(),
    bookedOn: date("booked_on").notNull(),
    amount: numeric("amount", { precision: 14, scale: 4 }).notNull(),
    balanceAfter: numeric("balance_after", {
      precision: 18,
      scale: 4,
    }).notNull(),
    companyName: text("company_name").notNull(),
    counterAccountCode: text("counter_account_code").notNull(),
    counterAccountId: uuid("counter_account_id")
      .notNull()
      .references(() => accountNodes.id, { onDelete: "restrict" }),
    reason: text("reason").notNull(),
    counterparty: text("counterparty").notNull(),
    evidence: text("evidence").notNull(),
    relationship: text("relationship").notNull(),
    fiscalReceipt: text("fiscal_receipt"),
    relationshipTotalEur: numeric("relationship_total_eur", {
      precision: 14,
      scale: 4,
    }),
    /** With the two beside it: null where the country has no cash limit. */
    statutoryAmountEur: numeric("statutory_amount_eur", {
      precision: 14,
      scale: 4,
    }),
    statutoryRule: text("statutory_rule"),
    statutoryRateDate: date("statutory_rate_date"),
    statutoryQuotePerEuro: numeric("statutory_quote_per_euro", {
      precision: 16,
      scale: 8,
    }),
    invoiceId: uuid("invoice_id").references(() => paymentInvoices.id, {
      onDelete: "restrict",
    }),
    billId: uuid("bill_id").references(() => paymentBills.id, {
      onDelete: "restrict",
    }),
    journalNumber: text("journal_number").notNull(),
    documentNumber: text("document_number"),
    journalEntryId: uuid("journal_entry_id")
      .notNull()
      .references(() => journalEntries.id, { onDelete: "restrict" }),
    postedBy: uuid("posted_by").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    requestDigest: text("request_digest").notNull(),
  },
  (table) => [
    foreignKey({
      name: "fk_cash_book_voucher_desk_company",
      columns: [table.companyId, table.deskId],
      foreignColumns: [cashBookDesks.companyId, cashBookDesks.id],
    }).onDelete("restrict"),
    unique("uq_cash_book_voucher_sequence").on(
      table.deskId,
      table.direction,
      table.sequence,
    ),
    unique("uq_cash_book_voucher_evidence").on(table.companyId, table.evidence),
    unique("uq_cash_book_voucher_journal").on(table.journalEntryId),
    unique("uq_cash_book_voucher_bill").on(table.billId),
    unique("uq_cash_book_voucher_fiscal").on(
      table.companyId,
      table.fiscalReceipt,
    ),
    unique("uq_cash_book_voucher_position").on(table.deskId, table.position),
    index("idx_cash_book_voucher_relationship").on(
      table.companyId,
      table.relationship,
    ),
    check(
      "ck_cash_book_voucher_direction",
      sql`${table.direction} in ('actions.in', 'actions.out')`,
    ),
    check(
      "ck_cash_book_voucher_positive",
      sql`${table.sequence} > 0 and ${table.position} > 0 and ${table.amount} > 0 and ${table.balanceAfter} >= 0`,
    ),
    check(
      "ck_cash_book_voucher_document",
      sql`${table.invoiceId} is null or ${table.billId} is null`,
    ),
    check(
      "ck_cash_book_voucher_statutory",
      sql`${table.statutoryAmountEur} > 0 and ${table.relationshipTotalEur} >= ${table.statutoryAmountEur} and ((${table.statutoryQuotePerEuro} is null and ${table.statutoryRateDate} is null) or (${table.statutoryQuotePerEuro} is not null and ${table.statutoryQuotePerEuro} > 0 and ${table.statutoryRateDate} is not null))`,
    ),
  ],
);
