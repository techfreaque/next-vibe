import "server-only";

import { structuredPatch } from "diff";
/**
 * Cortex revisions: the before/after snapshot behind every diff and revert.
 *
 * cortex-edit and cortex-write record one revision each time they change an
 * existing file; cortex-revert restores a revision's `beforeContent`.
 *
 * Bounded storage (CORTEX_REVISION_LIMITS):
 *  - the newest `perFile` revisions per (user, path) are kept,
 *  - the newest `perUser` revisions per user are kept across all paths
 *    (deleted / renamed files cannot pile up forever),
 *  - a change whose before + after exceeds `maxBytes` is not stored (the diff
 *    is still shown, revert is not offered).
 * Older rows are pruned right after each insert.
 */
import { and, desc, eq, inArray } from "drizzle-orm";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  CORTEX_DIFF_CONTEXT_LINES,
  CORTEX_DIFF_MAX_LINE_CHARS,
  CORTEX_DIFF_MAX_LINES,
  type CortexDiff,
  type CortexDiffHunk,
} from "../_shared/content-diff";
import { type CortexNodeRevision, cortexNodeRevisions } from "../db";

export const CORTEX_REVISION_LIMITS = {
  perFile: 20,
  perUser: 500,
  /** before + after, UTF-8 bytes */
  maxBytes: 1024 * 1024,
} as const;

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
 * Store a revision and prune the user's history to CORTEX_REVISION_LIMITS.
 * Returns the revision id, or null when nothing was stored (no change, too
 * large, or a DB error, which is logged: the edit itself already succeeded).
 */
export async function recordCortexRevision({
  userId,
  path,
  before,
  after,
  logger,
}: {
  userId: string;
  path: string;
  before: string;
  after: string;
  logger: EndpointLogger;
}): Promise<string | null> {
  if (before === after) {
    return null;
  }
  const bytes =
    Buffer.byteLength(before, "utf8") + Buffer.byteLength(after, "utf8");
  if (bytes > CORTEX_REVISION_LIMITS.maxBytes) {
    logger.debug("Cortex revision not stored: change exceeds size limit", {
      path,
      bytes,
      maxBytes: CORTEX_REVISION_LIMITS.maxBytes,
    });
    return null;
  }

  try {
    const [row] = await db
      .insert(cortexNodeRevisions)
      .values({ userId, path, beforeContent: before, afterContent: after })
      .returning({ id: cortexNodeRevisions.id });
    await pruneCortexRevisions(userId, path);
    return row?.id ?? null;
  } catch (error) {
    logger.error("Cortex revision could not be stored", parseError(error), {
      path,
    });
    return null;
  }
}

async function pruneCortexRevisions(
  userId: string,
  path: string,
): Promise<void> {
  const staleForFile = await db
    .select({ id: cortexNodeRevisions.id })
    .from(cortexNodeRevisions)
    .where(
      and(
        eq(cortexNodeRevisions.userId, userId),
        eq(cortexNodeRevisions.path, path),
      ),
    )
    .orderBy(desc(cortexNodeRevisions.createdAt), desc(cortexNodeRevisions.id))
    .offset(CORTEX_REVISION_LIMITS.perFile);
  const staleForUser = await db
    .select({ id: cortexNodeRevisions.id })
    .from(cortexNodeRevisions)
    .where(eq(cortexNodeRevisions.userId, userId))
    .orderBy(desc(cortexNodeRevisions.createdAt), desc(cortexNodeRevisions.id))
    .offset(CORTEX_REVISION_LIMITS.perUser);
  const ids = [...staleForFile, ...staleForUser].map((row) => row.id);
  if (ids.length > 0) {
    await db
      .delete(cortexNodeRevisions)
      .where(
        and(
          eq(cortexNodeRevisions.userId, userId),
          inArray(cortexNodeRevisions.id, ids),
        ),
      );
  }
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
