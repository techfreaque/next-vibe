/**
 * ID checks that unlock the /v1 API for card buyers before the waiting period
 * ends. Privacy: the document images are NEVER stored here. They travel only
 * inside the review mail to Thea's mailbox, and that mail is deleted when the
 * reviewer decides (reviewMailId is the handle for the deletion and is
 * cleared with it). The SHA-256 of the files stays, so the same document
 * submitted from another account is flagged; a hash cannot be turned back
 * into the image.
 */

import {
  boolean,
  index,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "next-vibe/identity/user/db";

import {
  ApiVerificationRejectReasonDB,
  ApiVerificationStatus,
  ApiVerificationStatusDB,
  IdDocumentTypeDB,
} from "./enum";

export const apiUnlockVerifications = pgTable(
  "api_unlock_verifications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    status: text("status", { enum: ApiVerificationStatusDB })
      .notNull()
      .default(ApiVerificationStatus.PENDING),
    documentType: text("document_type", { enum: IdDocumentTypeDB }).notNull(),
    /** A selfie holding the document was attached. */
    hasSelfie: boolean("has_selfie").notNull().default(false),
    /** SHA-256 hex of the document file (duplicate detection, not the image). */
    documentSha256: text("document_sha256").notNull(),
    /**
     * Message-ID of the review mail that carries the images. Cleared once the
     * mail is deleted after the decision; null = nothing left to delete.
     */
    reviewMailId: text("review_mail_id"),
    /** When the review mail (and with it the images) was deleted. */
    documentDeletedAt: timestamp("document_deleted_at"),
    decidedAt: timestamp("decided_at"),
    decidedBy: uuid("decided_by").references(() => users.id, {
      onDelete: "set null",
    }),
    rejectReason: text("reject_reason", {
      enum: ApiVerificationRejectReasonDB,
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("api_unlock_verifications_user_idx").on(
      table.userId,
      table.createdAt,
    ),
    index("api_unlock_verifications_status_idx").on(
      table.status,
      table.createdAt,
    ),
    index("api_unlock_verifications_sha_idx").on(table.documentSha256),
  ],
);

export type ApiUnlockVerification = typeof apiUnlockVerifications.$inferSelect;
