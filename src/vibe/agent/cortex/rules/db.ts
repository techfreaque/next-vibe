import { sql } from "drizzle-orm";
import { index, jsonb, pgTable, timestamp, uuid } from "drizzle-orm/pg-core";
import { users } from "next-vibe/identity/user/db";

import { chatThreads } from "../../chat/db";

/** One pinned file as a request carried it: which one and which state. */
export interface CarriedRule {
  /** The file's id. Its name and text are never written here. */
  id: string;
  /** sha256 of the text. */
  hash: string;
  /** updatedAt of the file, so a later change is noticed. */
  version: string;
  /** Characters of the whole file without its header. */
  chars: number;
  totalLines: number;
  /** First line that did not go in, null when the whole file did. */
  notLoadedFromLine: number | null;
  /** Not one line went in. */
  leftOut: boolean;
  /** The other pinned files, not its own length, cut it. */
  cutByTotal: boolean;
}

/**
 * Which pinned rules the requests of a chat carried. A row holds from its time
 * until the next one: a request with the same rules adds none.
 */
export const cortexRuleRecords = pgTable(
  "cortex_rule_records",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    threadId: uuid("thread_id")
      .notNull()
      .references(() => chatThreads.id, { onDelete: "cascade" }),
    rules: jsonb("rules").$type<CarriedRule[]>().notNull(),
    createdAt: timestamp("created_at")
      .notNull()
      .default(sql`clock_timestamp()`),
  },
  (table) => [
    index("cortex_rule_records_thread_idx").on(
      table.threadId,
      table.userId,
      table.createdAt,
    ),
    index("cortex_rule_records_user_idx").on(table.userId),
  ],
);
