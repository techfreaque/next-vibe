/**
 * Execute-tool durable state.
 *
 * pending_call_results — the CROSS-PROCESS handoff for WAIT results. An
 * instance runs multiple processes sharing one DB (dev server, CLI, tests):
 * the tool-execute-result event can land in a process that holds NO in-memory
 * pending call for it (the waiter lives elsewhere, or the requester
 * restarted). The receiving process persists the outcome here; every
 * `awaitPendingCallResult` polls this table as its fallback, so a WAIT
 * resolves no matter which process the result arrived in — and survives a
 * requester restart. Standalone reads consume rows. Parked calls retain
 * their result for revival recovery until stale rows are purged on insert.
 */

import { boolean, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";

import type { WidgetData } from "../core/utils/json";

export const pendingCallResults = pgTable("pending_call_results", {
  /** The requester's callId — one durable result per call. */
  callId: text("call_id").primaryKey(),
  status: text("status", { enum: ["completed", "failed"] })
    .$type<"completed" | "failed">()
    .notNull(),
  output: jsonb("output").$type<Record<string, WidgetData> | null>(),
  mediaReceiptId: text("media_receipt_id"),
  mediaPeerId: text("media_peer_id"),
  mediaAccepted: boolean("media_accepted"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
