import "server-only";

/**
 * Search rows for what the live mounts list.
 *
 * Path and text come from the listing itself. Each tool used to spell the
 * path on its own: uploads and own skills were written under names the
 * listing does not know, so search dropped every hit, and generations and web
 * searches were read back before their result was saved, so no row was written
 * at all. Nobody noticed either.
 */
import { and, eq, inArray, or } from "drizzle-orm";
import {
  DefaultFolderId,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { databaseFailureDiagnostics } from "next-vibe/database/error-diagnostics";
import type { EndpointLogger } from "next-vibe/logger/types";

import { chatMessages, chatThreads } from "../../chat/db";
import { cortexNodes } from "../db";
import { chatGenerations } from "../mounts/gens";
import { resolveVirtualRead } from "../mounts/resolver";
import { chatSearches } from "../mounts/searches";
import { buildThinThreadContent, originChat } from "../mounts/threads";
import { uploadKey } from "../mounts/uploads";
import { indexThreadUploadText } from "../search/upload-text/repository";
import { indexLiveRoot, type LiveRoot } from "../store/workspace-index";

interface SyncContext {
  /** Fixture chain and payer of the embedding call. */
  toolExecutionContext: ToolExecutionContext;
  logger: EndpointLogger;
}

/** Runs beside the work it belongs to: a failure is logged, never thrown. */
async function logged(
  logger: EndpointLogger,
  root: LiveRoot | "all",
  work: () => Promise<void>,
): Promise<void> {
  try {
    await work();
  } catch (error) {
    logger.error("Cortex search rows could not be written", {
      root,
      ...databaseFailureDiagnostics(parseError(error)),
    });
  }
}

/** The search row of each listed path, in the spelling it was written with. */
async function rowPaths(
  userId: string,
  listed: readonly string[],
): Promise<Map<string, string>> {
  if (listed.length === 0) {
    return new Map();
  }
  // Tasks and skills are listed without .md; their rows can have it.
  const rows = await db
    .select({ path: cortexNodes.path })
    .from(cortexNodes)
    .where(
      and(
        eq(cortexNodes.userId, userId),
        inArray(
          cortexNodes.path,
          listed.flatMap((path) => [path, `${path}.md`]),
        ),
      ),
    );
  const names = new Set(listed);
  return new Map(
    rows.map(({ path }) => [
      names.has(path) ? path : path.replace(/\.md$/, ""),
      path,
    ]),
  );
}

async function writeRows(
  userId: string,
  root: LiveRoot,
  listed: readonly string[],
  changed: boolean,
  { toolExecutionContext, logger }: SyncContext,
): Promise<void> {
  // Loaded on use: its callers start long before anything is embedded.
  const { syncVirtualNodeToEmbedding } = await import("./sync-virtual");
  const present = await rowPaths(userId, listed);
  for (const path of listed) {
    const row = present.get(path);
    if (row !== undefined && !changed) {
      continue;
    }
    const file = await resolveVirtualRead(
      userId,
      path,
      root,
      false,
      defaultLocale,
    );
    if (!file) {
      logger.error("A path listed in Cortex cannot be read", { root });
      continue;
    }
    await syncVirtualNodeToEmbedding(
      userId,
      row ?? (path.endsWith(".md") ? path : `${path}.md`),
      file.content,
      toolExecutionContext,
      logger,
    );
  }
}

/** The rows of one source by its id. `changed`: its text is new, write again. */
export async function syncListedSource(
  source: {
    userId: string;
    root: "/uploads" | "/searches" | "/gens";
    ids: readonly string[];
  },
  context: SyncContext,
): Promise<void> {
  await logged(context.logger, source.root, async () => {
    const { entries } = await indexLiveRoot(
      source.userId,
      source.root,
      source.ids,
    );
    await writeRows(
      source.userId,
      source.root,
      entries
        .filter((entry) => entry.nodeType === "file")
        .map((entry) => entry.path),
      false,
      context,
    );
  });
}

/** The rows of one skill, one per variant, after it was created or changed. */
export async function syncSkillRows(
  userId: string,
  slug: string,
  context: SyncContext,
): Promise<void> {
  await logged(context.logger, "/skills", async () => {
    const { entries } = await indexLiveRoot(userId, "/skills");
    await writeRows(
      userId,
      "/skills",
      entries
        .map((entry) => entry.path)
        .filter((path) => path.split("/").at(-1)?.split("__")[0] === slug),
      true,
      context,
    );
  });
}

/** Files were taken out of a chat: their rows go, unless it holds another of that name. */
export async function forgetUploads(
  userId: string,
  threadId: string,
  filenames: readonly string[],
  logger: EndpointLogger,
): Promise<void> {
  if (filenames.length === 0) {
    return;
  }
  await logged(logger, "/uploads", async () => {
    const { entries } = await indexLiveRoot(userId, "/uploads", [threadId]);
    const { removeVirtualRows } = await import("./sync-virtual");
    const held = new Set(entries.map((entry) => uploadKey(entry.path)));
    await removeVirtualRows(
      userId,
      "/uploads",
      threadId,
      filenames.filter((name) => !held.has(uploadKey(`${threadId}/${name}`))),
    );
  });
}

/**
 * The row of a chat and whose it is. An incognito chat leaves no searchable
 * trace. `changed`: its title or description is new, write it again.
 */
async function writeThreadRow(
  threadId: string,
  changed: boolean,
  { toolExecutionContext, logger }: SyncContext,
): Promise<string | null> {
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
    .where(eq(chatThreads.id, threadId))
    .limit(1);
  if (!thread?.userId || thread.rootFolderId === DefaultFolderId.INCOGNITO) {
    return null;
  }
  const { path } = originChat(thread);
  if (changed || (await rowPaths(thread.userId, [path])).size === 0) {
    const { syncVirtualNodeToEmbedding } = await import("./sync-virtual");
    await syncVirtualNodeToEmbedding(
      thread.userId,
      path,
      buildThinThreadContent(thread),
      toolExecutionContext,
      logger,
    );
  }
  return thread.userId;
}

/** The row of a chat after its title or description changed. */
export async function syncRenamedThread(
  threadId: string,
  context: SyncContext,
): Promise<void> {
  await logged(context.logger, "/threads", async () => {
    await writeThreadRow(threadId, true, context);
  });
}

/**
 * What a finished turn leaves to be found: the chat, its uploads, and what its
 * tools searched and made. Called once the turn is saved, whichever way the
 * results arrived; whatever an earlier turn missed is added with it.
 */
export async function syncThreadRows(
  threadId: string,
  context: SyncContext,
): Promise<void> {
  await logged(context.logger, "all", async () => {
    const userId = await writeThreadRow(threadId, false, context);
    if (userId === null) {
      return;
    }

    await syncListedSource(
      { userId, root: "/uploads", ids: [threadId] },
      context,
    );
    await logged(context.logger, "/uploads", () =>
      indexThreadUploadText({ userId, threadId }, context.logger),
    );
    const results = await db
      .select({ id: chatMessages.id })
      .from(chatMessages)
      .innerJoin(chatThreads, eq(chatMessages.threadId, chatThreads.id))
      .where(
        and(
          eq(chatMessages.threadId, threadId),
          or(chatSearches(userId), chatGenerations(userId)),
        ),
      );
    const ids = results.map((message) => message.id);
    if (ids.length > 0) {
      await syncListedSource({ userId, root: "/searches", ids }, context);
      await syncListedSource({ userId, root: "/gens", ids }, context);
    }
  });
}
