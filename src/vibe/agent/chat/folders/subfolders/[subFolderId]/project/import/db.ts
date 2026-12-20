import { sql } from "drizzle-orm";
import {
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

import { cortexNodes } from "../../../../../../cortex/db";
import { chatFolders } from "../../../../../db";
import type { StoryAnnotation } from "./parser";

export const projectStoryImports = pgTable(
  "chat_project_story_imports",
  {
    fileId: uuid("file_id")
      .primaryKey()
      .references(() => cortexNodes.id, { onDelete: "cascade" }),
    folderId: uuid("folder_id")
      .notNull()
      .references(() => chatFolders.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    digest: text("digest").notNull(),
    total: integer("total").notNull(),
    indexed: integer("indexed").default(0).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    unique().on(table.folderId, table.digest),
    index().on(table.folderId, table.createdAt, table.fileId),
  ],
);

export const projectStoryPassages = pgTable(
  "chat_project_story_passages",
  {
    fileId: uuid("file_id")
      .notNull()
      .references(() => projectStoryImports.fileId, { onDelete: "cascade" }),
    ordinal: integer("ordinal").notNull(),
    section: text("section"),
    startLine: integer("start_line").notNull(),
    endLine: integer("end_line").notNull(),
    text: text("text").notNull(),
    annotations: jsonb("annotations").$type<StoryAnnotation[]>().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.fileId, table.ordinal] }),
    index("chat_project_story_passages_search_idx").using(
      "gin",
      sql`to_tsvector('simple', coalesce(${table.section}, '') || ' ' || ${table.text})`,
    ),
  ],
);
