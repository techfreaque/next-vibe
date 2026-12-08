import "server-only";

/**
 * Cortex Embedding Backfill
 * Step 1: Materialize virtual mounts (threads, skills, searches, gens, uploads, tasks) into cortexNodes.
 * Step 2: Find all cortex_nodes with NULL embeddings and generate them in batches.
 * Rate-limited to avoid API throttling.
 */
import { and, asc, eq, gt, isNotNull, isNull, or, sql } from "drizzle-orm";
import { makeHeadlessContext } from "next-vibe/core/execution-context";
import {
  db,
  getLongRunningDb,
  isDatabaseClosing,
  retryPgliteOperation,
} from "next-vibe/database";
import { databaseFailureDiagnostics } from "next-vibe/database/error-diagnostics";
import type { EndpointLogger } from "next-vibe/logger/types";

import { cortexNodes } from "../db";
import { CortexNodeType } from "../enum";
import { computeEmbeddingHash, generateEmbedding } from "./service";

/** Process N nodes per batch, with a delay between batches */
const BATCH_SIZE = 10;
const BATCH_DELAY_MS = 6000; // ~100 nodes per minute
const MAX_BATCHES = 1000; // Safety limit: 10,000 nodes max per run

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

/**
 * Resolve the text to embed for a node. Native paths (/documents, /memories)
 * carry their content in the column. Virtual mounts store NULL content — their
 * content is re-derived live from the source table via the resolver so the
 * cortex_nodes row stays a pure index (no duplicated content).
 *
 * Returns "" when content cannot be resolved (skips embedding for this node).
 */
async function resolveNodeContentForEmbedding(
  userId: string,
  path: string,
  storedContent: string | null,
): Promise<string> {
  const { isNativePath, getMountPrefix } = await import("../repository");
  const { defaultLocale } = await import("next-vibe/core/i18n/core/config");
  if (isNativePath(path, defaultLocale)) {
    return storedContent ?? "";
  }
  // Virtual mounts use canonical English prefixes — locale only matters for
  // native locale-aware paths, already handled above.
  const mountPrefix = getMountPrefix(path, defaultLocale);
  if (mountPrefix === null) {
    return storedContent ?? "";
  }
  const { resolveVirtualRead } = await import("../mounts/resolver");
  // Backfill runs without a request admin context; /ssh is never materialized,
  // so isAdmin=false is safe here.
  const result = await resolveVirtualRead(
    userId,
    path,
    mountPrefix,
    false,
    defaultLocale,
  ).catch(() => null);
  return result?.content ?? "";
}

/**
 * Get all distinct user IDs that have any cortex or chat content.
 * Used by materialization to know which users to process.
 */
async function getAllUserIds(): Promise<string[]> {
  // Users with cortex nodes
  const cortexUsers = await db
    .selectDistinct({ userId: cortexNodes.userId })
    .from(cortexNodes);

  // Users with chat threads (for thread/search/gen/upload mounts)
  const { chatThreads } = await import("../../chat/db");
  const threadUsers = await db
    .selectDistinct({ userId: chatThreads.userId })
    .from(chatThreads);

  // Users with custom skills
  const { customSkills } = await import("../../skills/db");
  const skillUsers = await db
    .selectDistinct({ userId: customSkills.userId })
    .from(customSkills)
    .where(sql`${customSkills.userId} IS NOT NULL`);

  const allIds = new Set<string>();
  for (const r of [...cortexUsers, ...threadUsers, ...skillUsers]) {
    if (r.userId) {
      allIds.add(r.userId);
    }
  }
  return [...allIds];
}

/**
 * Materialize all virtual mount content for a user into cortexNodes rows.
 * This is a prerequisite for embedding: nodes must exist before they can be embedded.
 * Uses upsertVirtualNode (no embedding API call) - embedding backfill picks them up next.
 * Returns count of nodes upserted.
 */
async function materializeVirtualMounts(userId: string): Promise<number> {
  const { upsertVirtualNode } = await import("./sync-virtual");
  const { readSearchPath, listSearchPath } = await import("../mounts/searches");
  const { readGenPath, listGenPath } = await import("../mounts/gens");
  const { readUploadPath, listUploadPath } = await import("../mounts/uploads");
  const { readTaskPath, listTaskPath } = await import("../mounts/tasks");
  const { listSkillPath, readSkillPath } = await import("../mounts/skills");

  let upserted = 0;

  // Helper to upsert a file path via its read function
  const upsertPath = async (
    path: string,
    readFn: (uid: string, p: string) => Promise<{ content: string } | null>,
  ): Promise<void> => {
    const result = await readFn(userId, path).catch(() => null);
    if (result?.content) {
      await upsertVirtualNode(userId, path, result.content).catch(
        () => undefined,
      );
      upserted++;
    }
  };

  // --- Threads (thin references - title + tags + preview only) ---
  {
    const { chatThreads } = await import("../../chat/db");
    const { desc } = await import("drizzle-orm");
    const { buildThinThreadContent } =
      await import("../../ai-stream/repository/core/message-db-writer");

    const recentThreads = await db
      .select({
        id: chatThreads.id,
        userId: chatThreads.userId,
        title: chatThreads.title,
        rootFolderId: chatThreads.rootFolderId,
        tags: chatThreads.tags,
        description: chatThreads.description,
      })
      .from(chatThreads)
      .where(eq(chatThreads.userId, userId))
      .orderBy(desc(chatThreads.updatedAt))
      .limit(200);

    for (const thread of recentThreads) {
      const content = buildThinThreadContent(thread);
      const slug = (thread.title ?? "thread")
        .toLowerCase()
        .replaceAll(/[^a-z0-9-]/g, "-")
        .slice(0, 50);
      await upsertVirtualNode(
        userId,
        `/threads/${thread.rootFolderId}/${slug}-${thread.id}.md`,
        content,
      ).catch(() => undefined);
      upserted++;
    }
  }

  // --- Skills ---
  const skillRoot = await listSkillPath(userId, "/skills").catch(() => []);
  for (const skill of skillRoot) {
    if (skill.nodeType === "file") {
      await upsertPath(skill.path, readSkillPath);
    }
  }

  // --- Searches ---
  const searchMonths = await listSearchPath(userId, "/searches").catch(
    () => [],
  );
  for (const month of searchMonths) {
    const files = await listSearchPath(userId, month.path).catch(() => []);
    for (const file of files) {
      await upsertPath(file.path, readSearchPath);
    }
  }

  // --- Gens ---
  const genTypes = await listGenPath(userId, "/gens").catch(() => []);
  for (const typeDir of genTypes) {
    const months = await listGenPath(userId, typeDir.path).catch(() => []);
    for (const month of months) {
      const files = await listGenPath(userId, month.path).catch(() => []);
      for (const file of files) {
        await upsertPath(file.path, readGenPath);
      }
    }
  }

  // --- Uploads ---
  const uploadTypes = await listUploadPath(userId, "/uploads").catch(() => []);
  for (const typeDir of uploadTypes) {
    const threads = await listUploadPath(userId, typeDir.path).catch(() => []);
    for (const thread of threads) {
      const files = await listUploadPath(userId, thread.path).catch(() => []);
      for (const file of files) {
        await upsertPath(file.path, readUploadPath);
      }
    }
  }

  // --- Tasks ---
  const tasks = await listTaskPath(userId, "/tasks").catch(() => []);
  for (const task of tasks) {
    await upsertPath(task.path, readTaskPath);
  }

  return upserted;
}

/**
 * Reclaim duplicated content from virtual-mount index rows.
 *
 * cortex_nodes is an embedding/search INDEX: virtual mounts resolve content
 * live from their source table, so their rows must not persist content. Older
 * rows materialized before this rule still carry a content copy — NULL it out
 * (and zero size) for every non-native path. Idempotent: rows already NULL are
 * skipped by the WHERE clause. Embeddings/hashes are untouched (the embedding
 * was already computed; nulling the stored column does not invalidate it).
 *
 * Returns the number of rows cleaned.
 */
async function reclaimVirtualMountContent(): Promise<number> {
  // Whole-table UPDATE: may exceed the normal statement timeout.
  const cleared = await getLongRunningDb()
    .update(cortexNodes)
    .set({ content: null, size: 0 })
    .where(
      and(
        isNotNull(cortexNodes.content),
        sql`${cortexNodes.path} NOT LIKE '/documents/%'`,
        sql`${cortexNodes.path} NOT LIKE '/documents'`,
        sql`${cortexNodes.path} NOT LIKE '/memories/%'`,
        sql`${cortexNodes.path} NOT LIKE '/memories'`,
      ),
    )
    .returning({ id: cortexNodes.id });
  return cleared.length;
}

/**
 * Materialize virtual mounts for all users.
 * Step 1 of backfill - populates cortexNodes rows without embeddings.
 * Fast: only DB reads + upserts, no embedding API calls.
 */
export async function materializeAllVirtualMounts(): Promise<number> {
  // One-time idempotent reclaim of any content duplicated onto virtual index
  // rows by older materialization runs (cortex = index, source owns content).
  const reclaimed = await reclaimVirtualMountContent().catch(() => 0);
  if (reclaimed > 0) {
    process.stdout.write(
      `[cortex-backfill] Reclaimed content from ${reclaimed} virtual index rows\n`,
    );
  }

  const userIds = await getAllUserIds();
  let total = 0;
  for (const userId of userIds) {
    const count = await materializeVirtualMounts(userId).catch(() => 0);
    total += count;
  }
  return total;
}

/**
 * Backfill embeddings for all cortex file nodes that have NULL embedding.
 * When force=true, clears all existing embeddings first (use after format change).
 * Scans by primary key so each eligible node is visited once per run.
 * Returns the number of nodes processed.
 */
export async function backfillEmbeddings(
  logger: EndpointLogger,
  force = false,
): Promise<{
  processed: number;
  failed: number;
  skipped: number;
}> {
  // Force mode: clear all existing embeddings so they get regenerated
  if (force) {
    // Whole-table UPDATE touching the vector index: may exceed the normal
    // statement timeout.
    await getLongRunningDb()
      .update(cortexNodes)
      .set({ embedding: null, contentHash: null })
      .where(
        and(
          eq(cortexNodes.nodeType, CortexNodeType.FILE),
          isNotNull(cortexNodes.embedding),
        ),
      );
  }

  let processed = 0;
  let failed = 0;
  let skipped = 0;
  let batchCount = 0;

  let lastId: string | undefined;

  while (batchCount < MAX_BATCHES && !isDatabaseClosing()) {
    batchCount++;

    const batch = await db
      .select({
        id: cortexNodes.id,
        userId: cortexNodes.userId,
        path: cortexNodes.path,
        content: cortexNodes.content,
      })
      .from(cortexNodes)
      .where(
        and(
          eq(cortexNodes.nodeType, CortexNodeType.FILE),
          eq(cortexNodes.isDeleted, false),
          isNull(cortexNodes.embedding),
          lastId ? gt(cortexNodes.id, lastId) : undefined,
        ),
      )
      .orderBy(asc(cortexNodes.id))
      .limit(BATCH_SIZE);

    if (batch.length === 0) {
      break;
    }

    for (const node of batch) {
      if (isDatabaseClosing()) {
        break;
      }
      lastId = node.id;
      // Embed content only - path is for filtering/display, not semantic match.
      // Native paths keep content in the column; virtual mounts store NULL
      // content, so re-derive it live from the source table at embed time.
      const textToEmbed = await resolveNodeContentForEmbedding(
        node.userId,
        node.path,
        node.content,
      );

      if (textToEmbed.trim().length === 0) {
        skipped++;
        continue;
      }

      // Backfill is a maintenance root (no stream) — explicit thread-less
      // context routes embeddings live, never through a fixture.
      const embedding = await generateEmbedding(
        textToEmbed,
        // no user context — UTC (dates not user-facing here)
        makeHeadlessContext(undefined, undefined, "UTC"),
      );

      if (!embedding) {
        failed++;
        continue;
      }

      const contentHash = computeEmbeddingHash(node.path, textToEmbed);

      const updated = await retryPgliteOperation(
        () =>
          db
            .update(cortexNodes)
            .set({ embedding, contentHash })
            .where(
              and(
                eq(cortexNodes.id, node.id),
                eq(cortexNodes.path, node.path),
                eq(cortexNodes.isDeleted, false),
                sql`${cortexNodes.content} IS NOT DISTINCT FROM ${node.content}`,
                isNull(cortexNodes.embedding),
              ),
            )
            .returning({ id: cortexNodes.id }),
        (error) => {
          logger.warn("[cortex] node embedding write failed. Retrying.", {
            nodeId: node.id,
            ...databaseFailureDiagnostics(error),
          });
        },
      );
      processed += updated.length;
      skipped += updated.length === 0 ? 1 : 0;
    }

    // Rate limit between batches
    if (batch.length === BATCH_SIZE) {
      await sleep(BATCH_DELAY_MS);
    }
  }

  return { processed, failed, skipped };
}

/**
 * Backfill per-message embeddings for all existing chat messages.
 * One-time migration — after this, syncMessageEmbeddings at stream end keeps them current.
 * Rate-limited: same BATCH_SIZE / BATCH_DELAY_MS as cortex node backfill.
 */
export async function backfillMessageEmbeddings(
  logger: EndpointLogger,
  force = false,
): Promise<{
  processed: number;
  failed: number;
  skipped: number;
}> {
  const { chatMessages } = await import("../../chat/db");
  const { ChatMessageRole } = await import("../../chat/enum");
  const { buildMessageEmbedText } = await import("./message-embed");
  const { createHash } = await import("node:crypto");

  if (force) {
    await db
      .update(chatMessages)
      .set({ embedding: null, embeddingHash: null })
      .where(isNotNull(chatMessages.embedding));
  }

  let processed = 0;
  let failed = 0;
  let skipped = 0;
  let batchCount = 0;
  let lastId: string | undefined;

  while (batchCount < MAX_BATCHES && !isDatabaseClosing()) {
    batchCount++;

    const batch = await db
      .select({
        id: chatMessages.id,
        role: chatMessages.role,
        content: chatMessages.content,
        metadata: chatMessages.metadata,
        embeddingHash: chatMessages.embeddingHash,
      })
      .from(chatMessages)
      .where(
        and(
          isNull(chatMessages.embedding),
          or(
            eq(chatMessages.role, ChatMessageRole.USER),
            eq(chatMessages.role, ChatMessageRole.ASSISTANT),
          ),
          lastId ? gt(chatMessages.id, lastId) : undefined,
        ),
      )
      .orderBy(asc(chatMessages.id))
      .limit(BATCH_SIZE);

    if (batch.length === 0) {
      break;
    }

    for (const msg of batch) {
      if (isDatabaseClosing()) {
        break;
      }
      lastId = msg.id;
      const text = buildMessageEmbedText(msg);
      if (!text) {
        skipped++;
        continue;
      }

      const { EMBEDDING_MODEL } = await import("./service");
      const hash = createHash("sha256")
        .update(`${EMBEDDING_MODEL}:msg:${text}`)
        .digest("hex");

      if (msg.embeddingHash === hash) {
        skipped++;
        continue;
      }

      const embedding = await generateEmbedding(
        text,
        makeHeadlessContext(undefined, undefined, "UTC"),
      );

      if (!embedding) {
        failed++;
        continue;
      }

      const updated = await retryPgliteOperation(
        () =>
          db
            .update(chatMessages)
            .set({ embedding, embeddingHash: hash })
            .where(
              and(
                eq(chatMessages.id, msg.id),
                eq(chatMessages.role, msg.role),
                sql`${chatMessages.content} IS NOT DISTINCT FROM ${msg.content}`,
                isNull(chatMessages.embedding),
              ),
            )
            .returning({ id: chatMessages.id }),
        (error) => {
          logger.warn("[cortex] message embedding write failed. Retrying.", {
            messageId: msg.id,
            ...databaseFailureDiagnostics(error),
          });
        },
      );
      processed += updated.length;
      skipped += updated.length === 0 ? 1 : 0;
    }

    if (batch.length === BATCH_SIZE) {
      await sleep(BATCH_DELAY_MS);
    }
  }

  return { processed, failed, skipped };
}
