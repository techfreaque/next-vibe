import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  customType,
  date,
  index,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

import { companies } from "@/companies/db";
import { paymentBills } from "@/payment/db";

import { RetentionReview, RetentionReviewDB } from "./enum";
import { MAX_ORIGINAL_BYTES } from "./limits";

const bytea = customType<{ data: Buffer; driverData: Uint8Array }>({
  dataType: () => "bytea",
  fromDriver: (bytes) => Buffer.from(bytes),
});

export const accountingOriginals = pgTable(
  "accounting_originals",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sequence: serial("sequence").notNull().unique(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "restrict" }),
    billId: uuid("bill_id")
      .notNull()
      .references(() => paymentBills.id, { onDelete: "restrict" }),
    documentDate: date("document_date").notNull(),
    documentYear: integer("document_year").notNull(),
    billNumber: text("bill_number").notNull(),
    supplier: text("supplier").notNull(),
    amount: text("amount").notNull(),
    currency: text("currency").notNull(),
    filename: text("filename").notNull(),
    mimeType: text("mime_type").notNull(),
    extension: text("extension").notNull(),
    length: integer("length").notNull(),
    contents: bytea("contents").notNull(),
    sha256: text("sha256").notNull(),
    recordedAt: timestamp("recorded_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    recordedBy: uuid("recorded_by").notNull(),
    platform: text("platform").notNull(),
    country: text("country"),
    profile: text("profile"),
    act: text("act"),
    sourceUrl: text("source_url"),
    minimumThrough: date("minimum_through"),
    reviewReason: text("review_reason", { enum: RetentionReviewDB }).notNull(),
  },
  (row) => [
    unique("accounting_originals_record_hash_key").on(
      row.companyId,
      row.billId,
      row.sha256,
    ),
    index("accounting_originals_company_idx").on(row.companyId, row.sequence),
    index("accounting_originals_year_idx").on(
      row.companyId,
      row.documentYear,
      row.sequence,
    ),
    index("accounting_originals_bill_idx").on(
      row.companyId,
      row.billId,
      row.sequence,
    ),
    check(
      "accounting_originals_length",
      sql`${row.length} between 1 and ${sql.raw(String(MAX_ORIGINAL_BYTES))} and octet_length(${row.contents}) = ${row.length}`,
    ),
    check(
      "accounting_originals_digest",
      sql`${row.sha256} = encode(sha256(${row.contents}), 'hex')`,
    ),
    check(
      "accounting_originals_year",
      sql`${row.documentYear} = extract(year from ${row.documentDate})`,
    ),
    check(
      "accounting_originals_retention",
      sql`num_nonnulls(${row.profile}, ${row.act}, ${row.sourceUrl}, ${row.minimumThrough}) in (0, 4)
    and (${row.reviewReason} = '${sql.raw(RetentionReview.EXTENSIONS)}') = (${row.profile} is not null)`,
    ),
  ],
);

export const accountingOriginalHoldEvents = pgTable(
  "accounting_original_hold_events",
  {
    sequence: serial("sequence").primaryKey(),
    evidenceId: uuid("evidence_id")
      .notNull()
      .references(() => accountingOriginals.id, { onDelete: "restrict" }),
    previousSequence: integer("previous_sequence").notNull(),
    active: boolean("active").notNull(),
    reason: text("reason").notNull(),
    recordedAt: timestamp("recorded_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    recordedBy: uuid("recorded_by").notNull(),
    platform: text("platform").notNull(),
  },
  (row) => [
    index("accounting_original_hold_events_evidence_idx").on(
      row.evidenceId,
      row.sequence,
    ),
    unique("accounting_original_hold_events_transition_key").on(
      row.evidenceId,
      row.previousSequence,
    ),
    check(
      "accounting_original_hold_events_previous",
      sql`${row.previousSequence} >= 0 and ${row.previousSequence} < ${row.sequence}`,
    ),
    check(
      "accounting_original_hold_events_reason",
      sql`length(trim(${row.reason})) between 1 and 500`,
    ),
  ],
);

export const archiveColumns = {
  id: accountingOriginals.id,
  sequence: accountingOriginals.sequence,
  companyId: accountingOriginals.companyId,
  recordId: accountingOriginals.billId,
  documentDate: accountingOriginals.documentDate,
  documentYear: accountingOriginals.documentYear,
  billNumber: accountingOriginals.billNumber,
  supplier: accountingOriginals.supplier,
  amount: accountingOriginals.amount,
  currency: accountingOriginals.currency,
  filename: accountingOriginals.filename,
  mimeType: accountingOriginals.mimeType,
  length: accountingOriginals.length,
  sha256: accountingOriginals.sha256,
  recordedAt: accountingOriginals.recordedAt,
  recordedBy: accountingOriginals.recordedBy,
  platform: accountingOriginals.platform,
  country: accountingOriginals.country,
  profile: accountingOriginals.profile,
  act: accountingOriginals.act,
  sourceUrl: accountingOriginals.sourceUrl,
  minimumThrough: accountingOriginals.minimumThrough,
  reviewReason: accountingOriginals.reviewReason,
};
