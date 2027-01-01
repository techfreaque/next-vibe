import { jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { users } from "next-vibe/identity/user/db";

import { companies } from "@/companies/db";

import { MoveInKindDB } from "./enum";

/** One import from another program, kept so that it can be taken back. */
export const moveInBatches = pgTable("move_in_batches", {
  id: uuid("id").primaryKey().defaultRandom(),
  companyId: uuid("company_id")
    .notNull()
    .references(() => companies.id, { onDelete: "cascade" }),
  kind: text("kind", { enum: MoveInKindDB }).notNull(),
  fileName: text("file_name").notNull(),
  /** The contacts or products this import created, and nothing it found. */
  createdIds: jsonb("created_ids").$type<string[]>().notNull().default([]),
  createdByUserId: uuid("created_by_user_id").references(() => users.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  undoneAt: timestamp("undone_at", { withTimezone: true }),
});
