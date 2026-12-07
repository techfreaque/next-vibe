/**
 * Supplier credit notes database schema
 * A credit note received from a supplier lowers what the company owes it.
 * Posting books Dr payables / Cr the expense or stock accounts / Cr input VAT;
 * allocations then settle it against open bills of the same supplier or record
 * a cash refund. Kept apart from payment_bills so bill readers (SEPA batches,
 * duplicate checks, VAT, dashboards) never see negative documents.
 */

import { relations } from "drizzle-orm";
import {
  customType,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { users } from "next-vibe/identity/user/db";

import { accountNodes } from "@/chart-of-accounts/db";
import { companies } from "@/companies/db";

import { paymentBillLines, paymentBills } from "../db";
import {
  VendorCreditAllocationKindDB,
  VendorCreditStatus,
  VendorCreditStatusDB,
} from "./enum";

const numericNumber = customType<{
  data: number;
  driverData: string;
}>({
  dataType() {
    return "numeric(12, 4)";
  },
  toDriver(value: number): string {
    return value.toString();
  },
  fromDriver(value: string): number {
    return Number(value);
  },
});

export const vendorCreditNotes = pgTable(
  "vendor_credit_notes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    /** Soft ref to purchasing_vendors. */
    vendorId: uuid("vendor_id"),
    /** Soft ref to contact_partners. */
    partnerId: uuid("partner_id"),
    supplierName: text("supplier_name").notNull(),
    supplierVatNumber: text("supplier_vat_number"),
    /** The supplier's own credit note number. */
    creditNoteNumber: text("credit_note_number").notNull(),
    /** Bill this note corrects, when it corrects one. */
    originalBillId: uuid("original_bill_id").references(() => paymentBills.id, {
      onDelete: "set null",
    }),
    issueDate: timestamp("issue_date").notNull(),
    currency: text("currency", { enum: CurrenciesArr })
      .notNull()
      .default("EUR"),
    status: text("status", { enum: VendorCreditStatusDB })
      .notNull()
      .default(VendorCreditStatus.DRAFT),
    /** Amounts are positive; the note reduces payables by `total`. */
    subtotal: numericNumber("subtotal").notNull().default(0),
    taxAmount: numericNumber("tax_amount").notNull().default(0),
    total: numericNumber("total").notNull().default(0),
    reason: text("reason"),
    journalEntryId: uuid("journal_entry_id"),
    metadata: jsonb("metadata"),
    createdByUserId: uuid("created_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    postedAt: timestamp("posted_at"),
    voidedAt: timestamp("voided_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (row) => [
    index("vendor_credit_notes_company_idx").on(row.companyId, row.issueDate),
    index("vendor_credit_notes_vendor_idx").on(row.companyId, row.vendorId),
    index("vendor_credit_notes_bill_idx").on(row.originalBillId),
  ],
);

export const vendorCreditNoteLines = pgTable(
  "vendor_credit_note_lines",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    creditNoteId: uuid("credit_note_id")
      .notNull()
      .references(() => vendorCreditNotes.id, { onDelete: "cascade" }),
    /** Bill line this line corrects; its posting decides the account credited. */
    originalBillLineId: uuid("original_bill_line_id").references(
      () => paymentBillLines.id,
      { onDelete: "set null" },
    ),
    description: text("description").notNull(),
    productId: uuid("product_id"),
    /** Account credited (expense, stock or GRNI); null = taken from the original line. */
    accountId: uuid("account_id").references(() => accountNodes.id, {
      onDelete: "restrict",
    }),
    quantity: numericNumber("quantity").notNull().default(1),
    unitPrice: numericNumber("unit_price").notNull().default(0),
    taxRate: numericNumber("tax_rate").notNull().default(0),
    taxAmount: numericNumber("tax_amount").notNull().default(0),
    lineTotal: numericNumber("line_total").notNull().default(0),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (row) => [index("vendor_credit_note_lines_note_idx").on(row.creditNoteId)],
);

export const vendorCreditAllocations = pgTable(
  "vendor_credit_allocations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    creditNoteId: uuid("credit_note_id")
      .notNull()
      .references(() => vendorCreditNotes.id, { onDelete: "cascade" }),
    kind: text("kind", { enum: VendorCreditAllocationKindDB }).notNull(),
    /** Target bill for kind BILL. */
    billId: uuid("bill_id").references(() => paymentBills.id, {
      onDelete: "restrict",
    }),
    /** Amount in the credit note currency, always positive. */
    amount: numericNumber("amount").notNull(),
    /** Cash refund posting (kind REFUND); BILL allocations move no money. */
    journalEntryId: uuid("journal_entry_id"),
    allocatedAt: timestamp("allocated_at").defaultNow().notNull(),
    createdByUserId: uuid("created_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    reversedAt: timestamp("reversed_at"),
    reversedByUserId: uuid("reversed_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
  },
  (row) => [
    index("vendor_credit_allocations_note_idx").on(row.creditNoteId),
    index("vendor_credit_allocations_bill_idx").on(row.companyId, row.billId),
  ],
);

export const vendorCreditNotesRelations = relations(
  vendorCreditNotes,
  ({ many }) => ({
    lines: many(vendorCreditNoteLines),
    allocations: many(vendorCreditAllocations),
  }),
);

export const vendorCreditNoteLinesRelations = relations(
  vendorCreditNoteLines,
  ({ one }) => ({
    creditNote: one(vendorCreditNotes, {
      fields: [vendorCreditNoteLines.creditNoteId],
      references: [vendorCreditNotes.id],
    }),
  }),
);

export const vendorCreditAllocationsRelations = relations(
  vendorCreditAllocations,
  ({ one }) => ({
    creditNote: one(vendorCreditNotes, {
      fields: [vendorCreditAllocations.creditNoteId],
      references: [vendorCreditNotes.id],
    }),
  }),
);

export type VendorCreditNote = typeof vendorCreditNotes.$inferSelect;
export type NewVendorCreditNote = typeof vendorCreditNotes.$inferInsert;
export type VendorCreditNoteLine = typeof vendorCreditNoteLines.$inferSelect;
export type VendorCreditAllocation =
  typeof vendorCreditAllocations.$inferSelect;
