/**
 * Error Logs Database Schema
 * Single table for all error monitoring - one row per unique error (fingerprint).
 * Privacy-first: messages and stack traces are truncated on write.
 * Cleaned up by a daily task (6-month / 100K row retention).
 */

import { sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import type { z } from "zod";

import type { LoggerMetadata } from "../types";

/** Max characters for the truncated error message */
export const MAX_MESSAGE_LENGTH = 500;

/** Max characters for the truncated stack trace */
export const MAX_STACK_LENGTH = 1000;

/** How many occurrences' evidence one error row keeps. */
export const RECENT_EVIDENCE_LIMIT = 20;

/** One occurrence's classification signals (flat, no personal data). */
export type OccurrenceEvidence = Record<
  string,
  string | number | boolean | null
>;

/**
 * Error Logs Table
 * One row per unique error (fingerprint). Occurrences are counted, not duplicated.
 * On write: upsert by fingerprint - increment occurrences, update timestamp.
 * Resolve/reopen: flip the resolved flag on the single row.
 */
export const errorLogs = pgTable(
  "error_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    /** Truncated error message (max 500 chars) */
    message: text("message").notNull(),

    /** Error type classification (e.g. "INTERNAL_ERROR", "Error") */
    errorType: text("error_type"),

    /** Truncated stack trace - first few frames only (max 1000 chars) */
    stackTrace: text("stack_trace"),

    /** Raw logger metadata payload */
    metadata: jsonb("metadata").$type<LoggerMetadata[]>().default([]),

    /**
     * Classification signals of the last RECENT_EVIDENCE_LIMIT occurrences,
     * oldest first (`metadata` keeps only the latest sample). Written from a
     * log's `occurrenceEvidence` object: flat signals only, never raw IPs or
     * personal data, so a class can be judged across many occurrences.
     */
    recentEvidence: jsonb("recent_evidence")
      .$type<OccurrenceEvidence[]>()
      .notNull()
      .default([]),

    /** Deduplication fingerprint - hash of errorType + message prefix (unique) */
    fingerprint: text("fingerprint").notNull().unique(),

    /** Number of occurrences this row represents (>1 after dedup merges) */
    occurrences: integer("occurrences").notNull().default(1),

    /** Whether this error has been resolved/acknowledged */
    resolved: boolean("resolved").notNull().default(false),

    /**
     * Why the last resolve was right (root cause, fix commit, evidence). Kept
     * when the class recurs or is reopened, so the next reader sees what was
     * tried.
     */
    resolutionNote: text("resolution_note"),

    /** User id of whoever resolved it last (an admin, or an agent's account) */
    resolvedBy: text("resolved_by"),

    /** When it was last resolved */
    resolvedAt: timestamp("resolved_at"),

    /** When this error was first seen (set on INSERT, never updated) */
    firstSeen: timestamp("first_seen").defaultNow().notNull(),

    /** When this error was last seen (updated on each upsert). */
    createdAt: timestamp("created_at").defaultNow().notNull(),

    /** Also tracks recurrences written by older app instances during rollout. */
    lastSeen: timestamp("last_seen")
      .generatedAlwaysAs(sql`"created_at"`)
      .notNull(),
    /** Log level */
    level: text("level", {
      enum: ["error", "warn"],
    })
      .notNull()
      .default("error"),
  },
  (table) => ({
    createdAtIdx: index("error_logs_created_at_idx").on(table.createdAt),
    errorTypeIdx: index("error_logs_error_type_idx").on(table.errorType),
    fingerprintIdx: uniqueIndex("error_logs_fingerprint_idx").on(
      table.fingerprint,
    ),
    resolvedIdx: index("error_logs_resolved_idx").on(table.resolved),
  }),
);

/**
 * Error Log Daily Table
 * Occurrences per fingerprint per UTC day, so the error monitor can chart
 * occurrences over time (error_logs keeps only the running total and the
 * latest sample). Also keeps the distinct users/leads that hit the error that
 * day (capped, ids only, never PII). Rows go with their fingerprint.
 */
export const errorLogDaily = pgTable(
  "error_log_daily",
  {
    fingerprint: text("fingerprint")
      .notNull()
      .references(() => errorLogs.fingerprint, { onDelete: "cascade" }),
    /** UTC midnight of the day */
    day: timestamp("day").notNull(),
    occurrences: integer("occurrences").notNull().default(0),
    /** Distinct user ids seen that day (capped) */
    userIds: jsonb("user_ids").$type<string[]>().notNull().default([]),
    /** Distinct lead ids seen that day (capped) */
    leadIds: jsonb("lead_ids").$type<string[]>().notNull().default([]),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.fingerprint, table.day] }),
    dayIdx: index("error_log_daily_day_idx").on(table.day),
  }),
);

/** UTC-hour counts for verified operational outcomes. No request or caller data. */
export const operationalOutcomeHourly = pgTable(
  "operational_outcome_hourly",
  {
    hour: timestamp("hour", { withTimezone: true }).notNull(),
    outcome: text("outcome").notNull(),
    occurrences: integer("occurrences").notNull(),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.hour, table.outcome] }),
  }),
);

/**
 * Zod schemas for validation
 */
const insertErrorLogSchema = createInsertSchema(errorLogs);
const selectErrorLogSchema = createSelectSchema(errorLogs);

/**
 * Type exports
 */
export type ErrorLog = z.infer<typeof selectErrorLogSchema>;
export type NewErrorLog = z.infer<typeof insertErrorLogSchema>;
