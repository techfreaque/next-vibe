/**
 * Public system status: probe results per component and incidents with their
 * timeline. Rows hold component keys and states only, never hostnames,
 * addresses or request data.
 */

import {
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "next-vibe/identity/user/db";

import {
  CheckStateDB,
  IncidentImpactDB,
  IncidentStateDB,
  StatusComponentDB,
  type StatusComponentValue,
} from "./enum";

/** One probe result per component, written every 5 minutes by the probe task. */
export const statusChecks = pgTable(
  "status_checks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    component: text("component", { enum: StatusComponentDB }).notNull(),
    state: text("state", { enum: CheckStateDB }).notNull(),
    /** Probe latency in milliseconds, where it was measured. */
    latencyMs: integer("latency_ms"),
    checkedAt: timestamp("checked_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("status_checks_component_checked_idx").on(
      table.component,
      table.checkedAt,
    ),
    index("status_checks_checked_idx").on(table.checkedAt),
  ],
);

/** An outage, degradation or maintenance window posted by an admin. */
export const statusIncidents = pgTable(
  "status_incidents",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: text("title").notNull(),
    impact: text("impact", { enum: IncidentImpactDB }).notNull(),
    state: text("state", { enum: IncidentStateDB }).notNull(),
    components: jsonb("components")
      .$type<StatusComponentValue[]>()
      .notNull()
      .default([]),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull(),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
    createdByUserId: uuid("created_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("status_incidents_started_idx").on(table.startedAt)],
);

/** Timeline of an incident: every state change with its public message. */
export const statusIncidentUpdates = pgTable(
  "status_incident_updates",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    incidentId: uuid("incident_id")
      .notNull()
      .references(() => statusIncidents.id, { onDelete: "cascade" }),
    state: text("state", { enum: IncidentStateDB }).notNull(),
    message: text("message").notNull(),
    createdByUserId: uuid("created_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("status_incident_updates_incident_idx").on(
      table.incidentId,
      table.createdAt,
    ),
  ],
);

export type StatusCheck = typeof statusChecks.$inferSelect;
export type StatusIncident = typeof statusIncidents.$inferSelect;
export type StatusIncidentUpdate = typeof statusIncidentUpdates.$inferSelect;
