import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

import { chatFolders } from "../../../../../db";
import { CanonKindDB } from "./enum";
import type { CanonChange } from "./model";

export const projectStoryCloseouts = pgTable(
  "chat_project_story_closeouts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    folderId: uuid("folder_id")
      .notNull()
      .references(() => chatFolders.id, { onDelete: "cascade" }),
    // The source identifiers survive source deletion or movement.
    threadId: uuid("thread_id").notNull(),
    messageId: uuid("message_id").notNull(),
    title: text("title").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    detailed: boolean("detailed").notNull(),
    keepSummary: boolean("keep_summary").notNull(),
    summary: text("summary"),
    proposal: jsonb("proposal").$type<CanonChange[]>().notNull(),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    accepted: jsonb("accepted").$type<number[]>(),
  },
  (table) => [
    unique().on(table.folderId, table.threadId),
    index().on(table.folderId, table.createdAt, table.id),
  ],
);

export const projectCanonEvents = pgTable(
  "chat_project_canon_events",
  {
    sequence: integer("sequence").generatedAlwaysAsIdentity().primaryKey(),
    folderId: uuid("folder_id")
      .notNull()
      .references(() => chatFolders.id, { onDelete: "cascade" }),
    storyId: uuid("story_id").notNull(),
    undoOf: integer("undo_of"),
    at: timestamp("at", { withTimezone: true }).defaultNow().notNull(),
    changes: jsonb("changes").$type<CanonChange[]>().notNull(),
  },
  (table) => [
    index().on(table.folderId, table.sequence),
    unique().on(table.folderId, table.undoOf),
  ],
);

export const projectCanonEntries = pgTable(
  "chat_project_canon_entries",
  {
    folderId: uuid("folder_id")
      .notNull()
      .references(() => chatFolders.id, { onDelete: "cascade" }),
    kind: text("kind", { enum: CanonKindDB }).notNull(),
    key: text("key").notNull(),
    value: text("value"),
    revision: integer("revision").notNull(),
  },
  (table) => [primaryKey({ columns: [table.folderId, table.kind, table.key] })],
);
