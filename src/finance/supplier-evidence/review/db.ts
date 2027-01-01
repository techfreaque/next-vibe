import {
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "next-vibe/identity/user/db";

import { companies } from "@/companies/db";
import { contactPartners } from "@/contacts/db";
import { paymentBills } from "@/payment/db";

import {
  type FieldConfidenceEntry,
  type ReviewCorrectionEntry,
  ReviewDocumentType,
  ReviewDocumentTypeDB,
  type ReviewExtractedLine,
  ReviewSourceChannelDB,
  ReviewStatus,
  ReviewStatusDB,
} from "./enum";

export const supplierDocumentReviewItems = pgTable(
  "supplier_document_review_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "restrict" }),
    sourceChannel: text("source_channel", {
      enum: ReviewSourceChannelDB,
    }).notNull(),
    status: text("status", { enum: ReviewStatusDB })
      .notNull()
      .default(ReviewStatus.PENDING_REVIEW),
    documentType: text("document_type", { enum: ReviewDocumentTypeDB })
      .notNull()
      .default(ReviewDocumentType.INVOICE),
    sourceFilename: text("source_filename"),
    sourceMimeType: text("source_mime_type"),
    sourceSha256: text("source_sha256").notNull(),
    rawPayloadText: text("raw_payload_text"),
    /** The received file as base64, byte for byte, until it is archived. */
    originalFile: text("original_file"),
    supplierName: text("supplier_name"),
    supplierVatNumber: text("supplier_vat_number"),
    supplierRegistrationNumber: text("supplier_registration_number"),
    supplierIban: text("supplier_iban"),
    matchedVendorId: uuid("matched_vendor_id").references(
      () => contactPartners.id,
      { onDelete: "set null" },
    ),
    documentNumber: text("document_number"),
    issueDate: date("issue_date"),
    dueDate: date("due_date"),
    currency: text("currency"),
    subtotal: numeric("subtotal", { precision: 14, scale: 2 }),
    taxAmount: numeric("tax_amount", { precision: 14, scale: 2 }),
    totalAmount: numeric("total_amount", { precision: 14, scale: 2 }),
    extractedLines: jsonb("extracted_lines")
      .$type<ReviewExtractedLine[]>()
      .notNull()
      .default([]),
    fieldConfidences: jsonb("field_confidences")
      .$type<Record<string, FieldConfidenceEntry>>()
      .notNull()
      .default({}),
    overallConfidence: numeric("overall_confidence", {
      precision: 4,
      scale: 3,
    }).notNull(),
    uncertaintyReasons: jsonb("uncertainty_reasons")
      .$type<string[]>()
      .notNull()
      .default([]),
    duplicateCandidateBillIds: jsonb("duplicate_candidate_bill_ids")
      .$type<string[]>()
      .notNull()
      .default([]),
    correctionHistory: jsonb("correction_history")
      .$type<ReviewCorrectionEntry[]>()
      .notNull()
      .default([]),
    createdBillId: uuid("created_bill_id").references(() => paymentBills.id, {
      onDelete: "set null",
    }),
    resolutionNote: text("resolution_note"),
    resolvedByUserId: uuid("resolved_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
    submittedByUserId: uuid("submitted_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    revision: integer("revision").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("idx_supplier_doc_review_company_status").on(
      table.companyId,
      table.status,
      table.createdAt,
    ),
    index("idx_supplier_doc_review_company_sha256").on(
      table.companyId,
      table.sourceSha256,
    ),
    index("idx_supplier_doc_review_company_created").on(
      table.companyId,
      table.createdAt,
    ),
  ],
);

export type SupplierDocumentReviewRow =
  typeof supplierDocumentReviewItems.$inferSelect;
export type NewSupplierDocumentReviewRow =
  typeof supplierDocumentReviewItems.$inferInsert;
