/**
 * Withholding tax register: tax we withheld from payees (to remit) and tax
 * payers withheld from us (creditable). The payee is a free-text name plus
 * an optional soft reference to the partner or bill it came from, so the
 * register never duplicates the contact master. Money in integer cents.
 */

import { sql } from "drizzle-orm";
import {
  type AnyPgColumn,
  bigint,
  check,
  date,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "next-vibe/identity/user/db";

import { companies } from "@/companies/db";

import {
  WithholdingBasisDB,
  WithholdingDirectionDB,
  WithholdingIncomeTypeDB,
  WithholdingStatus,
  WithholdingStatusDB,
} from "./enum";

export const taxWithholdingRecords = pgTable(
  "tax_withholding_records",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "restrict" }),
    direction: text("direction", { enum: WithholdingDirectionDB }).notNull(),
    payeeName: text("payee_name").notNull(),
    /** ISO 3166-1 alpha-2 residence of the other party. */
    counterpartyCountry: text("counterparty_country").notNull(),
    /** Soft ref to contact_partners, when known. */
    partnerId: uuid("partner_id"),
    /** Soft ref to the bill or invoice the payment settles. */
    sourceDocumentId: uuid("source_document_id"),
    incomeType: text("income_type", {
      enum: WithholdingIncomeTypeDB,
    }).notNull(),
    paymentDate: date("payment_date", { mode: "string" }).notNull(),
    currency: text("currency").notNull(),
    grossCents: bigint("gross_cents", { mode: "number" }).notNull(),
    basis: text("basis", { enum: WithholdingBasisDB }).notNull(),
    /** Rates in parts per million (1,000,000 = 100 %), exact for 15.825 %. */
    statutoryRatePpm: integer("statutory_rate_ppm"),
    appliedRatePpm: integer("applied_rate_ppm").notNull(),
    withheldCents: bigint("withheld_cents", { mode: "number" }).notNull(),
    netCents: bigint("net_cents", { mode: "number" }).notNull(),
    /** Residence certificate or exemption decision reference. */
    certificateRef: text("certificate_ref"),
    dueDate: date("due_date", { mode: "string" }),
    status: text("status", { enum: WithholdingStatusDB })
      .notNull()
      .default(WithholdingStatus.OPEN),
    settledOn: date("settled_on", { mode: "string" }),
    settlementRef: text("settlement_ref"),
    /** Set once the entry is withdrawn; the entry itself is never deleted. */
    reversedOn: date("reversed_on", { mode: "string" }),
    reversalReason: text("reversal_reason"),
    /** On a counter entry (negative amounts): the settled entry it takes back. */
    reversesRecordId: uuid("reverses_record_id").references(
      (): AnyPgColumn => taxWithholdingRecords.id,
      { onDelete: "restrict" },
    ),
    /** On a corrected entry: the wrong one it stands in for. */
    correctsRecordId: uuid("corrects_record_id").references(
      (): AnyPgColumn => taxWithholdingRecords.id,
      { onDelete: "restrict" },
    ),
    profileId: text("profile_id"),
    createdByUserId: uuid("created_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (row) => [
    index("tax_withholding_company_date_idx").on(
      row.companyId,
      row.paymentDate,
    ),
    index("tax_withholding_company_status_idx").on(row.companyId, row.status),
    index("tax_withholding_reverses_idx").on(row.reversesRecordId),
    index("tax_withholding_corrects_idx").on(row.correctsRecordId),
    check(
      "tax_withholding_amounts",
      sql`((${row.reversesRecordId} is null and ${row.grossCents} > 0 and ${row.withheldCents} >= 0 and ${row.netCents} >= 0) or (${row.reversesRecordId} is not null and ${row.grossCents} < 0 and ${row.withheldCents} <= 0 and ${row.netCents} <= 0)) and ${row.withheldCents} + ${row.netCents} = ${row.grossCents}`,
    ),
    check(
      "tax_withholding_rates",
      sql`${row.appliedRatePpm} between 0 and 1000000 and (${row.statutoryRatePpm} is null or ${row.statutoryRatePpm} between 0 and 1000000)`,
    ),
    check(
      "tax_withholding_country",
      sql`${row.counterpartyCountry} ~ '^[A-Z]{2}$'`,
    ),
    check("tax_withholding_currency", sql`${row.currency} ~ '^[A-Z]{3}$'`),
  ],
);

export type TaxWithholdingRecord = typeof taxWithholdingRecords.$inferSelect;
