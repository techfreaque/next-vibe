import {
  boolean,
  doublePrecision,
  index,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { users } from "next-vibe/identity/user/db";
import type { z } from "zod";

import type { PacingOverride, SourcePacing } from "./pacing";

/**
 * Read once, to fill the store that all instances on a machine share
 * (`storedPolicies` in repository.ts). Nothing writes here any more.
 */
export const agentSourcePolicies = pgTable("agent_source_policies", {
  source: text("source").primaryKey(),
  pacing: jsonb("pacing").$type<SourcePacing>().notNull(),
  override: jsonb("override").$type<PacingOverride>(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const agentUserSourceGrants = pgTable(
  "agent_user_source_grants",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    source: text("source").notNull(),
    allowed: boolean("allowed").notNull(),
    weeklyValueBudgetUsd: doublePrecision("weekly_value_budget_usd"),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.source] })],
);

/** Durable list-value budget for a single native stream, retained with its spend history. */
export const agentPacingReservations = pgTable(
  "agent_pacing_reservations",
  {
    runId: uuid("run_id").primaryKey(),
    threadId: uuid("thread_id").notNull(),
    actorId: uuid("actor_id").notNull(),
    source: text("source").notNull(),
    reservedValueUsd: doublePrecision("reserved_value_usd"),
    settledValueUsd: doublePrecision("settled_value_usd"),
    settledAt: timestamp("settled_at", { withTimezone: true }),
    releasedAt: timestamp("released_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("agent_pacing_reservations_source_settled_at_idx").on(
      table.source,
      table.settledAt,
    ),
  ],
);

export const selectAgentPacingReservationSchema = createSelectSchema(
  agentPacingReservations,
);
export const insertAgentPacingReservationSchema = createInsertSchema(
  agentPacingReservations,
);
export type SelectAgentPacingReservation = z.infer<
  typeof selectAgentPacingReservationSchema
>;
export type InsertAgentPacingReservation = z.infer<
  typeof insertAgentPacingReservationSchema
>;
