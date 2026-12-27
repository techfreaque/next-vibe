import { index, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { users } from "next-vibe/identity/user/db";

import { chatThreads } from "../../chat/db";

export interface AuditFinding {
  finding: string;
  /** updatedAt of the file that was checked. A newer file is open again. */
  version: string;
}

/**
 * One "check everything" of a chat. The files to check come from the workspace
 * itself on every call, so a new file is never missing here.
 */
export const cortexAudits = pgTable(
  "cortex_audits",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    threadId: uuid("thread_id")
      .notNull()
      .references(() => chatThreads.id, { onDelete: "cascade" }),
    folder: text("folder").notNull(),
    findings: jsonb("findings")
      .$type<Record<string, AuditFinding>>()
      .notNull()
      .default({}),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    index("cortex_audits_thread_idx").on(
      table.threadId,
      table.userId,
      table.folder,
      table.createdAt,
    ),
    index("cortex_audits_user_idx").on(table.userId),
  ],
);
