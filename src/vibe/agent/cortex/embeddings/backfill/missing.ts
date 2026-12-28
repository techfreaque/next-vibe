import "server-only";

/**
 * What the backfill works on: listed files without a search row, rows without
 * a vector, rows that still hold copied text. ./repository.ts counts
 * or fills them; at start-up only missing vectors are added.
 */
import {
  and,
  asc,
  eq,
  gt,
  inArray,
  isNotNull,
  isNull,
  ne,
  not,
  or,
  type SQL,
  sql,
} from "drizzle-orm";
import {
  DefaultFolderId,
  makeHeadlessContext,
} from "next-vibe/core/execution-context";
import {
  db,
  getLongRunningDb,
  isDatabaseClosing,
  retryPgliteOperation,
} from "next-vibe/database";
import { databaseFailureDiagnostics } from "next-vibe/database/error-diagnostics";
import type { EndpointLogger } from "next-vibe/logger/types";

import { cortexNodes } from "../../db";
import { CortexNodeType } from "../../enum";
import { atOrUnderPath } from "../../workspace-index";
import { CHAT_ROOTS, embedsChats } from "../chat-embedding";
import { computeEmbeddingHash, generateEmbedding } from "../service";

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
  const { isNativePath, getMountPrefix } = await import("../../repository");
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
  const { resolveVirtualRead } = await import("../../mounts/resolver");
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
 * Used by the backfill to know which accounts to read.
 */
export async function getAllUserIds(): Promise<string[]> {
  // Users with cortex nodes
  const cortexUsers = await db
    .selectDistinct({ userId: cortexNodes.userId })
    .from(cortexNodes);

  // Users with chat threads (for thread/search/gen/upload mounts)
  const { chatThreads } = await import("../../../chat/db");
  const threadUsers = await db
    .selectDistinct({ userId: chatThreads.userId })
    .from(chatThreads);

  // Users with custom skills
  const { customSkills } = await import("../../../skills/db");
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
  // In a fixed order, so an interrupted run goes on where it was.
  return [...allIds].toSorted();
}

/** The mounts whose missing rows the backfill adds. */
export type BackfillRoot =
  | "/threads"
  | "/skills"
  | "/searches"
  | "/gens"
  | "/uploads"
  | "/tasks";

/**
 * What a user's live mounts list without a search row, with its text. A row
 * that is there stays as it is: whatever changes its source writes it.
 */
export async function* missingRows(
  userId: string,
): AsyncGenerator<{ root: BackfillRoot; path: string; content: string }> {
  const { resolveVirtualRead } = await import("../../mounts/resolver");
  const { indexLiveRoot } = await import("../../workspace-index");
  const { defaultLocale } = await import("next-vibe/core/i18n/core/config");
  const present = new Set(
    (
      await db
        .select({ path: cortexNodes.path })
        .from(cortexNodes)
        .where(eq(cortexNodes.userId, userId))
    ).map((row) => row.path),
  );

  // Chats: title, tags and preview only.
  const { chatThreads } = await import("../../../chat/db");
  const { buildThinThreadContent, threadFileName } =
    await import("../../mounts/threads");
  const threads = await db
    .select({
      id: chatThreads.id,
      userId: chatThreads.userId,
      title: chatThreads.title,
      rootFolderId: chatThreads.rootFolderId,
      tags: chatThreads.tags,
      description: chatThreads.description,
    })
    .from(chatThreads)
    .where(
      and(
        eq(chatThreads.userId, userId),
        // Incognito chats leave no searchable trace.
        ne(chatThreads.rootFolderId, DefaultFolderId.INCOGNITO),
      ),
    );
  for (const thread of threads) {
    const path = `/threads/${thread.rootFolderId}/${threadFileName(thread)}`;
    if (!present.has(path)) {
      yield { root: "/threads", path, content: buildThinThreadContent(thread) };
    }
  }

  // Everything else that is listed gets a search row.
  for (const root of [
    "/skills",
    "/searches",
    "/gens",
    "/uploads",
    "/tasks",
  ] as const) {
    const { entries } = await indexLiveRoot(userId, root);
    for (const entry of entries) {
      // A task or skill is listed without the .md its row can have.
      if (
        entry.nodeType !== "file" ||
        present.has(entry.path) ||
        present.has(`${entry.path}.md`)
      ) {
        continue;
      }
      const result = await resolveVirtualRead(
        userId,
        entry.path,
        root,
        false,
        defaultLocale,
      );
      if (result?.content) {
        yield {
          root,
          path: entry.path.endsWith(".md") ? entry.path : `${entry.path}.md`,
          content: result.content,
        };
      }
    }
  }
}

/** Rows one update changes, and the rest after it, so the standby keeps up. */
const UPDATE_BATCH = 1000;
const UPDATE_PAUSE_MS = 1000;

async function updateInBatches(
  set: Partial<typeof cortexNodes.$inferInsert>,
  /** Must be false for a row that was updated, or this never ends. */
  condition: SQL | undefined,
  /** Whether to go on. */
  onBatch: (updated: number) => Promise<boolean> | boolean,
): Promise<void> {
  while (!isDatabaseClosing()) {
    const updated = await getLongRunningDb()
      .update(cortexNodes)
      .set(set)
      .where(
        and(
          inArray(
            cortexNodes.id,
            db
              .select({ id: cortexNodes.id })
              .from(cortexNodes)
              .where(condition)
              .limit(UPDATE_BATCH),
          ),
          condition,
        ),
      )
      .returning({ id: cortexNodes.id });
    if (!(await onBatch(updated.length)) || updated.length === 0) {
      return;
    }
    await sleep(UPDATE_PAUSE_MS);
  }
}

/**
 * Rows of live mounts hold no text: the mount reads it from its source. Older
 * rows still carry a copy.
 */
export const HOLDS_COPIED_TEXT = and(
  isNotNull(cortexNodes.content),
  sql`${cortexNodes.path} NOT LIKE '/documents/%'`,
  sql`${cortexNodes.path} NOT LIKE '/documents'`,
  sql`${cortexNodes.path} NOT LIKE '/memories/%'`,
  sql`${cortexNodes.path} NOT LIKE '/memories'`,
);

/** Take the copied text out. The vectors stay as they are. */
export async function removeCopiedText(
  onBatch: (updated: number) => Promise<boolean>,
): Promise<void> {
  await updateInBatches({ content: null, size: 0 }, HOLDS_COPIED_TEXT, onBatch);
}

/**
 * Files that have a row but should have a vector and do not, with the text to
 * embed ("" = none).
 */
export async function* rowsWithoutVector(): AsyncGenerator<{
  node: { id: string; path: string; content: string | null };
  text: string;
}> {
  let lastId: string | undefined;
  for (
    let batches = 0;
    batches < MAX_BATCHES && !isDatabaseClosing();
    batches++
  ) {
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
          ...(embedsChats()
            ? []
            : CHAT_ROOTS.map((root) =>
                not(atOrUnderPath(cortexNodes.path, root)),
              )),
          lastId ? gt(cortexNodes.id, lastId) : undefined,
        ),
      )
      .orderBy(asc(cortexNodes.id))
      .limit(BATCH_SIZE);
    for (const node of batch) {
      if (isDatabaseClosing()) {
        return;
      }
      lastId = node.id;
      // Native paths keep their text in the column; a live mount reads it
      // from its source at this moment.
      yield {
        node,
        text: await resolveNodeContentForEmbedding(
          node.userId,
          node.path,
          node.content,
        ),
      };
    }
    if (batch.length < BATCH_SIZE) {
      return;
    }
  }
}

/** Store a vector, unless the row changed while it was computed. */
export async function writeVector(
  node: { id: string; path: string; content: string | null },
  text: string,
  embedding: number[],
  logger: EndpointLogger,
): Promise<boolean> {
  const updated = await retryPgliteOperation(
    () =>
      db
        .update(cortexNodes)
        .set({ embedding, contentHash: computeEmbeddingHash(node.path, text) })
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
  return updated.length > 0;
}

/** Drop every vector, so that all files are embedded again. */
export async function clearVectors(
  onBatch: (updated: number) => Promise<boolean> | boolean = () => true,
): Promise<void> {
  await updateInBatches(
    { embedding: null, contentHash: null },
    and(
      eq(cortexNodes.nodeType, CortexNodeType.FILE),
      isNotNull(cortexNodes.embedding),
    ),
    onBatch,
  );
}

/**
 * Embed every file that has no vector, at start-up. force: drop all vectors
 * first (the embedding model changed). Each row is visited once per run.
 */
export async function backfillEmbeddings(
  logger: EndpointLogger,
  force = false,
): Promise<{
  processed: number;
  failed: number;
  skipped: number;
}> {
  if (force) {
    await clearVectors();
  }
  const counts = { processed: 0, failed: 0, skipped: 0 };
  let seen = 0;
  for await (const { node, text } of rowsWithoutVector()) {
    if (text.trim().length === 0) {
      counts.skipped++;
    } else {
      // Maintenance has no stream: a thread-less context embeds live, never
      // through a fixture.
      const embedding = await generateEmbedding(
        text,
        makeHeadlessContext(undefined, undefined, "UTC"),
      );
      if (!embedding) {
        counts.failed++;
      } else if (await writeVector(node, text, embedding, logger)) {
        counts.processed++;
      } else {
        counts.skipped++;
      }
    }
    if (++seen % BATCH_SIZE === 0) {
      await sleep(BATCH_DELAY_MS);
    }
  }
  return counts;
}

/**
 * Embed every chat message that has no vector, at start-up. New messages get
 * theirs when they are written (../message-embed.ts).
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
  const { chatMessages } = await import("../../../chat/db");
  const { ChatMessageRole } = await import("../../../chat/enum");
  const { buildMessageEmbedText, computeMessageEmbedHash } =
    await import("../message-embed");

  if (force) {
    await db
      .update(chatMessages)
      .set({ embedding: null, embeddingHash: null })
      .where(isNotNull(chatMessages.embedding));
  }

  let processed = 0;
  let failed = 0;
  let skipped = 0;
  if (!embedsChats()) {
    return { processed, failed, skipped };
  }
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

      const hash = computeMessageEmbedHash(text);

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
