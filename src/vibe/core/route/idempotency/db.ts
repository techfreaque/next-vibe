import { sql } from "drizzle-orm";
import {
  check,
  index,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { leads } from "next-vibe/identity/lead/db";
import { users } from "next-vibe/identity/user/db";

/**
 * One row per user action on an `idempotencyKey` endpoint (owner + endpoint +
 * key). The first attempt claims it and runs; a repeat of the same action
 * (a browser resend after a lost send) reads the stored answer instead of
 * running and charging again. Settled rows are deleted after a day.
 */
export const idempotentRequests = pgTable(
  "idempotent_requests",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }),
    leadId: uuid("lead_id").references(() => leads.id, { onDelete: "cascade" }),
    /** Endpoint path + method, e.g. "vibe/agent/image-generation/POST". */
    endpoint: text("endpoint").notNull(),
    idempotencyKey: text("idempotency_key").notNull(),
    status: text("status", { enum: ["running", "settled"] }).notNull(),
    /** The first attempt's wire answer (ResponseType as JSON text). */
    response: text("response"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    settledAt: timestamp("settled_at"),
  },
  (table) => [
    check(
      "idempotent_requests_single_owner",
      sql`num_nonnulls(${table.userId}, ${table.leadId}) = 1`,
    ),
    uniqueIndex("idempotent_requests_user_key_idx")
      .on(table.userId, table.endpoint, table.idempotencyKey)
      .where(sql`${table.userId} IS NOT NULL`),
    uniqueIndex("idempotent_requests_lead_key_idx")
      .on(table.leadId, table.endpoint, table.idempotencyKey)
      .where(sql`${table.leadId} IS NOT NULL`),
    index("idempotent_requests_created_idx").on(table.createdAt),
  ],
);
