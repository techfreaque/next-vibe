import {
  index,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "next-vibe/identity/user/db";

import { chatThreads } from "../../chat/db";

export interface AuditFinding {
  /** What was found. Empty: the file was checked and nothing was found. */
  finding: string;
  /** updatedAt of the file when it was checked. A newer file is open again. */
  checkedAt: Date;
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
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
    /** When the last file got its finding. Null: files are still open. */
    closedAt: timestamp("closed_at"),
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

/**
 * What a check says about one file. Triggers of the database
 * (cortex_findings_follow) delete it with its file and move it with its file,
 * whichever route does that.
 */
export const cortexAuditFindings = pgTable(
  "cortex_audit_findings",
  {
    auditId: uuid("audit_id")
      .notNull()
      .references(() => cortexAudits.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    path: text("path").notNull(),
    finding: text("finding").notNull(),
    checkedAt: timestamp("checked_at").notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.auditId, table.path] }),
    index("cortex_audit_findings_file_idx").on(table.userId, table.path),
  ],
);
