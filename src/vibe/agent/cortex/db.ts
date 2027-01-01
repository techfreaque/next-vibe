/**
 * Cortex Database Schema
 * Stores user files, memories, and documents in a path-based personal filesystem
 */

import { relations, type SQL, sql } from "drizzle-orm";
import {
  type AnyPgColumn,
  boolean,
  customType,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { searchedText } from "next-vibe/database/search-text";
import { users } from "next-vibe/identity/user/db";
import type { z } from "zod";

import {
  CortexNodeTypeDB,
  CortexProtectionMode,
  CortexProtectionModeDB,
  CortexSyncPolicyDB,
  CortexViewTypeDB,
} from "./enum";
import {
  CortexRevisionOperationDB,
  CortexRevisionSourceDB,
} from "./revisions/enum";

/**
 * Custom pgvector type for embedding storage.
 * Stores float[] as vector(1024) in PostgreSQL (requires pgvector extension).
 * NULL when not yet embedded.
 */
const vector1024 = customType<{
  data: number[];
  driverData: string;
}>({
  dataType() {
    return "vector(1024)";
  },
  toDriver(value: number[]): string {
    return `[${value.join(",")}]`;
  },
  fromDriver(value: string): number[] {
    // pgvector returns "[0.1,0.2,...]"
    return value.replace(/^\[/, "").replace(/]$/, "").split(",").map(Number);
  },
});

// Use this expression in both the GIN index and its search query.
export function cortexSearchVector(table: {
  content: AnyPgColumn;
  path: AnyPgColumn;
}): SQL {
  return sql`to_tsvector('english', ${searchedText(table.content)} || ' ' || ${table.path})`;
}

/**
 * Cortex Nodes Table
 * Stores both files and directories in a flat path-based structure.
 * /memories/* and /documents/* live here natively.
 * Virtual mounts (/threads/, /skills/, /tasks/) resolve from existing tables.
 */
export const cortexNodes = pgTable(
  "cortex_nodes",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    // Owner
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),

    // Filesystem identity
    path: text("path").notNull(), // e.g. "/memories/projects/ai.md" or "/documents/notes/meeting.md"
    nodeType: text("node_type", { enum: CortexNodeTypeDB }).notNull(),

    // File content (null for directories)
    content: text("content"),
    size: integer("size").notNull().default(0), // byte length, computed on write

    // Directory metadata
    viewType: text("view_type", { enum: CortexViewTypeDB }),
    icon: text("icon"), // IconKey, nullable

    // Structured data extracted from markdown frontmatter on write
    frontmatter: jsonb("frontmatter")
      .$type<Record<string, string | number | boolean | null>>()
      .default({})
      .notNull(),
    tags: jsonb("tags").$type<string[]>().default([]).notNull(),

    sortOrder: integer("sort_order").default(0).notNull(),

    // Embedding for semantic search (pgvector)
    embedding: vector1024("embedding"),

    // SHA-256 hash of text-to-embed (path + content) - skip redundant API calls
    contentHash: text("content_hash"),

    // Sync
    syncPolicy: text("sync_policy", { enum: CortexSyncPolicyDB }), // null = inherit from parent
    syncId: uuid("sync_id").defaultRandom(), // stable UUID for cross-instance dedup

    // AI write protection mode ("none" | "confirm" | "block") - folders apply to descendants
    protectionMode: text("protection_mode", { enum: CortexProtectionModeDB })
      .notNull()
      .default(CortexProtectionMode.NONE),

    // Soft-delete for tombstone propagation across connected instances.
    // When true: node is logically deleted but kept in DB until tombstone syncs to all
    // connected instances. Hard-delete happens on next pull-on-connect after propagation.
    isDeleted: boolean("is_deleted").default(false).notNull(),

    // Timestamps
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    // Critical: one path per user
    userPathUnique: uniqueIndex("cortex_nodes_user_path_idx").on(
      table.userId,
      table.path,
    ),
    // Fast user-scoped queries
    userIdIdx: index("cortex_nodes_user_id_idx").on(table.userId),
    // GIN for frontmatter JSONB queries (e.g. filter tasks by status)
    frontmatterIdx: index("cortex_nodes_frontmatter_idx").using(
      "gin",
      table.frontmatter,
    ),
    // Full-text search on content + path
    contentSearchIdx: index("cortex_nodes_search_idx").using(
      "gin",
      cortexSearchVector(table),
    ),
  }),
);

/**
 * Cortex Node Revisions
 * One row for every change to a file: created, edited, deleted, moved,
 * protected, with the text before and after and who did it. Written by the
 * store (store/store.ts) in the same transaction as the change. Powers the diff in
 * the tool-call widget, cortex-revert and the file history (./revisions/).
 * Local only (never synced): a peer records its own when it applies a change.
 * The newest CORTEX_REVISION_LIMITS_PER_FILE per file are kept. Rows cascade
 * with the user.
 */
export const cortexNodeRevisions = pgTable(
  "cortex_node_revisions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    // Canonical cortex path (native or writable virtual mount), after the change
    path: text("path").notNull(),
    // The file's cortex_nodes row: history follows it when it moves. No foreign
    // key: versions outlive the row. Null for skill files, which have no row.
    nodeId: uuid("node_id"),
    // Changes made together (every file of a deleted folder) share one id.
    changeSetId: uuid("change_set_id"),
    // Changes made for one message of the user share its id, so they can be
    // undone together. Null when no chat asked for the change.
    requestId: uuid("request_id"),
    // The background task that made the change. No foreign key: a version
    // outlives its task. Null in a chat, by hand and before 2026-12-28.
    taskId: text("task_id"),
    // Where the file was before a move
    previousPath: text("previous_path"),
    beforeContent: text("before_content").notNull(),
    afterContent: text("after_content").notNull(),
    // Who made the change (AI or user). Null on rows stored before 2026-12-11.
    source: text("source", { enum: CortexRevisionSourceDB }),
    // What happened. Null on older rows.
    operation: text("operation", { enum: CortexRevisionOperationDB }),
    // The protection a PROTECT change set, or a deleted file had
    protectionMode: text("protection_mode", { enum: CortexProtectionModeDB }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    userPathCreatedIdx: index("cortex_node_revisions_user_path_idx").on(
      table.userId,
      table.path,
      table.createdAt,
    ),
    nodeCreatedIdx: index("cortex_node_revisions_node_idx").on(
      table.nodeId,
      table.createdAt,
    ),
    userCreatedIdx: index("cortex_node_revisions_user_created_idx").on(
      table.userId,
      table.createdAt,
    ),
  }),
);

/**
 * Relations
 */
export const cortexNodesRelations = relations(cortexNodes, ({ one }) => ({
  user: one(users, {
    fields: [cortexNodes.userId],
    references: [users.id],
  }),
}));

/**
 * Platform key-value store for instance-level config.
 * Single-row entries keyed by a short string (e.g. "embedding_model").
 * Used to detect when a config value changes across restarts (e.g. model swap)
 * so the system can trigger re-indexing without user credit deduction.
 */
export const platformKv = pgTable("platform_kv", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

/**
 * Schema for selecting Cortex nodes
 */
export const selectCortexNodeSchema = createSelectSchema(cortexNodes);

/**
 * Schema for inserting Cortex nodes
 */
export const insertCortexNodeSchema = createInsertSchema(cortexNodes);

/**
 * Type for Cortex node model
 */
export type CortexNode = z.infer<typeof selectCortexNodeSchema>;

/**
 * Type for new Cortex node model
 */
export type NewCortexNode = z.infer<typeof insertCortexNodeSchema>;

/**
 * Schema + type for selecting Cortex node revisions
 */
export const selectCortexNodeRevisionSchema =
  createSelectSchema(cortexNodeRevisions);
export type CortexNodeRevision = z.infer<typeof selectCortexNodeRevisionSchema>;
