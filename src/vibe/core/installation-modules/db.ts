import { sql } from "drizzle-orm";
import { boolean, check, pgTable, text, uuid } from "drizzle-orm/pg-core";

/**
 * A missing row means this installation has never saved a module selection.
 * Existing installations therefore start with all modules enabled.
 */
export const installationModuleSettings = pgTable(
  "installation_module_settings",
  {
    singleton: boolean("singleton").primaryKey().default(true),
    disabled: text("disabled").array().notNull(),
    revision: uuid("revision").notNull().defaultRandom(),
  },
  (table) => [
    check("installation_module_settings_singleton", sql`${table.singleton}`),
  ],
);
