import { sql } from "drizzle-orm";
import {
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import type { JsonValue } from "next-vibe/core/utils/json";

import {
  AlertCaseEventDB,
  AlertCaseState,
  AlertCaseStateDB,
  AlertKindDB,
} from "./enum";

export type AlertFacts = Record<string, JsonValue>;

/**
 * One row per case: from the first sign until it is solved. Facts are stored,
 * never text, so that mail, screen and tool answer say the same in any locale.
 */
export const alertCases = pgTable(
  "alert_cases",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    kind: text("kind", { enum: AlertKindDB }).notNull(),
    /** What the case is about within its kind: a day, a provider, an account. */
    caseKey: text("case_key").notNull(),
    state: text("state", { enum: AlertCaseStateDB })
      .notNull()
      .default(AlertCaseState.OPEN),
    /** The highest severity so far. A higher one is a reason for a mail. */
    severity: integer("severity").notNull(),
    /** Every cause seen so far. One that is not in here is a reason for a mail. */
    causes: jsonb("causes").$type<string[]>().notNull(),
    facts: jsonb("facts").$type<AlertFacts>().notNull(),
    /** Message-ID of the first mail. The later ones answer it. */
    rootMessageId: text("root_message_id"),
    openedAt: timestamp("opened_at", { withTimezone: true }).notNull(),
    seenAt: timestamp("seen_at", { withTimezone: true }).notNull(),
    /** Healthy since, while the case waits to be solved. */
    calmSince: timestamp("calm_since", { withTimezone: true }),
    solvedAt: timestamp("solved_at", { withTimezone: true }),
  },
  (table) => [
    uniqueIndex("uq_alert_cases_open")
      .on(table.kind, table.caseKey)
      .where(sql`${table.solvedAt} IS NULL`),
    index("idx_alert_cases_seen").on(table.seenAt),
  ],
);

/** What changed in a case and when. Each entry is one mail. */
export const alertCaseEvents = pgTable(
  "alert_case_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    caseId: uuid("case_id")
      .notNull()
      .references(() => alertCases.id, { onDelete: "cascade" }),
    event: text("event", { enum: AlertCaseEventDB }).notNull(),
    facts: jsonb("facts").$type<AlertFacts>().notNull(),
    /** What the person who closed it wrote. */
    note: text("note"),
    at: timestamp("at", { withTimezone: true }).notNull(),
    /** Null until the mail server took the mail. */
    mailedAt: timestamp("mailed_at", { withTimezone: true }),
  },
  (table) => [index("idx_alert_case_events_case").on(table.caseId, table.at)],
);
