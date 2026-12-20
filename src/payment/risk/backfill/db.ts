import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

import { paymentTransactions } from "../../db";
import type { PaymentAttemptActivity } from "../attempt-rules";
import { PaymentRiskActionDB, PaymentRiskLevelDB } from "../enum";
import type { PaymentRiskSignal } from "../rules";

/** Historical observations are isolated from the live policy's assessments. */
export const paymentRiskBackfillAssessments = pgTable(
  "payment_risk_backfill_assessments",
  {
    paymentTransactionId: uuid("payment_transaction_id")
      .notNull()
      .references(() => paymentTransactions.id, { onDelete: "cascade" }),
    rulesVersion: integer("rules_version").notNull(),
    score: integer("score").notNull(),
    level: text("level", { enum: PaymentRiskLevelDB }).notNull(),
    suggestedAction: text("suggested_action", {
      enum: PaymentRiskActionDB,
    }).notNull(),
    signals: jsonb("signals").$type<PaymentRiskSignal[]>().notNull(),
    attemptActivity: jsonb("attempt_activity").$type<PaymentAttemptActivity>(),
    providerEvidence: boolean("provider_evidence").notNull(),
    accountKnown: boolean("account_known").notNull(),
    paidAt: timestamp("paid_at").notNull(),
    assessedAt: timestamp("assessed_at").defaultNow().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.paymentTransactionId, table.rulesVersion] }),
    index("payment_risk_backfill_version_level_idx").on(
      table.rulesVersion,
      table.level,
    ),
  ],
);
