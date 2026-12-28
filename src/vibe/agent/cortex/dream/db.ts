import {
  boolean,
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

import { DREAM_LINE_STATES, type MemoryRunDocument } from "./constants";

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
    /**
     * What the person said that is to go into a document of theirs, until the
     * end of the night puts it there. Null: from before documents had requests
     * of their own.
     */
    orders: jsonb("orders").$type<string[]>(),
    /** Documents looked at for that, with what each one cost. */
    documents: jsonb("documents").$type<MemoryRunDocument[]>(),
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

/**
 * What a run found in a mail, a page or an answer. It stands in a file of its
 * own as "According to ..." until the person says it is so.
 */
export const cortexDreamLines = pgTable(
  "cortex_dream_lines",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    runId: uuid("run_id").notNull(),
    text: text("text").notNull(),
    /** "According to ...", as the person reads it. */
    source: text("source").notNull(),
    /** The file the source names, as the receipt links it. */
    path: text("path"),
    /**
     * A line of the person's own that a run wanted to take out of the note
     * `target`, though they had said nothing about it. It is still there.
     */
    doubt: boolean("doubt").notNull().default(false),
    /** The note it goes to when the person confirms it. */
    target: text("target").notNull(),
    /** The person said yes to it in a chat: the assistant may use it at once. */
    agreed: boolean("agreed").notNull().default(false),
    state: text("state", { enum: DREAM_LINE_STATES }).notNull().default("open"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    index("cortex_dream_lines_run_idx").on(table.userId, table.runId),
  ],
);

export type CortexDreamPiece = typeof cortexDreamPieces.$inferSelect;
