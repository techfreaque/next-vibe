import {
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

/**
 * One row per UTC hour and node: how many connections and requests of pages
 * arrived, held and were lost. Keys and a query: `spec.md`, "Line counts".
 * No request, address or person.
 */
export const realtimeConnectionHourly = pgTable(
  "realtime_connection_hourly",
  {
    hour: timestamp("hour", { withTimezone: true }).notNull(),
    node: text("node").notNull(),
    counts: jsonb("counts").$type<Record<string, number>>().notNull(),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.hour, table.node] }),
  }),
);
