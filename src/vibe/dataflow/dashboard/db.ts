import {
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

import { users } from "../../identity/user/db";
import type { SenseBlock } from "./schema";

/**
 * Changed dashboards. The shipped default lives in code and has no row.
 * With a user it is that person's layout, without one the company's.
 */
export const senseDashboards = pgTable(
  "sense_dashboards",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** Tool name of the dashboard endpoint. */
    dashboard: text("dashboard").notNull(),
    /** Companies belong to the app, so the framework sets no foreign key. */
    companyId: uuid("company_id"),
    userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }),
    blocks: jsonb("blocks").$type<SenseBlock[]>().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    unique("sense_dashboards_owner")
      .on(table.dashboard, table.companyId, table.userId)
      .nullsNotDistinct(),
    index("sense_dashboards_user").on(table.userId),
  ],
);
