import { pgTable, text, timestamp } from "drizzle-orm/pg-core";

/** Durable cooldown for the unresolved error log alert. */
export const errorLogAlertState = pgTable("error_log_alert_state", {
  id: text("id").primaryKey(),
  lastAttemptAt: timestamp("last_attempt_at", { mode: "date" }).notNull(),
});
