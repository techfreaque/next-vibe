import "server-only";

import { and, asc, eq, gt, ne, sql } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { chatMessages, chatThreads } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import { indexThreadUploadText, newUploadTextRun } from "./repository";

const THREAD_PAGE_SIZE = 100;

/** Counts each thread's eligible uploads or reads a bounded batch of old files.
 * Reruns skip existing index rows, including successfully parsed empty files. */
export async function backfillUploadText(
  {
    dryRun,
    maxFiles,
    maxInputBytes,
    userId,
    afterThread,
  }: {
    dryRun: boolean;
    maxFiles: number;
    maxInputBytes: number;
    userId?: string;
    afterThread?: string;
  },
  logger: EndpointLogger,
): Promise<
  ReturnType<typeof newUploadTextRun> & {
    threads: number;
    afterThread: string | null;
  }
> {
  const run = newUploadTextRun(dryRun);
  let threads = 0;
  let cursor = afterThread ?? null;
  for (;;) {
    const batch = await db
      .select({
        id: chatThreads.id,
        userId: chatThreads.userId,
      })
      .from(chatThreads)
      .where(
        and(
          cursor ? gt(chatThreads.id, cursor) : undefined,
          userId ? eq(chatThreads.userId, userId) : undefined,
          ne(chatThreads.rootFolderId, DefaultFolderId.INCOGNITO),
          sql`${chatThreads.userId} IS NOT NULL AND EXISTS (
        SELECT 1 FROM ${chatMessages}
        WHERE ${chatMessages.threadId} = ${chatThreads.id}
          AND ${chatMessages.role} = ${ChatMessageRole.USER}
          AND ${chatMessages.metadata} IS NOT NULL
          AND jsonb_typeof(${chatMessages.metadata}->'attachments') = 'array'
          AND ${chatMessages.metadata}->'attachments' <> '[]'::jsonb
      )`,
        ),
      )
      .orderBy(asc(chatThreads.id))
      .limit(THREAD_PAGE_SIZE);
    if (batch.length === 0) {
      return { ...run, threads, afterThread: null };
    }
    for (const thread of batch) {
      if (thread.userId) {
        await indexThreadUploadText(
          {
            userId: thread.userId,
            threadId: thread.id,
            run,
            budget: { maxFiles, maxInputBytes },
            trigger: "backfill",
          },
          logger,
        );
      }
      if (run.limitReached) {
        return { ...run, threads, afterThread: cursor };
      }
      cursor = thread.id;
      threads++;
    }
  }
}
