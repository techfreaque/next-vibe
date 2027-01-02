/**
 * Sales database schema
 * Quotation (payment_estimates) -> sales order -> deliveries (stock issue +
 * COGS posting) -> invoices (regular and down payment), Odoo sale.order.
 */

import { relations } from "drizzle-orm";
import {
  boolean,
  customType,
  date,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { users } from "next-vibe/identity/user/db";
import type { z } from "zod";

import { lineShapeColumns } from "@/finance/line-columns";
import { LINE_UNITS } from "@/finance/line-shape";
import { projects } from "@/projects/db";

import { companies } from "../companies/db";
import { contactPartners } from "../contacts/db";
import {
  SalesDeliveryKind,
  SalesDeliveryKindDB,
  SalesInvoiceStatus,
  SalesInvoiceStatusDB,
  SalesOrderInvoiceKindDB,
  SalesOrderStatus,
  SalesOrderStatusDB,
} from "./enum";
import { OverMeasureRule, OverMeasureRuleDB } from "./measurement/enum";

const numericNumber = customType<{
  data: number;
  driverData: string;
}>({
  dataType() {
    return "numeric(14, 4)";
  },
  toDriver(value: number): string {
    return value.toString();
  },
  fromDriver(value: string): number {
    return Number(value);
  },
});

const numericNumber12 = customType<{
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

export const salesOrders = pgTable(
  "sales_orders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    partnerId: uuid("partner_id")
      .notNull()
      .references(() => contactPartners.id, { onDelete: "restrict" }),
    /** Delivery address partner (child of partnerId), null = partner itself. */
    deliveryPartnerId: uuid("delivery_partner_id").references(
      () => contactPartners.id,
      { onDelete: "set null" },
    ),
    orderNumber: text("order_number").notNull(),
    status: text("status", { enum: SalesOrderStatusDB })
      .notNull()
      .default(SalesOrderStatus.DRAFT),
    invoiceStatus: text("invoice_status", { enum: SalesInvoiceStatusDB })
      .notNull()
      .default(SalesInvoiceStatus.NOTHING),
    /** Soft ref to payment_estimates when created from a quotation. */
    estimateId: uuid("estimate_id"),
    /** The project the order is for. */
    projectId: uuid("project_id").references(() => projects.id, {
      onDelete: "set null",
    }),
    currency: text("currency").notNull(),
    orderDate: timestamp("order_date").defaultNow().notNull(),
    commitmentDate: timestamp("commitment_date"),
    /** Soft ref to inventory warehouses: where deliveries ship from. */
    warehouseId: uuid("warehouse_id"),
    customerReference: text("customer_reference"),
    paymentTermsDays: integer("payment_terms_days"),
    /** Soft ref to sales_pricelists: prices applied to new lines. */
    pricelistId: uuid("pricelist_id"),
    /** Soft ref to payment_terms: due dates of the order's invoices. */
    paymentTermsId: uuid("payment_terms_id"),
    notes: text("notes"),
    subtotal: numericNumber("subtotal").notNull().default(0),
    taxAmount: numericNumber("tax_amount").notNull().default(0),
    total: numericNumber("total").notNull().default(0),
    createdByUserId: uuid("created_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    confirmedAt: timestamp("confirmed_at"),
    cancelledAt: timestamp("cancelled_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("idx_sales_orders_company_status").on(table.companyId, table.status),
    index("idx_sales_orders_company_invoice_status").on(
      table.companyId,
      table.invoiceStatus,
    ),
    index("idx_sales_orders_partner").on(table.partnerId),
    index("idx_sales_orders_estimate").on(table.estimateId),
    unique("uq_sales_orders_company_number").on(
      table.companyId,
      table.orderNumber,
    ),
  ],
);

export const salesOrderLines = pgTable(
  "sales_order_lines",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => salesOrders.id, { onDelete: "cascade" }),
    /** Soft ref to catalog_products; null = service/free-text line. */
    productId: uuid("product_id"),
    description: text("description").notNull(),
    quantity: numericNumber12("quantity").notNull(),
    unitPrice: numericNumber12("unit_price").notNull(),
    discountPercent: numericNumber12("discount_percent").notNull().default(0),
    taxRate: numericNumber12("tax_rate").notNull().default(0),
    taxAmount: numericNumber12("tax_amount").notNull().default(0),
    /** Net line amount after discount, before tax. */
    lineTotal: numericNumber12("line_total").notNull(),
    quantityDelivered: numericNumber12("quantity_delivered")
      .notNull()
      .default(0),
    quantityInvoiced: numericNumber12("quantity_invoiced").notNull().default(0),
    /** Came back and is not replaced: neither owed nor billed any more. */
    quantityReturned: numericNumber12("quantity_returned").notNull().default(0),
    /**
     * Measured on site and billed as final: replaces the ordered quantity in
     * what is owed. The ordered one stays.
     */
    quantityMeasured: numericNumber("quantity_measured"),
    ...lineShapeColumns(),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [index("idx_sales_order_lines_order").on(table.orderId)],
);

/**
 * One shipment against a sales order (Odoo outgoing picking), or goods that
 * came back from it (kind RETURN). Line quantities are positive either way.
 */
export const salesDeliveries = pgTable(
  "sales_deliveries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => salesOrders.id, { onDelete: "cascade" }),
    kind: text("kind", { enum: SalesDeliveryKindDB })
      .notNull()
      .default(SalesDeliveryKind.DELIVERY),
    deliveryNumber: text("delivery_number").notNull(),
    /** Soft ref to inventory warehouses. */
    warehouseId: uuid("warehouse_id"),
    /** COGS / Inventory posting, null when no stocked product shipped. */
    journalEntryId: uuid("journal_entry_id"),
    deliveredByUserId: uuid("delivered_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    deliveredAt: timestamp("delivered_at").defaultNow().notNull(),
    notes: text("notes"),
  },
  (table) => [index("idx_sales_deliveries_order").on(table.orderId)],
);

export const salesDeliveryLines = pgTable(
  "sales_delivery_lines",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    deliveryId: uuid("delivery_id")
      .notNull()
      .references(() => salesDeliveries.id, { onDelete: "cascade" }),
    orderLineId: uuid("order_line_id")
      .notNull()
      .references(() => salesOrderLines.id, { onDelete: "cascade" }),
    quantity: numericNumber12("quantity").notNull(),
    /** Cost per unit taken from stock at delivery time (COGS basis). */
    unitCost: numericNumber12("unit_cost"),
  },
  (table) => [index("idx_sales_delivery_lines_delivery").on(table.deliveryId)],
);

/** Every invoice raised from a sales order, regular or down payment. */
export const salesOrderInvoices = pgTable(
  "sales_order_invoices",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => salesOrders.id, { onDelete: "cascade" }),
    /** Soft ref to payment_invoices. */
    invoiceId: uuid("invoice_id").notNull(),
    kind: text("kind", { enum: SalesOrderInvoiceKindDB }).notNull(),
    /** Net amount this invoice bills against the order. */
    amount: numericNumber("amount").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("idx_sales_order_invoices_order").on(table.orderId),
    unique("uq_sales_order_invoices_invoice").on(table.invoiceId),
  ],
);

/** A site measurement (Aufmaß) for an order or a project. */
export const salesMeasurementSheets = pgTable(
  "sales_measurement_sheets",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    orderId: uuid("order_id").references(() => salesOrders.id, {
      onDelete: "cascade",
    }),
    projectId: uuid("project_id").references(() => projects.id, {
      onDelete: "cascade",
    }),
    title: text("title").notNull(),
    measuredOn: date("measured_on", { mode: "string" }).notNull(),
    overMeasure: text("over_measure", { enum: OverMeasureRuleDB })
      .notNull()
      .default(OverMeasureRule.NONE),
    createdByUserId: uuid("created_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("idx_sales_measurement_sheets_company").on(table.companyId),
    index("idx_sales_measurement_sheets_order").on(table.orderId),
    index("idx_sales_measurement_sheets_project").on(table.projectId),
  ],
);

/** One measured row: a place, its formula and the openings taken off. */
export const salesMeasurementEntries = pgTable(
  "sales_measurement_entries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sheetId: uuid("sheet_id")
      .notNull()
      .references(() => salesMeasurementSheets.id, { onDelete: "cascade" }),
    /** Null = a position found on site that no order line has. */
    orderLineId: uuid("order_line_id").references(() => salesOrderLines.id, {
      onDelete: "set null",
    }),
    positionNumber: text("position_number"),
    description: text("description").notNull(),
    unit: text("unit", { enum: LINE_UNITS }),
    place: text("place").notNull(),
    formula: text("formula").notNull(),
    openings: text("openings"),
    quantity: numericNumber("quantity").notNull(),
    /** Soft ref to payment_invoices: locked while that invoice is not void. */
    billedInvoiceId: uuid("billed_invoice_id"),
    createdByUserId: uuid("created_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("idx_sales_measurement_entries_sheet").on(table.sheetId),
    index("idx_sales_measurement_entries_line").on(table.orderLineId),
  ],
);

export const salesOrdersRelations = relations(salesOrders, ({ many }) => ({
  lines: many(salesOrderLines),
  deliveries: many(salesDeliveries),
  invoices: many(salesOrderInvoices),
}));

export const salesOrderLinesRelations = relations(
  salesOrderLines,
  ({ one }) => ({
    order: one(salesOrders, {
      fields: [salesOrderLines.orderId],
      references: [salesOrders.id],
    }),
  }),
);

export const salesDeliveriesRelations = relations(
  salesDeliveries,
  ({ one, many }) => ({
    order: one(salesOrders, {
      fields: [salesDeliveries.orderId],
      references: [salesOrders.id],
    }),
    lines: many(salesDeliveryLines),
  }),
);

export const salesDeliveryLinesRelations = relations(
  salesDeliveryLines,
  ({ one }) => ({
    delivery: one(salesDeliveries, {
      fields: [salesDeliveryLines.deliveryId],
      references: [salesDeliveries.id],
    }),
  }),
);

export const salesOrderInvoicesRelations = relations(
  salesOrderInvoices,
  ({ one }) => ({
    order: one(salesOrders, {
      fields: [salesOrderInvoices.orderId],
      references: [salesOrders.id],
    }),
  }),
);

export const selectSalesOrderSchema = createSelectSchema(salesOrders);
export const insertSalesOrderSchema = createInsertSchema(salesOrders);
export const selectSalesOrderLineSchema = createSelectSchema(salesOrderLines);
export const insertSalesOrderLineSchema = createInsertSchema(salesOrderLines);
export const selectSalesDeliverySchema = createSelectSchema(salesDeliveries);
export const selectSalesDeliveryLineSchema =
  createSelectSchema(salesDeliveryLines);
export const selectSalesOrderInvoiceSchema =
  createSelectSchema(salesOrderInvoices);

export type SalesOrder = z.infer<typeof selectSalesOrderSchema>;
export type NewSalesOrder = z.infer<typeof insertSalesOrderSchema>;
export type SalesOrderLine = z.infer<typeof selectSalesOrderLineSchema>;
export type SalesDelivery = z.infer<typeof selectSalesDeliverySchema>;
export type SalesDeliveryLine = z.infer<typeof selectSalesDeliveryLineSchema>;
export type SalesOrderInvoice = z.infer<typeof selectSalesOrderInvoiceSchema>;

/**
 * Pricelists
 * Customer-specific or volume prices: a partner points at a pricelist, and
 * new quote/order/invoice lines take the first matching item (product or
 * all products, min quantity, validity), as a fixed price or a discount.
 */
export const salesPricelists = pgTable(
  "sales_pricelists",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    currency: text("currency").notNull().default("EUR"),
    /** Used for partners without their own pricelist. */
    isDefault: boolean("is_default").notNull().default(false),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [index("sales_pricelists_company_idx").on(table.companyId)],
);

export const salesPricelistItems = pgTable(
  "sales_pricelist_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    pricelistId: uuid("pricelist_id")
      .notNull()
      .references(() => salesPricelists.id, { onDelete: "cascade" }),
    /** Soft ref to catalog products; null = applies to every product. */
    productId: uuid("product_id"),
    minQuantity: numericNumber12("min_quantity").notNull().default(1),
    /** Either a fixed unit price or a percentage off the list price. */
    fixedPrice: numericNumber("fixed_price"),
    discountPercent: numericNumber12("discount_percent"),
    validFrom: timestamp("valid_from"),
    validTo: timestamp("valid_to"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("sales_pricelist_items_list_idx").on(
      table.pricelistId,
      table.productId,
    ),
  ],
);

export type SalesPricelist = typeof salesPricelists.$inferSelect;
export type SalesPricelistItem = typeof salesPricelistItems.$inferSelect;
