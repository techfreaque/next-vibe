/**
 * Contracts: signed agreements with customers and suppliers, their agreed
 * prices, milestones, revision history and the invoices and bills that
 * bill them.
 *
 * One source per concept: the other party is a contact_partners row
 * (customer or vendor), the work is a projects row, the money is
 * payment_invoices / payment_bills. Nothing here copies those tables; the
 * link table only says which document belongs to which contract.
 */

import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  integer,
  jsonb,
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
import { projects } from "@/projects/db";

import {
  ContractDocumentTypeDB,
  ContractKindDB,
  ContractStatus,
  ContractStatusDB,
  MilestoneStatus,
  MilestoneStatusDB,
} from "./enum";

export const contracts = pgTable(
  "contracts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    contractNumber: text("contract_number").notNull(),
    kind: text("kind", { enum: ContractKindDB }).notNull(),
    /** The customer or supplier (contact_partners). */
    partnerId: uuid("partner_id")
      .notNull()
      .references(() => contactPartners.id, { onDelete: "restrict" }),
    projectId: uuid("project_id").references(() => projects.id, {
      onDelete: "set null",
    }),
    title: text("title").notNull(),
    status: text("status", { enum: ContractStatusDB })
      .notNull()
      .default(ContractStatus.DRAFT),
    startDate: date("start_date", { mode: "string" }).notNull(),
    /** Null = open-ended (runs until terminated). */
    endDate: date("end_date", { mode: "string" }),
    /** Days before the end date by which notice must be given. */
    noticeDays: integer("notice_days").notNull().default(0),
    /** Days before the notice deadline the owner is reminded. */
    reminderDays: integer("reminder_days").notNull().default(30),
    autoRenew: boolean("auto_renew").notNull().default(false),
    /** Length of one automatic renewal. */
    renewalMonths: integer("renewal_months"),
    currency: text("currency").notNull(),
    /** Agreed total value for the whole term (optional). */
    totalValue: numeric("total_value", { precision: 14, scale: 2 }),
    monthlyAmount: numeric("monthly_amount", { precision: 14, scale: 2 }),
    /** Allowed price difference on documents before it is flagged, percent. */
    priceTolerancePercent: numeric("price_tolerance_percent", {
      precision: 6,
      scale: 2,
    })
      .notNull()
      .default("0"),
    terms: text("terms"),
    /** Raised on every change of terms or prices after signing. */
    version: integer("version").notNull().default(1),
    ownerUserId: uuid("owner_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    signedAt: timestamp("signed_at"),
    signedByUserId: uuid("signed_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    terminatedAt: timestamp("terminated_at"),
    terminationReason: text("termination_reason"),
    /** End date the expiry reminder was sent for (one reminder per term). */
    reminderSentFor: date("reminder_sent_for", { mode: "string" }),
    createdByUserId: uuid("created_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (row) => [
    uniqueIndex("uq_contracts_company_number").on(
      row.companyId,
      row.contractNumber,
    ),
    index("idx_contracts_company_status_end").on(
      row.companyId,
      row.status,
      row.endDate,
    ),
    index("idx_contracts_partner").on(row.partnerId),
    check("contracts_monthly_amount", sql`${row.monthlyAmount} >= 0`),
    check("contracts_currency", sql`${row.currency} ~ '^[A-Z]{3}$'`),
    check(
      "contracts_dates",
      sql`${row.endDate} IS NULL OR ${row.endDate} >= ${row.startDate}`,
    ),
    check(
      "contracts_days",
      sql`${row.noticeDays} >= 0 AND ${row.reminderDays} >= 0`,
    ),
    check(
      "contracts_renewal",
      sql`NOT ${row.autoRenew} OR (${row.renewalMonths} IS NOT NULL AND ${row.renewalMonths} > 0)`,
    ),
    check(
      "contracts_tolerance",
      sql`${row.priceTolerancePercent} >= 0 AND ${row.priceTolerancePercent} <= 100`,
    ),
  ],
);

/** Agreed unit price of one product or service. */
export const contractPriceLines = pgTable(
  "contract_price_lines",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    contractId: uuid("contract_id")
      .notNull()
      .references(() => contracts.id, { onDelete: "cascade" }),
    // Soft ref to catalog_products, like document lines
    productId: uuid("product_id"),
    description: text("description").notNull(),
    unit: text("unit"),
    unitPrice: numeric("unit_price", { precision: 14, scale: 4 }).notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (row) => [
    index("idx_contract_price_lines_contract").on(row.contractId),
    check("contract_price_lines_price", sql`${row.unitPrice} >= 0`),
  ],
);

export const contractMilestones = pgTable(
  "contract_milestones",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    contractId: uuid("contract_id")
      .notNull()
      .references(() => contracts.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    dueDate: date("due_date", { mode: "string" }),
    amount: numeric("amount", { precision: 14, scale: 2 }),
    status: text("status", { enum: MilestoneStatusDB })
      .notNull()
      .default(MilestoneStatus.OPEN),
    completedAt: timestamp("completed_at"),
    completedByUserId: uuid("completed_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    /** Customer side: the invoice that billed it. Supplier side: the bill. */
    documentId: uuid("document_id"),
    note: text("note"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (row) => [
    index("idx_contract_milestones_contract").on(row.contractId),
    check(
      "contract_milestones_amount",
      sql`${row.amount} IS NULL OR ${row.amount} >= 0`,
    ),
  ],
);

/** Which invoice or bill belongs to which contract. */
export const contractDocuments = pgTable(
  "contract_documents",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    contractId: uuid("contract_id")
      .notNull()
      .references(() => contracts.id, { onDelete: "cascade" }),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    documentType: text("document_type", {
      enum: ContractDocumentTypeDB,
    }).notNull(),
    /** payment_invoices.id or payment_bills.id, by documentType. */
    documentId: uuid("document_id").notNull(),
    linkedByUserId: uuid("linked_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    linkedAt: timestamp("linked_at").defaultNow().notNull(),
  },
  (row) => [
    // A document bills at most one contract.
    uniqueIndex("uq_contract_documents_document").on(
      row.companyId,
      row.documentType,
      row.documentId,
    ),
    index("idx_contract_documents_contract").on(row.contractId),
  ],
);

/** Snapshot of terms and prices before each change: the version history. */
export const contractRevisions = pgTable(
  "contract_revisions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    contractId: uuid("contract_id")
      .notNull()
      .references(() => contracts.id, { onDelete: "cascade" }),
    version: integer("version").notNull(),
    /** Stable key of what happened (translated at read time). */
    event: text("event").notNull(),
    snapshot: jsonb("snapshot").$type<ContractSnapshot>().notNull(),
    note: text("note"),
    changedByUserId: uuid("changed_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    changedAt: timestamp("changed_at").defaultNow().notNull(),
  },
  (row) => [index("idx_contract_revisions_contract").on(row.contractId)],
);

export interface ContractSnapshot {
  status: string;
  startDate: string;
  endDate: string | null;
  noticeDays: number;
  autoRenew: boolean;
  renewalMonths: number | null;
  totalValue: string | null;
  monthlyAmount?: string | null;
  priceTolerancePercent: string;
  terms: string | null;
  prices: {
    description: string;
    productId: string | null;
    unitPrice: string;
  }[];
}

export type Contract = typeof contracts.$inferSelect;
export type ContractPriceLine = typeof contractPriceLines.$inferSelect;
export type ContractMilestone = typeof contractMilestones.$inferSelect;
