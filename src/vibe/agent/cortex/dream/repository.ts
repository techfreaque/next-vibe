import "server-only";

import { and, asc, desc, eq, gt, inArray, sql } from "drizzle-orm";
import {
  DefaultFolderId,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { cronTaskExecutions, cronTasks } from "next-vibe/tasks/cron/db";

import { scopedTranslation as aiStreamTranslation } from "../../ai-stream/stream/i18n";
import { DREAM_DEFAULT_PROMPT } from "../../chat/settings/pulse/constants";
import {
  DREAM_SKILL_ID,
  type MemoryRunLine,
  memoryRunSchema,
} from "./constants";
import { cortexDreamLines, cortexDreamPieces } from "./db";
import type {
  CortexDreamResponseOutput,
  DreamRunRequestOutput,
  DreamRunResponseOutput,
  LastMemoryRun,
} from "./definition";
import { scopedTranslation } from "./i18n";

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
  const documents = pieces.flatMap((piece) => piece.documents ?? []);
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
      ...(documents.length > 0 && { documents }),
      more: true,
    },
  };
}

/** The lines a run asks about, as they stand now: open, confirmed or removed. */
function linesOf(run: LastMemoryRun["run"]): Promise<MemoryRunLine[]> {
  return db
    .select({
      id: cortexDreamLines.id,
      text: cortexDreamLines.text,
      source: cortexDreamLines.source,
      path: cortexDreamLines.path,
      doubt: cortexDreamLines.doubt,
      target: cortexDreamLines.target,
      state: cortexDreamLines.state,
    })
    .from(cortexDreamLines)
    .where(
      run.changeId
        ? eq(cortexDreamLines.runId, run.changeId)
        : // A run that only asks has changed nothing.
          inArray(cortexDreamLines.id, run.lines?.map(({ id }) => id) ?? []),
    )
    .orderBy(asc(cortexDreamLines.createdAt), asc(cortexDreamLines.id));
}

/** What the last memory run did that had something to read. */
export async function lastMemoryRun(
  taskId: string | null,
): Promise<LastMemoryRun | null> {
  const last = await lastRun(taskId);
  const lines = last ? await linesOf(last.run) : [];
  return last && lines.length > 0
    ? { ...last, run: { ...last.run, lines } }
    : last;
}

async function lastRun(taskId: string | null): Promise<LastMemoryRun | null> {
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
  const unfinished = await unfinishedRun(
    taskId,
    row ? (row.end ?? row.at) : null,
  );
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

/** The nightly memory run of this person. Null until it was first turned on. */
export async function dreamTaskId(userId: string): Promise<string | null> {
  const [task] = await db
    .select({ id: cronTasks.id })
    .from(cronTasks)
    .where(
      and(
        eq(cronTasks.userId, userId),
        sql`lower(${cronTasks.displayName}) = 'dreaming'`,
      ),
    )
    .limit(1);
  return task?.id ?? null;
}

export class CortexDreamRepository {
  static async last(
    user: JwtPrivatePayloadType,
  ): Promise<ResponseType<CortexDreamResponseOutput>> {
    return success({ last: await lastMemoryRun(await dreamTaskId(user.id)) });
  }

  /** The run itself. Its task carries the budget, the spend and the history. */
  static async run({
    data,
    user,
    locale,
    logger,
    toolExecutionContext,
  }: {
    data: DreamRunRequestOutput;
    user: JwtPrivatePayloadType;
    locale: CountryLanguage;
    logger: EndpointLogger;
    toolExecutionContext: ToolExecutionContext;
  }): Promise<ResponseType<DreamRunResponseOutput>> {
    const { cronTaskId } = toolExecutionContext;
    if (!cronTaskId) {
      return fail({
        message: scopedTranslation.scopedT(locale).t("post.taskOnly"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    const { runDream } = await import("./run");
    const result = await runDream({
      data: {
        favoriteId: data.favoriteId,
        subFolderId: data.subFolderId,
        skill: DREAM_SKILL_ID,
        prompt: DREAM_DEFAULT_PROMPT,
        rootFolderId: DefaultFolderId.BACKGROUND,
        appendThreadId: undefined,
        excludeMemories: false,
      },
      user,
      locale,
      logger,
      t: aiStreamTranslation.scopedT(locale).t,
      toolExecutionContext,
      taskId: cronTaskId,
    });
    if (!result.success) {
      return result;
    }
    const { text, creditCost, memoryRun } = result.data;
    return success({ text, creditCost, memoryRun });
  }
}
