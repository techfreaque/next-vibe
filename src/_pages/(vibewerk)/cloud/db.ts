/**
 * Orders of Vibewerk Cloud: from the order to the customer's own instance.
 *
 * Company, contact, products and invoices are the ones of the ERP. This table
 * only holds what none of them knows: the wanted name and how far we are.
 */

import { sql } from "drizzle-orm";
import {
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { users } from "next-vibe/identity/user/db";

import { companies } from "@/companies/db";

import {
  CloudOrderStatus,
  CloudOrderStatusDB,
  CloudPaymentMethodDB,
  type CloudSetupTaskValue,
} from "./enum";

export const vibewerkCloudOrders = pgTable(
  "vibewerk_cloud_orders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** The customer. Its people are sent to its row in `vibewerkCloudDomains`. */
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "restrict" }),
    /** Who ordered. */
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    /** Issues the invoices. */
    sellerCompanyId: uuid("seller_company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "restrict" }),
    /** The customer as a contact of the seller. */
    partnerId: uuid("partner_id").notNull(),
    /** Monthly product: the plan. */
    productId: uuid("product_id").notNull(),
    /** First label of the wanted address. */
    instanceName: text("instance_name").notNull(),
    paymentMethod: text("payment_method", {
      enum: CloudPaymentMethodDB,
    }).notNull(),
    status: text("status", { enum: CloudOrderStatusDB }).notNull(),
    assigneeUserId: uuid("assignee_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    checklist: jsonb("checklist")
      .$type<(typeof CloudSetupTaskValue)[]>()
      .notNull()
      .default([]),
    note: text("note"),
    /** Setup and first month. */
    invoiceId: uuid("invoice_id"),
    /** Every further month. */
    scheduleId: uuid("schedule_id"),
    /** Language of the mails and invoices. */
    locale: text("locale").$type<CountryLanguage>().notNull(),
    paidAt: timestamp("paid_at"),
    readyAt: timestamp("ready_at"),
    pausedAt: timestamp("paused_at"),
    endedAt: timestamp("ended_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    // The name is free again once an order has ended.
    uniqueIndex("uq_vibewerk_cloud_orders_name")
      .on(table.instanceName)
      .where(sql`status <> ${sql.raw(`'${CloudOrderStatus.ENDED}'`)}`),
    uniqueIndex("uq_vibewerk_cloud_orders_company")
      .on(table.companyId)
      .where(sql`status <> ${sql.raw(`'${CloudOrderStatus.ENDED}'`)}`),
    index("idx_vibewerk_cloud_orders_status").on(table.status),
    index("idx_vibewerk_cloud_orders_user").on(table.userId),
  ],
);

/**
 * The host of a company's own installation. One per company, so everybody who
 * works there has it. Only our order tool writes it, no form of the company.
 */
export const vibewerkCloudDomains = pgTable("vibewerk_cloud_domains", {
  companyId: uuid("company_id")
    .primaryKey()
    .references(() => companies.id, { onDelete: "cascade" }),
  domain: text("domain").notNull().unique("uq_vibewerk_cloud_domains_domain"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type CloudOrder = typeof vibewerkCloudOrders.$inferSelect;
