import {
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "next-vibe/identity/user/db";

import { companies } from "@/companies/db";

import type { ImportDocument, RecordProvenance } from "./model";

export const accountingImportApplications = pgTable(
  "accounting_import_applications",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    appliedBy: uuid("applied_by").references(() => users.id, {
      onDelete: "set null",
    }),
    sourceUnit: text("source_unit").notNull(),
    format: text("format").notNull(),
    sourceBookNumber: text("source_book_number").notNull(),
    sourceId: text("source_id"),
    sourceExternalId: text("source_external_id"),
    fingerprint: text("fingerprint").notNull(),
    vendorId: uuid("vendor_id").notNull(),
    document: jsonb("document").$type<ImportDocument>().notNull(),
    provenance: jsonb("provenance").$type<RecordProvenance>().notNull(),
    billId: uuid("bill_id"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    unique("uq_acct_import_book").on(
      table.companyId,
      table.format,
      table.sourceUnit,
      table.sourceBookNumber,
    ),
    unique("uq_acct_import_id").on(
      table.companyId,
      table.format,
      table.sourceUnit,
      table.sourceId,
    ),
    unique("uq_acct_import_external").on(
      table.companyId,
      table.format,
      table.sourceUnit,
      table.sourceExternalId,
    ),
    index("idx_acct_import_bill").on(table.companyId, table.billId),
  ],
);
