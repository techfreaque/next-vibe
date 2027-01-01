/**
 * Contacts database schema
 * One partner master per company: the customers it sells to and the
 * suppliers it buys from (Odoo res.partner). A partner is a company or a
 * person; people and extra addresses hang under a parent company partner.
 */

import { relations } from "drizzle-orm";
import {
  type AnyPgColumn,
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { users } from "next-vibe/identity/user/db";
import type { z } from "zod";

import { companies } from "../companies/db";
import {
  PartnerAddressType,
  PartnerAddressTypeDB,
  PartnerKind,
  PartnerKindDB,
  PartnerSalutationDB,
} from "./enum";

export const contactPartners = pgTable(
  "contact_partners",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    kind: text("kind", { enum: PartnerKindDB })
      .notNull()
      .default(PartnerKind.COMPANY),
    /** Parent company partner for people and extra addresses. */
    parentId: uuid("parent_id").references(
      (): AnyPgColumn => contactPartners.id,
      { onDelete: "cascade" },
    ),
    addressType: text("address_type", { enum: PartnerAddressTypeDB })
      .notNull()
      .default(PartnerAddressType.CONTACT),
    /** A person's is always first and last name, when those are known. */
    name: text("name").notNull(),
    salutation: text("salutation", { enum: PartnerSalutationDB }),
    firstName: text("first_name"),
    lastName: text("last_name"),
    /** Internal reference (customer/supplier number), unique per company. */
    code: text("code"),
    jobTitle: text("job_title"),
    email: text("email"),
    phone: text("phone"),
    website: text("website"),
    vatNumber: text("vat_number"),
    taxId: text("tax_id"),
    registrationNumber: text("registration_number"),
    /** Reference the customer wants on e-invoices, e.g. a Leitweg-ID (BT-10). */
    eInvoiceReference: text("e_invoice_reference"),
    addressLine1: text("address_line1"),
    addressLine2: text("address_line2"),
    city: text("city"),
    region: text("region"),
    postalCode: text("postal_code"),
    /** ISO 3166-1 alpha-2. */
    country: text("country"),
    /** BCP 47 language for documents sent to this partner. */
    language: text("language"),
    isCustomer: boolean("is_customer").notNull().default(false),
    isVendor: boolean("is_vendor").notNull().default(false),
    defaultCurrency: text("default_currency"),
    customerPaymentTermsDays: integer("customer_payment_terms_days"),
    vendorPaymentTermsDays: integer("vendor_payment_terms_days"),
    /** Soft ref to payment_terms for sales documents (overrides the days field). */
    customerPaymentTermsId: uuid("customer_payment_terms_id"),
    /** Soft ref to payment_terms for supplier bills. */
    vendorPaymentTermsId: uuid("vendor_payment_terms_id"),
    /** Soft ref to sales_pricelists. */
    pricelistId: uuid("pricelist_id"),
    iban: text("iban"),
    bic: text("bic"),
    /** Supplier side: soft ref to tax_rates, default for this supplier's bill lines. */
    defaultTaxRateId: uuid("default_tax_rate_id"),
    /** Supplier side: services bought from it are reverse-charge (the buyer owes the VAT). */
    reverseChargeServices: boolean("reverse_charge_services")
      .notNull()
      .default(false),
    /**
     * Supplier side: bank counterparty names of this partner. A bank line whose
     * counterparty contains one of them (case-insensitive) belongs to it, e.g.
     * for reverse-charge tax on costs booked straight from the bank.
     */
    bankCounterpartyNames: jsonb("bank_counterparty_names")
      .$type<string[]>()
      .notNull()
      .default([]),
    /** Free tags, e.g. ["wholesale", "key account"]. */
    tags: jsonb("tags").$type<string[]>().notNull().default([]),
    notes: text("notes"),
    isActive: boolean("is_active").notNull().default(true),
    /**
     * Platform account this contact record belongs to. Users are listed from
     * the users table; a record exists only once someone creates one (e.g. a
     * sales order). At most one record per company and account.
     */
    userId: uuid("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("idx_contact_partners_company").on(table.companyId),
    index("idx_contact_partners_company_active").on(
      table.companyId,
      table.isActive,
    ),
    index("idx_contact_partners_parent").on(table.parentId),
    index("idx_contact_partners_company_vat").on(
      table.companyId,
      table.vatNumber,
    ),
    unique("uq_contact_partners_company_code").on(table.companyId, table.code),
    unique("uq_contact_partners_company_user").on(
      table.companyId,
      table.userId,
    ),
  ],
);

export const contactPartnersRelations = relations(
  contactPartners,
  ({ one, many }) => ({
    parent: one(contactPartners, {
      fields: [contactPartners.parentId],
      references: [contactPartners.id],
      relationName: "partner_children",
    }),
    children: many(contactPartners, { relationName: "partner_children" }),
  }),
);

export const insertContactPartnerSchema = createInsertSchema(contactPartners);
export const selectContactPartnerSchema = createSelectSchema(contactPartners);

export type ContactPartner = z.infer<typeof selectContactPartnerSchema>;
export type NewContactPartner = z.infer<typeof insertContactPartnerSchema>;
