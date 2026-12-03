import { date, integer, pgTable } from "drizzle-orm/pg-core";

/** Last claimed UTC day for each quota alert threshold. */
export const publicCapAlertState = pgTable("public_cap_alert_state", {
  threshold: integer("threshold").primaryKey(),
  utcDay: date("utc_day").notNull(),
});
