import {
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

import { PaymentProviderDB } from "../../enum";
import type { WebhookData } from "../../providers/types";
import { captureRetryStages, captureRetryStatuses } from "./policy";

/**
 * Payment webhooks whose accounting capture or posting did not finish on
 * delivery (e.g. a Whop sale webhook that arrives before Whop's ledger shows
 * the payment). The retry task re-runs the same capture with backoff until it
 * posts or the attempts run out. Capture and posting are idempotent, so a
 * retry never books twice.
 */
export const paymentAccountingCaptureRetries = pgTable(
  "payment_accounting_capture_retries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    provider: text("provider", { enum: PaymentProviderDB }).notNull(),
    /** paymentWebhooks.providerEventId; the signed body is read from there. */
    providerEventId: text("provider_event_id").notNull(),
    eventType: text("event_type").notNull(),
    /** The verified, provider-normalized event data of the delivery. */
    eventData: jsonb("event_data").$type<WebhookData>().notNull(),
    stage: text("stage", { enum: captureRetryStages }).notNull(),
    status: text("status", { enum: captureRetryStatuses })
      .notNull()
      .default("pending"),
    evidenceId: uuid("evidence_id"),
    /** Last posting outcome or capture result, for the admin view and logs. */
    lastOutcome: text("last_outcome"),
    attempts: integer("attempts").notNull().default(0),
    nextAttemptAt: timestamp("next_attempt_at").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    unique("payment_accounting_capture_retry_event").on(
      table.provider,
      table.providerEventId,
    ),
    index("idx_payment_accounting_capture_retry_due").on(
      table.status,
      table.nextAttemptAt,
    ),
  ],
);
