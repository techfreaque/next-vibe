import {
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "next-vibe/identity/user/db";

import { paymentTransactions } from "../../db";
import { PaymentRiskLevelDB } from "../enum";
import { HoldDecisionDB, HoldOutcomeDB, HoldReasonDB } from "./enum";

/**
 * One row per held card payment (Whop `review` rule): our capture / void
 * decision and what happened at the provider. The risk score itself lives
 * in payment_risk_assessments (same payment transaction).
 */
export const paymentHoldReviews = pgTable(
  "payment_hold_reviews",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    providerPaymentId: text("provider_payment_id").notNull().unique(),
    paymentTransactionId: uuid("payment_transaction_id").references(
      () => paymentTransactions.id,
      { onDelete: "set null" },
    ),
    userId: uuid("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    decision: text("decision", { enum: HoldDecisionDB }).notNull(),
    reason: text("reason", { enum: HoldReasonDB }).notNull(),
    score: integer("score"),
    level: text("level", { enum: PaymentRiskLevelDB }),
    outcome: text("outcome", { enum: HoldOutcomeDB }).notNull(),
    providerError: text("provider_error"),
    authorizedAt: timestamp("authorized_at", { withTimezone: true }),
    decidedAt: timestamp("decided_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    noticeClaimedAt: timestamp("notice_claimed_at", { withTimezone: true }),
    noticeSentAt: timestamp("notice_sent_at", { withTimezone: true }),
  },
  (table) => [
    index("payment_hold_reviews_transaction_idx").on(
      table.paymentTransactionId,
    ),
    index("payment_hold_reviews_decided_idx").on(table.decidedAt),
  ],
);
