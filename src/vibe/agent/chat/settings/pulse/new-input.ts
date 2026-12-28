import "server-only";

/**
 * Whether a scheduled run has anything to work on. Checked before the model is
 * asked: a night on which nothing changed costs nothing.
 */
import {
  and,
  desc,
  eq,
  gt,
  isNotNull,
  isNull,
  lt,
  lte,
  ne,
  not,
  notExists,
  or,
  sql,
} from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { WidgetData } from "next-vibe/core/utils/json";
import { db } from "next-vibe/database";
import { NOTHING_NEW } from "next-vibe/tasks/cron/history/constants";
import { cronTaskExecutions } from "next-vibe/tasks/cron/db";
import { CronTaskStatus } from "next-vibe/tasks/enum";
import { taskIncidents } from "next-vibe/tasks/watchdog/db";

import { cortexNodeRevisions } from "../../../cortex/db";
import { CortexRevisionSource } from "../../../cortex/revisions/enum";
import { chatFavorites } from "../../../skills/favorites/db";
import { skillNeedsNewInput } from "../../../skills/resolver";
import { chatMessages, chatThreads } from "../../db";
import { ChatMessageRole } from "../../enum";
import { DREAM_DEFAULT_PROMPT } from "./constants";

/** A week without a run: the weekly review is due. */
const REVIEW_AFTER_MS = 7 * 24 * 60 * 60 * 1000;

export interface ScheduledRun {
  id: string;
  userId: string | null;
  taskInput: Record<string, WidgetData>;
}

/**
 * True when the skill of this run works on what is new and nothing is. A run
 * with instructions of its own always goes ahead: what it needs is up to them.
 */
export async function hasNothingNew(
  task: ScheduledRun,
  now: Date,
): Promise<boolean> {
  const { skill, prompt, favoriteId } = task.taskInput;
  if (
    task.userId === null ||
    typeof skill !== "string" ||
    !skillNeedsNewInput(skill) ||
    prompt !== DREAM_DEFAULT_PROMPT
  ) {
    return false;
  }
  const { userId } = task;
  const [last, earlier] = await finishedRuns(task);
  if (!last?.sameInput) {
    return false;
  }
  if (typeof favoriteId === "string") {
    const [changed] = await db
      .select({ id: chatFavorites.id })
      .from(chatFavorites)
      .where(
        and(
          eq(chatFavorites.userId, userId),
          sql`${chatFavorites.id}::text = ${favoriteId}`,
          gt(chatFavorites.updatedAt, last.startedAt),
        ),
      )
      .limit(1);
    if (changed) {
      return false;
    }
  }
  if (await hasInput(userId, last, now)) {
    return false;
  }
  // One review after a quiet week, if the run before it had something to do.
  return !(
    now.getTime() - last.startedAt.getTime() >= REVIEW_AFTER_MS &&
    (!earlier || (await hasInput(userId, earlier, last.startedAt)))
  );
}

interface FinishedRun {
  startedAt: Date;
  completedAt: Date | null;
  /** It ran with the same model, instructions and limits as the next one. */
  sameInput: boolean;
}

/** The newest runs that got to their end; a stopped one left work undone. */
async function finishedRuns(task: ScheduledRun): Promise<FinishedRun[]> {
  return db
    .select({
      startedAt: cronTaskExecutions.startedAt,
      completedAt: cronTaskExecutions.completedAt,
      sameInput: sql<boolean>`${cronTaskExecutions.config} = ${JSON.stringify(task.taskInput)}::jsonb`,
    })
    .from(cronTaskExecutions)
    .where(
      and(
        eq(cronTaskExecutions.taskId, task.id),
        eq(cronTaskExecutions.status, CronTaskStatus.COMPLETED),
        sql`${cronTaskExecutions.result}->>'outcome' IS DISTINCT FROM ${NOTHING_NEW}`,
        // Runs stopped by their credit limit were stored as completed until
        // 2026-12-28; the incident or the error in the chat tells them apart.
        notExists(
          db
            .select({ id: taskIncidents.id })
            .from(taskIncidents)
            .where(
              and(
                eq(taskIncidents.taskId, cronTaskExecutions.taskId),
                sql`${taskIncidents.createdAt} BETWEEN ${cronTaskExecutions.startedAt} AND ${cronTaskExecutions.completedAt}`,
              ),
            ),
        ),
        notExists(
          db
            .select({ id: chatMessages.id })
            .from(chatMessages)
            .where(
              and(
                sql`${chatMessages.threadId}::text = ${cronTaskExecutions.result}->>'threadId'`,
                eq(chatMessages.role, ChatMessageRole.ERROR),
              ),
            ),
        ),
      ),
    )
    .orderBy(desc(cronTaskExecutions.startedAt))
    .limit(2);
}

/** Did the person write or change anything between a run and `until`? */
async function hasInput(
  userId: string,
  since: Pick<FinishedRun, "startedAt" | "completedAt">,
  until: Date,
): Promise<boolean> {
  const [message] = await db
    .select({ id: chatMessages.id })
    .from(chatMessages)
    .innerJoin(chatThreads, eq(chatThreads.id, chatMessages.threadId))
    .where(
      and(
        eq(chatThreads.userId, userId),
        eq(chatMessages.role, ChatMessageRole.USER),
        gt(chatMessages.createdAt, since.startedAt),
        lte(chatMessages.createdAt, until),
        // The first message of a background chat is the order of a run. What
        // the person answers there is new.
        or(
          ne(chatThreads.rootFolderId, DefaultFolderId.BACKGROUND),
          isNotNull(chatMessages.parentId),
        ),
      ),
    )
    .limit(1);
  if (message) {
    return true;
  }
  // Also what a connected app or another instance wrote: no chat here shows it.
  const [file] = await db
    .select({ id: cortexNodeRevisions.id })
    .from(cortexNodeRevisions)
    .where(
      and(
        eq(cortexNodeRevisions.userId, userId),
        gt(cortexNodeRevisions.createdAt, since.startedAt),
        lte(cortexNodeRevisions.createdAt, until),
        or(
          isNull(cortexNodeRevisions.source),
          ne(cortexNodeRevisions.source, CortexRevisionSource.BACKGROUND),
        ),
        // Until 2026-12-27 a run's own changes carried the source of a chat.
        not(
          and(
            eq(cortexNodeRevisions.source, CortexRevisionSource.AI),
            lt(
              cortexNodeRevisions.createdAt,
              since.completedAt ?? since.startedAt,
            ),
          ) ?? sql`false`,
        ),
      ),
    )
    .limit(1);
  return file !== undefined;
}
