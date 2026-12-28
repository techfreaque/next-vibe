import {
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "next-vibe/identity/user/db";

/**
 * One finished piece of a nightly memory run: its receipt and, because the
 * newest one says up to where everything was read, the run's progress. Written
 * in the transaction that changes the files (proposal.ts), so it is never
 * ahead of them or behind.
 */
export const cortexDreamPieces = pgTable(
  "cortex_dream_pieces",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    /** All pieces of one night. The file versions carry it as request id: undo. */
    runId: uuid("run_id").notNull(),
    taskId: text("task_id").notNull(),
    /** The last message or file change that was read: its time, then its id. */
    readUntil: timestamp("read_until", { precision: 3 }).notNull(),
    readUntilId: uuid("read_until_id").notNull(),
    messages: integer("messages").notNull(),
    files: integer("files").notNull(),
    /** Files this piece changed. */
    paths: jsonb("paths").$type<string[]>().notNull(),
    summary: text("summary").notNull(),
    credits: doublePrecision("credits").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    // The same stretch is never booked twice, whoever retries it.
    uniqueIndex("cortex_dream_pieces_progress_idx").on(
      table.userId,
      table.readUntil,
      table.readUntilId,
    ),
    index("cortex_dream_pieces_run_idx").on(table.userId, table.runId),
  ],
);

export type CortexDreamPiece = typeof cortexDreamPieces.$inferSelect;
