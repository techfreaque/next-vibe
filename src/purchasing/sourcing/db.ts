/**
 * Sourcing: internal purchase requisitions, requests for quotation (RFQ) with
 * invited suppliers and their quotes, and the company's supplier scoring rules.
 *
 * One source per concept: suppliers are contact_partners (is_vendor), the
 * resulting order is a purchase_orders row, and awarded prices can be saved to
 * purchasing_vendor_prices. Nothing here duplicates those tables.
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

import { purchaseOrders } from "../db";
import {
  RequisitionStatus,
  RequisitionStatusDB,
  RfqStatus,
  RfqStatusDB,
  RfqVendorStatus,
  RfqVendorStatusDB,
} from "./enum";

/** An employee's request to buy something, approved before anyone orders it. */
export const purchaseRequisitions = pgTable(
  "purchase_requisitions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    requisitionNumber: text("requisition_number").notNull(),
    title: text("title").notNull(),
    justification: text("justification"),
    requestedByUserId: uuid("requested_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    neededBy: date("needed_by", { mode: "string" }),
    suggestedVendorId: uuid("suggested_vendor_id").references(
      () => contactPartners.id,
      { onDelete: "set null" },
    ),
    currency: text("currency").notNull(),
    estimatedTotal: numeric("estimated_total", { precision: 14, scale: 2 })
      .notNull()
      .default("0"),
    status: text("status", { enum: RequisitionStatusDB })
      .notNull()
      .default(RequisitionStatus.SUBMITTED),
    decidedByUserId: uuid("decided_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    decidedAt: timestamp("decided_at"),
    decisionNote: text("decision_note"),
    purchaseOrderId: uuid("purchase_order_id").references(
      () => purchaseOrders.id,
      { onDelete: "set null" },
    ),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (row) => [
    uniqueIndex("uq_purchase_requisitions_company_number").on(
      row.companyId,
      row.requisitionNumber,
    ),
    index("idx_purchase_requisitions_company_status").on(
      row.companyId,
      row.status,
    ),
    check(
      "purchase_requisitions_currency",
      sql`${row.currency} ~ '^[A-Z]{3}$'`,
    ),
  ],
);

export const purchaseRequisitionLines = pgTable(
  "purchase_requisition_lines",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    requisitionId: uuid("requisition_id")
      .notNull()
      .references(() => purchaseRequisitions.id, { onDelete: "cascade" }),
    // Soft ref to catalog_products, like purchase order lines
    productId: uuid("product_id"),
    description: text("description").notNull(),
    quantity: numeric("quantity", { precision: 12, scale: 4 }).notNull(),
    unit: text("unit"),
    estimatedUnitPrice: numeric("estimated_unit_price", {
      precision: 14,
      scale: 4,
    }),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (row) => [
    index("idx_purchase_requisition_lines_requisition").on(row.requisitionId),
    check("purchase_requisition_lines_quantity", sql`${row.quantity} > 0`),
  ],
);

/** A request for quotation sent to several suppliers. */
export const purchaseRfqs = pgTable(
  "purchase_rfqs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    rfqNumber: text("rfq_number").notNull(),
    title: text("title").notNull(),
    requisitionId: uuid("requisition_id").references(
      () => purchaseRequisitions.id,
      { onDelete: "set null" },
    ),
    currency: text("currency").notNull(),
    responseDue: date("response_due", { mode: "string" }),
    status: text("status", { enum: RfqStatusDB })
      .notNull()
      .default(RfqStatus.OPEN),
    notes: text("notes"),
    awardedVendorId: uuid("awarded_vendor_id").references(
      () => contactPartners.id,
      { onDelete: "set null" },
    ),
    purchaseOrderId: uuid("purchase_order_id").references(
      () => purchaseOrders.id,
      { onDelete: "set null" },
    ),
    createdByUserId: uuid("created_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    awardedByUserId: uuid("awarded_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    awardedAt: timestamp("awarded_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (row) => [
    uniqueIndex("uq_purchase_rfqs_company_number").on(
      row.companyId,
      row.rfqNumber,
    ),
    index("idx_purchase_rfqs_company_status").on(row.companyId, row.status),
    check("purchase_rfqs_currency", sql`${row.currency} ~ '^[A-Z]{3}$'`),
  ],
);

export const purchaseRfqLines = pgTable(
  "purchase_rfq_lines",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    rfqId: uuid("rfq_id")
      .notNull()
      .references(() => purchaseRfqs.id, { onDelete: "cascade" }),
    productId: uuid("product_id"),
    description: text("description").notNull(),
    quantity: numeric("quantity", { precision: 12, scale: 4 }).notNull(),
    unit: text("unit"),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (row) => [
    index("idx_purchase_rfq_lines_rfq").on(row.rfqId),
    check("purchase_rfq_lines_quantity", sql`${row.quantity} > 0`),
  ],
);

/** One invited supplier of an RFQ and the head of its answer. */
export const purchaseRfqVendors = pgTable(
  "purchase_rfq_vendors",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    rfqId: uuid("rfq_id")
      .notNull()
      .references(() => purchaseRfqs.id, { onDelete: "cascade" }),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    vendorId: uuid("vendor_id")
      .notNull()
      .references(() => contactPartners.id, { onDelete: "restrict" }),
    status: text("status", { enum: RfqVendorStatusDB })
      .notNull()
      .default(RfqVendorStatus.INVITED),
    invitedAt: timestamp("invited_at").defaultNow().notNull(),
    respondedAt: timestamp("responded_at"),
    validUntil: date("valid_until", { mode: "string" }),
    leadTimeDays: integer("lead_time_days"),
    quoteTotal: numeric("quote_total", { precision: 14, scale: 2 }),
    notes: text("notes"),
    /** Raised on every recorded quote, so a revised quote is visible. */
    revision: integer("revision").notNull().default(0),
  },
  (row) => [
    uniqueIndex("uq_purchase_rfq_vendors_rfq_vendor").on(
      row.rfqId,
      row.vendorId,
    ),
    index("idx_purchase_rfq_vendors_company_vendor").on(
      row.companyId,
      row.vendorId,
    ),
    check(
      "purchase_rfq_vendors_lead_time",
      sql`${row.leadTimeDays} IS NULL OR ${row.leadTimeDays} >= 0`,
    ),
  ],
);

/** Quoted unit price of one supplier for one RFQ line. */
export const purchaseRfqQuoteLines = pgTable(
  "purchase_rfq_quote_lines",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    rfqVendorId: uuid("rfq_vendor_id")
      .notNull()
      .references(() => purchaseRfqVendors.id, { onDelete: "cascade" }),
    rfqLineId: uuid("rfq_line_id")
      .notNull()
      .references(() => purchaseRfqLines.id, { onDelete: "cascade" }),
    unitPrice: numeric("unit_price", { precision: 14, scale: 4 }).notNull(),
  },
  (row) => [
    uniqueIndex("uq_purchase_rfq_quote_lines_vendor_line").on(
      row.rfqVendorId,
      row.rfqLineId,
    ),
    check("purchase_rfq_quote_lines_price", sql`${row.unitPrice} >= 0`),
  ],
);

/**
 * How the company weighs supplier performance and competing quotes.
 * One row per company; missing row = the defaults in scoring.ts.
 */
export const purchasingVendorScoreRules = pgTable(
  "purchasing_vendor_score_rules",
  {
    companyId: uuid("company_id")
      .primaryKey()
      .references(() => companies.id, { onDelete: "cascade" }),
    onTimeWeight: integer("on_time_weight").notNull(),
    fillRateWeight: integer("fill_rate_weight").notNull(),
    billAccuracyWeight: integer("bill_accuracy_weight").notNull(),
    responseWeight: integer("response_weight").notNull(),
    /** Score (0-100) below which a supplier counts as at risk. */
    atRiskBelow: integer("at_risk_below").notNull(),
    /** Score below which a supplier is on the watch list. */
    watchBelow: integer("watch_below").notNull(),
    quotePriceWeight: integer("quote_price_weight").notNull(),
    quoteLeadTimeWeight: integer("quote_lead_time_weight").notNull(),
    quotePerformanceWeight: integer("quote_performance_weight").notNull(),
    updatedByUserId: uuid("updated_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (row) => [
    check(
      "purchasing_vendor_score_rules_weights",
      sql`${row.onTimeWeight} >= 0 AND ${row.fillRateWeight} >= 0 AND ${row.billAccuracyWeight} >= 0 AND ${row.responseWeight} >= 0 AND ${row.quotePriceWeight} >= 0 AND ${row.quoteLeadTimeWeight} >= 0 AND ${row.quotePerformanceWeight} >= 0`,
    ),
    check(
      "purchasing_vendor_score_rules_bands",
      sql`${row.atRiskBelow} >= 0 AND ${row.atRiskBelow} <= ${row.watchBelow} AND ${row.watchBelow} <= 100`,
    ),
  ],
);

export type PurchaseRequisition = typeof purchaseRequisitions.$inferSelect;
export type PurchaseRfq = typeof purchaseRfqs.$inferSelect;
export type PurchaseRfqVendor = typeof purchaseRfqVendors.$inferSelect;
export type PurchasingVendorScoreRules =
  typeof purchasingVendorScoreRules.$inferSelect;
