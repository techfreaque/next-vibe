/**
 * One row per signed media link an admin created: who, for whose file, when it
 * expires. The link itself is a credential and is never stored or logged.
 * Deleting an account or lead keeps the row and drops the reference to them.
 */

import { index, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { leads } from "next-vibe/identity/lead/db";
import { users } from "next-vibe/identity/user/db";

import { CreditGrantSurfaceDB } from "@/credits/enum";

export const storedFileLinkAudit = pgTable(
  "stored_file_link_audit",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    actorUserId: uuid("actor_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    surface: text("surface", { enum: CreditGrantSurfaceDB }).notNull(),
    platform: text("platform").notNull(),
    /** Remote calls (vibe --remote): the calling instance and its account. */
    remoteInstanceId: text("remote_instance_id"),
    remoteUserId: text("remote_user_id"),
    requestId: text("request_id"),
    ownerUserId: uuid("owner_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    ownerLeadId: uuid("owner_lead_id").references(() => leads.id, {
      onDelete: "set null",
    }),
    /** Storage namespace and stored name of the file. */
    threadId: text("thread_id").notNull(),
    filename: text("filename").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("stored_file_link_audit_file_idx").on(table.threadId, table.filename),
    index("stored_file_link_audit_actor_idx").on(
      table.actorUserId,
      table.createdAt,
    ),
  ],
);
