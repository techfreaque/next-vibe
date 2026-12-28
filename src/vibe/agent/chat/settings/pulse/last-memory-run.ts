import "server-only";

import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import { cronTaskExecutions } from "next-vibe/tasks/cron/db";

import { memoryRunSchema } from "../../../cortex/dream/constants";
import type { LastMemoryRun } from "../definition";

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
