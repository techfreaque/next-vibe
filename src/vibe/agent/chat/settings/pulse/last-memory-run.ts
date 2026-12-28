import "server-only";

import { and, asc, desc, eq, gt, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import { cronTaskExecutions } from "next-vibe/tasks/cron/db";

import { memoryRunSchema } from "../../../cortex/dream/constants";
import { cortexDreamPieces } from "../../../cortex/dream/db";
import type { LastMemoryRun } from "../definition";

/**
 * What was finished of a run that never came to its end: a release or a crash
 * stopped it after some pieces. They are stored with their changes, so the
 * person still sees them and can take them back.
 */
async function unfinishedRun(
  taskId: string,
  after: Date | null,
): Promise<LastMemoryRun | null> {
  const [newest] = await db
    .select({ runId: cortexDreamPieces.runId })
    .from(cortexDreamPieces)
    .where(
      and(
        eq(cortexDreamPieces.taskId, taskId),
        after ? gt(cortexDreamPieces.createdAt, after) : undefined,
      ),
    )
    .orderBy(desc(cortexDreamPieces.createdAt))
    .limit(1);
  if (!newest) {
    return null;
  }
  const pieces = await db
    .select()
    .from(cortexDreamPieces)
    .where(eq(cortexDreamPieces.runId, newest.runId))
    .orderBy(asc(cortexDreamPieces.createdAt));
  const [first] = pieces;
  if (!first) {
    return null;
  }
  const changed = [...new Set(pieces.flatMap(({ paths }) => paths))];
  const sum = (key: "messages" | "files" | "credits"): number =>
    pieces.reduce((total, piece) => total + piece[key], 0);
  return {
    at: first.createdAt,
    // The last text speaks for the pieces before it, too.
    text: pieces.findLast(({ summary }) => summary !== "")?.summary ?? null,
    credits: sum("credits"),
    run: {
      changeId: changed.length > 0 ? newest.runId : null,
      messages: sum("messages"),
      files: sum("files"),
      changed,
      more: true,
    },
  };
}

/** What the last memory run did that had something to read. */
export async function lastMemoryRun(
  taskId: string | null,
): Promise<LastMemoryRun | null> {
  if (!taskId) {
    return null;
  }
  const [row] = await db
    .select({
      at: cronTaskExecutions.startedAt,
      end: cronTaskExecutions.completedAt,
      result: cronTaskExecutions.result,
    })
    .from(cronTaskExecutions)
    .where(
      and(
        eq(cronTaskExecutions.taskId, taskId),
        sql`${cronTaskExecutions.result} #> '{memoryRun,messages}' IS NOT NULL`,
        sql`${cronTaskExecutions.result} #> '{memoryRun}' @> '{"messages":0,"files":0}'::jsonb IS NOT TRUE`,
      ),
    )
    .orderBy(desc(cronTaskExecutions.startedAt))
    .limit(1);
  const unfinished = await unfinishedRun(taskId, row ? (row.end ?? row.at) : null);
  if (unfinished) {
    return unfinished;
  }
  const run = memoryRunSchema.safeParse(row?.result?.memoryRun);
  if (!row || !run.success) {
    return null;
  }
  const { text, creditCost } = row.result ?? {};
  return {
    at: row.at,
    text: typeof text === "string" ? text : null,
    credits: typeof creditCost === "number" ? creditCost : null,
    run: run.data,
  };
}
