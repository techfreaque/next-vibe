import { jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";

import type { ApprovalRoles } from "./rules";

/** Tools the AI may only use after a person said yes. No row: the tool's own setting counts. */
export const toolApprovalRules = pgTable("tool_approval_rules", {
  /** Preferred name of the tool. */
  tool: text("tool").primaryKey(),
  /** Whose chats and agents ask. Empty: everybody's. */
  roles: jsonb("roles").$type<ApprovalRoles>().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});
