/**
 * Saved Studio defaults: one row per account, one column per Studio tool.
 * Values stay raw JSON and are parsed field by field on read (apply.ts), so a
 * model retired from the catalog drops out instead of breaking the row.
 */

import { jsonb, pgTable, timestamp, uuid } from "drizzle-orm/pg-core";
import { users } from "next-vibe/identity/user/db";

import type { StudioSettings } from "../settings";

export const studioDefaults = pgTable("studio_defaults", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  /** Image tool: model, aspectRatio, size, quality. null = none saved. */
  image: jsonb("image").$type<StudioSettings>(),
  /** Video tool: model, aspectRatio, duration, resolution. null = none saved. */
  video: jsonb("video").$type<StudioSettings>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
