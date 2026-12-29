import "server-only";

import { structuredPatch } from "diff";
/**
 * Cortex revisions: the before/after snapshot behind every diff, revert and
 * the per-file history (../revisions/).
 *
 * The store (store/store.ts) writes one revision for every change to a file, in
 * the same transaction as the change; cortex-revert undoes one, cortex-restore
 * writes either side back. The newest CORTEX_REVISION_LIMITS_PER_FILE per file
 * are kept, never fewer than the change just made.
 */
import { and, desc, eq, inArray, isNull, like, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { chatMessages, chatThreads } from "../../chat/db";
import { requestKey } from "../_shared/change-request";
import {
  CORTEX_DIFF_CONTEXT_LINES,
  CORTEX_DIFF_MAX_LINE_CHARS,
  CORTEX_DIFF_MAX_LINES,
  type CortexDiff,
  type CortexDiffHunk,
} from "../_shared/content-diff";
import { DOCUMENTS_PREFIX, MEMORIES_PREFIX } from "../_shared/roots";
import {
  type CortexNodeRevision,
  cortexNodeRevisions,
  cortexNodes,
} from "../db";
import { DREAM_LOG } from "../dream/paths";
import { CortexNodeType } from "../enum";
import { originChat } from "../mounts/threads";
import { getMountPrefix, getNode, isVirtualWritable } from "../repository";
import {
  CORTEX_REVISION_LIMITS_PER_FILE,
  type CortexLastChange,
} from "../revisions/constants";
import { CortexRevisionOperation } from "../revisions/enum";
import { adoptVersions } from "../store/store";

/** Diffs that take longer than this are skipped (the revision still stores). */
const DIFF_TIMEOUT_MS = 1500;

function clipLine(line: string): string {
  return line.length > CORTEX_DIFF_MAX_LINE_CHARS
    ? `${line.slice(0, CORTEX_DIFF_MAX_LINE_CHARS)}…`
    : line;
}

/**
 * Compact unified line diff of two file versions. Null when nothing changed
 * or the diff could not be computed within DIFF_TIMEOUT_MS.
 */
export function buildCortexDiff(
  before: string,
  after: string,
): CortexDiff | null {
  if (before === after) {
    return null;
  }
  const patch = structuredPatch("a", "b", before, after, undefined, undefined, {
    context: CORTEX_DIFF_CONTEXT_LINES,
    timeout: DIFF_TIMEOUT_MS,
  });
  if (!patch) {
    return null;
  }

  let added = 0;
  let removed = 0;
  let kept = 0;
  let truncated = false;
  const hunks: CortexDiffHunk[] = [];

  for (const hunk of patch.hunks) {
    // "\ No newline at end of file" markers carry no content.
    const lines = hunk.lines.filter((line) => !line.startsWith("\\"));
    for (const line of lines) {
      if (line.startsWith("+")) {
        added += 1;
      } else if (line.startsWith("-")) {
        removed += 1;
      }
    }
    if (truncated) {
      continue;
    }
    const room = CORTEX_DIFF_MAX_LINES - kept;
    if (room <= 0) {
      truncated = true;
      continue;
    }
    const slice = lines.slice(0, room).map(clipLine);
    if (slice.length < lines.length) {
      truncated = true;
    }
    kept += slice.length;
    hunks.push({
      oldStart: hunk.oldStart,
      oldLines: hunk.oldLines,
      newStart: hunk.newStart,
      newLines: hunk.newLines,
      lines: slice,
    });
  }

  return { added, removed, hunks, truncated };
}

/**
 * Current content of a cortex file, or null when it no longer exists
 * (deleted, moved, or turned into a directory). Native and writable virtual
 * mounts alike.
 */
export async function readCortexFileContent(
  user: JwtPrivatePayloadType,
  path: string,
  locale: CountryLanguage,
): Promise<string | null> {
  if (isVirtualWritable(path)) {
    const mountPrefix = getMountPrefix(path, locale);
    if (!mountPrefix) {
      return null;
    }
    const { resolveVirtualRead } = await import("../mounts/resolver");
    const current = await resolveVirtualRead(
      user.id,
      path,
      mountPrefix,
      !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN),
      locale,
    );
    return current && current.nodeType === "file" ? current.content : null;
  }
  const node = await getNode(user.id, path);
  return node && node.nodeType === CortexNodeType.FILE
    ? (node.content ?? "")
    : null;
}

/** A revision, only when it belongs to `userId`. */
export async function getCortexRevision(
  userId: string,
  revisionId: string,
): Promise<CortexNodeRevision | null> {
  const rows = await db
    .select()
    .from(cortexNodeRevisions)
    .where(
      and(
        eq(cortexNodeRevisions.id, revisionId),
        eq(cortexNodeRevisions.userId, userId),
      ),
    )
    .limit(1);
  return rows[0] ?? null;
}

/** Whether the current version directly replaced the text the caller sought. */
export async function previousVersionContainedText(
  userId: string,
  nodeId: string,
  current: string,
  find: string,
): Promise<boolean> {
  const { afterContent, beforeContent, createdAt, id } = cortexNodeRevisions;
  const [revision] = await db
    .select({
      matches: sql<boolean>`${afterContent} = ${current} AND strpos(${beforeContent}, ${find}) > 0`,
    })
    .from(cortexNodeRevisions)
    .where(
      and(
        eq(cortexNodeRevisions.userId, userId),
        eq(cortexNodeRevisions.nodeId, nodeId),
      ),
    )
    .orderBy(desc(createdAt), desc(id))
    .limit(1);
  return revision?.matches ?? false;
}

/**
 * The text a file held on one side of a change. Null when there was no file:
 * before it was created, after it was deleted.
 */
export function revisionText(
  revision: CortexNodeRevision,
  side: "before" | "after",
): string | null {
  if (side === "before") {
    return revision.operation === CortexRevisionOperation.CREATE
      ? null
      : revision.beforeContent;
  }
  return revision.operation === CortexRevisionOperation.DELETE
    ? null
    : revision.afterContent;
}

/** Where the file of a revision is now, or was last. */
export async function currentRevisionPath({
  nodeId,
  userId,
  path,
}: Pick<CortexNodeRevision, "nodeId" | "userId" | "path">): Promise<string> {
  if (nodeId === null) {
    return path;
  }
  const [node] = await db
    .select({ path: cortexNodes.path })
    .from(cortexNodes)
    .where(and(eq(cortexNodes.id, nodeId), eq(cortexNodes.userId, userId)))
    .limit(1);
  return node?.path ?? path;
}

/**
 * Where the file of a revision is now and what it holds, null when it is gone:
 * a file keeps its history when it moves, so an old revision may name a path it
 * left long ago, and another file may be there today.
 */
export async function readRevisionFile(
  user: JwtPrivatePayloadType,
  revision: CortexNodeRevision,
  locale: CountryLanguage,
): Promise<{ path: string; current: string | null }> {
  if (revision.nodeId === null) {
    const { path } = revision;
    return { path, current: await readCortexFileContent(user, path, locale) };
  }
  const [node] = await db
    .select({
      path: cortexNodes.path,
      content: cortexNodes.content,
      isDeleted: cortexNodes.isDeleted,
    })
    .from(cortexNodes)
    .where(
      and(
        eq(cortexNodes.id, revision.nodeId),
        eq(cortexNodes.userId, revision.userId),
      ),
    )
    .limit(1);
  return node
    ? { path: node.path, current: node.isDeleted ? null : (node.content ?? "") }
    : { path: revision.path, current: null };
}

/** A listed revision. Texts above the size limit stay in the database. */
export interface ListedCortexRevision extends Pick<
  CortexNodeRevision,
  "id" | "createdAt" | "source" | "operation" | "path" | "previousPath"
> {
  /** Null when before and after together are larger than `maxTextBytes`. */
  beforeContent: string | null;
  afterContent: string | null;
  size: number;
  isCurrent: boolean;
}

/**
 * All stored revisions of one file, newest first, only `userId`'s own. They
 * belong to the file, not to the path: changes from before a move are listed,
 * changes of another file that once had this path are not.
 */
export async function listCortexRevisions(
  userId: string,
  path: string,
  current: string | null,
  maxTextBytes: number,
): Promise<ListedCortexRevision[]> {
  // Skill and machine files have no row that stands for them: path only.
  const stored =
    path.startsWith(`${DOCUMENTS_PREFIX}/`) ||
    path.startsWith(`${MEMORIES_PREFIX}/`);
  if (stored) {
    await adoptVersions(db, userId);
  }
  const [node] = stored
    ? await db
        .select({ id: cortexNodes.id })
        .from(cortexNodes)
        .where(and(eq(cortexNodes.userId, userId), eq(cortexNodes.path, path)))
        .limit(1)
    : [];
  const { beforeContent, afterContent } = cortexNodeRevisions;
  const small = sql`octet_length(${beforeContent}) + octet_length(${afterContent}) <= ${maxTextBytes}`;
  return await db
    .select({
      id: cortexNodeRevisions.id,
      createdAt: cortexNodeRevisions.createdAt,
      source: cortexNodeRevisions.source,
      operation: cortexNodeRevisions.operation,
      path: cortexNodeRevisions.path,
      previousPath: cortexNodeRevisions.previousPath,
      beforeContent: sql<
        string | null
      >`CASE WHEN ${small} THEN ${beforeContent} END`,
      afterContent: sql<
        string | null
      >`CASE WHEN ${small} THEN ${afterContent} END`,
      size: sql<number>`octet_length(${afterContent})`,
      isCurrent:
        current === null
          ? sql<boolean>`false`
          : sql<boolean>`${afterContent} = ${current}::text`,
    })
    .from(cortexNodeRevisions)
    .where(
      and(
        eq(cortexNodeRevisions.userId, userId),
        node
          ? eq(cortexNodeRevisions.nodeId, node.id)
          : eq(cortexNodeRevisions.path, path),
      ),
    )
    .orderBy(desc(cortexNodeRevisions.createdAt), desc(cortexNodeRevisions.id))
    .limit(CORTEX_REVISION_LIMITS_PER_FILE);
}

/**
 * The newest change of each of these files, by path. A file without one was
 * last written before versions were kept.
 */
export async function lastChanges(
  userId: string,
  paths: readonly string[],
): Promise<Map<string, CortexLastChange>> {
  if (paths.length === 0) {
    return new Map();
  }
  const mine = eq(cortexNodeRevisions.userId, userId);
  const change = {
    source: cortexNodeRevisions.source,
    at: cortexNodeRevisions.createdAt,
    changeId: requestKey.as("change_id"),
    requestId: cortexNodeRevisions.requestId,
  };
  const newest = db
    .select(change)
    .from(cortexNodeRevisions)
    .where(and(mine, eq(cortexNodeRevisions.nodeId, cortexNodes.id)))
    .orderBy(desc(cortexNodeRevisions.createdAt), desc(cortexNodeRevisions.id))
    .limit(1)
    .as("newest");
  const [stored, byPath] = await Promise.all([
    db
      .select({
        path: cortexNodes.path,
        source: newest.source,
        at: newest.at,
        changeId: newest.changeId,
        requestId: newest.requestId,
      })
      .from(cortexNodes)
      .innerJoinLateral(newest, sql`true`)
      .where(
        and(
          eq(cortexNodes.userId, userId),
          eq(cortexNodes.isDeleted, false),
          inArray(cortexNodes.path, [...paths]),
        ),
      ),
    // Skill files have no row that stands for them.
    db
      .selectDistinctOn([cortexNodeRevisions.path], {
        path: cortexNodeRevisions.path,
        ...change,
      })
      .from(cortexNodeRevisions)
      .where(
        and(
          mine,
          isNull(cortexNodeRevisions.nodeId),
          inArray(cortexNodeRevisions.path, paths.filter(isVirtualWritable)),
        ),
      )
      .orderBy(
        cortexNodeRevisions.path,
        desc(cortexNodeRevisions.createdAt),
        desc(cortexNodeRevisions.id),
      ),
  ]);
  const changes = [...stored, ...byPath];
  const origins = await originsOf(
    userId,
    changes.flatMap(({ requestId }) => requestId ?? []),
  );
  return new Map(
    changes.map(({ path, requestId, ...last }) => {
      const from = requestId ? origins.get(requestId) : undefined;
      // A report does not come from itself.
      return [path, from && from !== path ? { ...last, from } : last];
    }),
  );
}

/** Where a person can read how a change came about, by its request. */
async function originsOf(
  userId: string,
  requests: readonly string[],
): Promise<Map<string, string>> {
  const ids = [...new Set(requests)];
  if (ids.length === 0) {
    return new Map();
  }
  const [chats, reports] = await Promise.all([
    db
      .select({
        request: chatMessages.id,
        id: chatThreads.id,
        title: chatThreads.title,
        rootFolderId: chatThreads.rootFolderId,
      })
      .from(chatMessages)
      .innerJoin(chatThreads, eq(chatThreads.id, chatMessages.threadId))
      .where(
        and(eq(chatThreads.userId, userId), inArray(chatMessages.id, ids)),
      ),
    db
      .select({
        request: cortexNodeRevisions.requestId,
        path: cortexNodes.path,
      })
      .from(cortexNodeRevisions)
      .innerJoin(cortexNodes, eq(cortexNodes.id, cortexNodeRevisions.nodeId))
      .where(
        and(
          eq(cortexNodeRevisions.userId, userId),
          inArray(cortexNodeRevisions.requestId, ids),
          eq(cortexNodes.isDeleted, false),
          like(cortexNodes.path, `${DREAM_LOG}/%`),
        ),
      ),
  ]);
  return new Map([
    ...reports.flatMap(({ request, path }) =>
      request ? [[request, path] as const] : [],
    ),
    ...chats.map((chat) => [chat.request, originChat(chat).path] as const),
  ]);
}
