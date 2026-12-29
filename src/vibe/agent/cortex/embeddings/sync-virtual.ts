import "server-only";

/**
 * Sync Virtual Mount to Embedding
 * Upserts a cortex_nodes FILE row for virtual mount content (skills, threads, tasks)
 * so it gets an embedding and becomes searchable via vector search.
 * Uses content hashing to skip redundant embedding API calls.
 *
 * It touches index rows of EMBEDDABLE_MOUNTS only: files under /memories and
 * /documents belong to the store (store/store.ts), and /ssh and /favorites are
 * never indexed (live, volatile, sensitive).
 */
import { and, eq, ne, or, type SQL, sql } from "drizzle-orm";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { cortexNodes } from "../db";
import { CortexNodeType } from "../enum";
import { isEmbeddableMount, parseFrontmatter } from "../repository";
import { queueEmbedding } from "./auto-embed";
import { computeEmbeddingHash } from "./service";

/**
 * Upsert a cortex_nodes FILE row for virtual mount content and queue embedding.
 * Skips embedding if content hash matches and embedding already exists.
 * Uses ON CONFLICT to handle concurrent upserts safely.
 *
 * Content is NOT persisted for virtual paths — only the embedding + metadata.
 * No-op for non-embeddable mounts (/ssh, /favorites).
 */
export async function syncVirtualNodeToEmbedding(
  userId: string,
  path: string,
  content: string,
  /** Fixture chain of the triggering execution — binds the embedding call so
   *  it records/replays like every other AI/media call. Required explicit. */
  toolExecutionContext: ToolExecutionContext,
  logger: EndpointLogger,
): Promise<void> {
  if (!isEmbeddableMount(path)) {
    return;
  }

  const size = Buffer.byteLength(content, "utf8");
  const newHash = computeEmbeddingHash(path, content);
  const now = new Date();

  const [row] = await db
    .insert(cortexNodes)
    .values({
      userId,
      path,
      nodeType: CortexNodeType.FILE,
      content: null,
      size,
    })
    .onConflictDoUpdate({
      target: [cortexNodes.userId, cortexNodes.path],
      set: { content: null, size, updatedAt: now },
    })
    .returning({
      id: cortexNodes.id,
      contentHash: cortexNodes.contentHash,
      embedding: cortexNodes.embedding,
    });

  if (!row) {
    return;
  }
  await forgetEarlierNames(userId, path);

  // Skip embedding if content hash matches and embedding already exists
  if (row.contentHash === newHash && row.embedding !== null) {
    return;
  }

  // queueEmbedding takes content directly — no need for the column.
  queueEmbedding(row.id, path, content, { toolExecutionContext, logger });
}

/**
 * Write the row of one listed file, with the vector the backfill computed for
 * it. Nothing is queued: the backfill has its own pace and cost limit.
 *
 * Content is NOT persisted for virtual paths (resolved live from source);
 * only frontmatter/size metadata is kept on the index row.
 */
export async function upsertVirtualNode(
  userId: string,
  path: string,
  content: string,
  embedding?: number[],
): Promise<void> {
  if (!isEmbeddableMount(path)) {
    return;
  }

  const row = {
    content: null,
    size: Buffer.byteLength(content, "utf8"),
    frontmatter: parseFrontmatter(content).frontmatter,
    ...(embedding && {
      embedding,
      contentHash: computeEmbeddingHash(path, content),
    }),
  };
  await db
    .insert(cortexNodes)
    .values({ userId, path, nodeType: CortexNodeType.FILE, ...row })
    .onConflictDoUpdate({
      target: [cortexNodes.userId, cortexNodes.path],
      set: { ...row, updatedAt: new Date() },
    });
  await forgetEarlierNames(userId, path);
}

/**
 * Sync a virtual node with a pre-computed embedding (from skill.ts files).
 * Skips the API call entirely - writes the cached embedding directly.
 * Skips the DB write entirely if hash already matches and embedding exists.
 * Uses ON CONFLICT to handle concurrent upserts safely.
 */
export async function syncVirtualNodeWithCachedEmbedding(
  userId: string,
  path: string,
  content: string,
  cachedHash: string,
  cachedEmbedding: number[],
): Promise<void> {
  if (!isEmbeddableMount(path)) {
    return;
  }

  // Check if this node already has the correct embedding - skip if so
  const [existing] = await db
    .select({
      contentHash: cortexNodes.contentHash,
      embedding: cortexNodes.embedding,
    })
    .from(cortexNodes)
    .where(and(eq(cortexNodes.userId, userId), eq(cortexNodes.path, path)))
    .limit(1);

  if (existing?.contentHash === cachedHash && existing.embedding !== null) {
    return;
  }

  const size = Buffer.byteLength(content, "utf8");
  const now = new Date();

  // Upsert with embedding+hash - on conflict, update to latest cached values
  await db
    .insert(cortexNodes)
    .values({
      userId,
      path,
      nodeType: CortexNodeType.FILE,
      content: null,
      size,
      embedding: cachedEmbedding,
      contentHash: cachedHash,
    })
    .onConflictDoUpdate({
      target: [cortexNodes.userId, cortexNodes.path],
      set: {
        content: null,
        size,
        embedding: cachedEmbedding,
        contentHash: cachedHash,
        updatedAt: now,
      },
    });
}

/**
 * Remove the rows of a source that is still there but no longer holds what
 * they name: a renamed skill, a removed attachment, deleted media. When the
 * source itself is deleted, the database does it (cortex_forget_sources).
 */
export async function removeVirtualRows(
  userId: string,
  root: "/skills" | "/uploads" | "/gens",
  /** The skill's name, the chat's id or the message's id. */
  key: string,
  /** Only the rows of these files. */
  filenames?: readonly string[],
): Promise<void> {
  if (filenames?.length === 0) {
    return;
  }
  await db
    .delete(cortexNodes)
    .where(
      and(
        eq(cortexNodes.userId, userId),
        sql`cortex_source_key(${cortexNodes.path}) = ${key}`,
        sql`starts_with(${cortexNodes.path}, ${`${root}/`})`,
        filenames &&
          or(
            ...filenames.map(
              (name) =>
                sql`cortex_slug(${fileName(sql`${cortexNodes.path}`)}, 50) = cortex_slug(cortex_slug(${name}, 50), 50)`,
            ),
          ),
      ),
    );
}

/**
 * The path of a chat or upload row holds the chat's title, so a renamed chat
 * gets a new row. Its rows under earlier names go with that write.
 */
async function forgetEarlierNames(userId: string, path: string): Promise<void> {
  if (!path.startsWith("/threads/") && !path.startsWith("/uploads/")) {
    return;
  }
  const root = path.slice(0, path.indexOf("/", 1));
  await db
    .delete(cortexNodes)
    .where(
      and(
        eq(cortexNodes.userId, userId),
        ne(cortexNodes.path, path),
        sql`cortex_source_key(${cortexNodes.path}) = cortex_source_key(${path})`,
        sql`starts_with(${cortexNodes.path}, ${`${root}/`})`,
        root === "/uploads"
          ? sql`cortex_slug(${fileName(sql`${cortexNodes.path}`)}, 50) = cortex_slug(${fileName(sql`${path}::text`)}, 50)`
          : undefined,
      ),
    );
}

/** The last part of a path, without `.md`. */
export function fileName(path: SQL): SQL {
  return sql`regexp_replace(${path}, '^.*/|\\.md$', '', 'g')`;
}
