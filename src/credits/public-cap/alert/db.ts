import {
  date,
  integer,
  pgTable,
  primaryKey,
  timestamp,
} from "drizzle-orm/pg-core";

import { publicCapNumeric } from "../db";

/** Claimed quota alerts per (threshold, UTC day, cap amount). */
export const publicCapAlertState = pgTable(
  "public_cap_alert_state",
  {
    threshold: integer("threshold").notNull(),
    utcDay: date("utc_day").notNull(),
    capAmount: publicCapNumeric("cap_amount").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.threshold, t.utcDay, t.capAmount] })],
);

/** Latest hourly digest claim for each UTC day, shared by every node. */
export const publicCapHourlyAlertState = pgTable(
  "public_cap_hourly_alert_state",
  {
    utcDay: date("utc_day").primaryKey(),
    lastAlertAt: timestamp("last_alert_at").notNull(),
    lastHour: integer("last_hour").notNull(),
  },
);
