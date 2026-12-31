import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  pgTable,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "next-vibe/identity/user/db";

import { creditNumeric } from "../numeric";
import {
  LimitRequestStatus,
  LimitRequestStatusDB,
  LimitWindowDB,
} from "./enum";

/** One row per installation. Without it days start in UTC. */
export const creditLimitSettings = pgTable(
  "credit_limit_settings",
  {
    singleton: boolean("singleton").primaryKey().default(true),
    /** IANA zone whose midnight starts a day, a week and a month. */
    timeZone: text("time_zone").notNull(),
  },
  (table) => [
    check("credit_limit_settings_singleton", sql`${table.singleton}`),
  ],
);

/**
 * A row without a user is the default of the installation. A person without a
 * row for a period follows the default. An empty amount means "no limit".
 */
export const creditLimits = pgTable(
  "credit_limits",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").references(() => users.id, {
      onDelete: "cascade",
    }),
    window: text("window", { enum: LimitWindowDB }).notNull(),
    amount: creditNumeric("amount"),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    unique("uq_credit_limits_user_window")
      .on(table.userId, table.window)
      .nullsNotDistinct(),
    check("credit_limits_amount", sql`${table.amount} >= 0`),
  ],
);

export const creditLimitRequests = pgTable(
  "credit_limit_requests",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    window: text("window", { enum: LimitWindowDB }).notNull(),
    amount: creditNumeric("amount").notNull(),
    reason: text("reason").notNull(),
    status: text("status", { enum: LimitRequestStatusDB })
      .notNull()
      .default(LimitRequestStatus.OPEN),
    answer: text("answer"),
    decidedBy: uuid("decided_by").references(() => users.id, {
      onDelete: "set null",
    }),
    decidedAt: timestamp("decided_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    // One open request per person, also when two are sent at once.
    uniqueIndex("uq_credit_limit_requests_open")
      .on(table.userId)
      .where(sql`${table.decidedAt} IS NULL`),
    index("idx_credit_limit_requests_user").on(table.userId, table.createdAt),
  ],
);
