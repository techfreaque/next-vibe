/**
 * Contact verification history: one row per public-register check of a
 * contact (customer or supplier). The newest row per contact and check is the
 * current state; older rows stay as dated evidence of what the register said.
 */

import {
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "next-vibe/identity/user/db";

import { companies } from "@/companies/db";

import { contactPartners } from "../db";
import {
  VerificationCheckKindDB,
  VerificationProviderDB,
  VerificationStatusDB,
} from "./enum";
import type { VerificationDetails } from "./shared/schema";

export const contactPartnerVerifications = pgTable(
  "contact_partner_verifications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    partnerId: uuid("partner_id")
      .notNull()
      .references(() => contactPartners.id, { onDelete: "cascade" }),
    checkKind: text("check_kind", { enum: VerificationCheckKindDB }).notNull(),
    provider: text("provider", { enum: VerificationProviderDB }).notNull(),
    status: text("status", { enum: VerificationStatusDB }).notNull(),
    /** Identifier sent to the register (VAT id, company number, name). */
    subject: text("subject"),
    /** Date of the register data when the register states it (ISO day). */
    sourceDate: text("source_date"),
    details: jsonb("details")
      .$type<VerificationDetails>()
      .notNull()
      .default({}),
    checkedAt: timestamp("checked_at").defaultNow().notNull(),
    checkedByUserId: uuid("checked_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
  },
  (table) => [
    index("idx_contact_partner_verifications_partner").on(
      table.companyId,
      table.partnerId,
      table.checkKind,
      table.checkedAt,
    ),
    index("idx_contact_partner_verifications_company_status").on(
      table.companyId,
      table.status,
    ),
  ],
);

export type ContactPartnerVerificationRow =
  typeof contactPartnerVerifications.$inferSelect;
export type NewContactPartnerVerification =
  typeof contactPartnerVerifications.$inferInsert;
