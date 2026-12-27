/**
 * The search row of a chat after its title or description changed. Uploads,
 * searches and generations: cortex/embeddings/sync-listed.ts.
 */

import "server-only";

import { eq } from "drizzle-orm";
import { db } from "next-vibe/database";

import {
  DefaultFolderId,
  type ToolExecutionContext,
} from "../../../../../core/execution-context";
import type { EndpointLogger } from "../../../../../logger/types";
import { buildThinThreadContent } from "./shared";

/**
 * Sync the current thread to cortex_nodes for vector search.
 * Stores a thin reference (title + tags + preview) as a directory stub.
 * Semantic content lives in per-message embeddings on chatMessages.
 * Fire-and-forget safe - errors are silently caught by the caller.
 */
export async function syncThreadEmbedding(
  lastThreadId: string | null,
  toolExecutionContext: ToolExecutionContext,
  logger: EndpointLogger,
): Promise<void> {
  if (!lastThreadId) {
    return;
  }

  const { syncVirtualNodeToEmbedding } =
    await import("../../../../cortex/embeddings/sync-virtual");
  const { chatThreads } = await import("../../../../chat/db");

  const [thread] = await db
    .select({
      id: chatThreads.id,
      userId: chatThreads.userId,
      title: chatThreads.title,
      rootFolderId: chatThreads.rootFolderId,
      tags: chatThreads.tags,
      description: chatThreads.description,
    })
    .from(chatThreads)
    .where(eq(chatThreads.id, lastThreadId))
    .limit(1);

  if (!thread?.userId) {
    return;
  }
  // NEVER embed incognito threads — they are ephemeral and must leave no
  // searchable trace in cortex (title/tags included).
  if (thread.rootFolderId === DefaultFolderId.INCOGNITO) {
    return;
  }

  const content = buildThinThreadContent(thread);

  const { threadFileName } = await import("../../../../cortex/mounts/threads");

  await syncVirtualNodeToEmbedding(
    thread.userId,
    `/threads/${thread.rootFolderId}/${threadFileName(thread)}`,
    content,
    toolExecutionContext,
    logger,
  );
}
