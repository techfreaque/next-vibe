/**
 * What another server needs to go on with a turn when the one that writes it
 * is gone. Kept in the metadata of the rows the turn writes anyway:
 *
 * - `turnRun` on the message the turn starts from: which run answers it, with
 *   which settings, and how often the turn already lost its server. It is there
 *   only when every setting of the turn can be restored from it, so it is also
 *   the permit to continue.
 * - `answerRun` on each assistant row: the run that writes it. With
 *   `stepCreditCost` beside it the row is a receipt: its model step is finished.
 *
 * The run id moves with the thread's claim, in one transaction. A server that
 * comes back finds its id gone from both and can write neither text nor charge.
 */

import "server-only";

import { and, eq, type SQL, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { DbTransaction } from "next-vibe/database/utils/repository-helpers";
import { z } from "zod";

import { chatMessages, chatThreads } from "../../../chat/db";
import { ApiProvider } from "../../../models/models";
import { ChatModelId } from "../../models";

const turnRecordSchema = z.object({
  runId: z.string(),
  /** Rows of the turn are never older than this. */
  startedAt: z.coerce.date(),
  model: z.enum(ChatModelId),
  skill: z.string(),
  favoriteId: z.string().optional(),
  /** Who pays; null for a guest. */
  userId: z.string().nullable(),
  stepLimit: z.number(),
  creditLimit: z.number(),
  /** Servers this turn lost so far. */
  takeovers: z.number(),
  /** The runs that wrote it before: they write and charge nothing any more. */
  lostRunIds: z.array(z.string()),
  /** A server that shut down gave the turn away then. */
  handedOverAt: z.coerce.date().optional(),
});
export type TurnRecord = z.infer<typeof turnRecordSchema>;

const answerRunSchema = z.object({
  runId: z.string(),
  apiProvider: z.enum(ApiProvider).optional(),
});
export type AnswerRun = z.infer<typeof answerRunSchema>;

/** The answer a run goes on with: `content` is what its reader keeps. */
export interface UnfinishedAnswer {
  messageId: string;
  parentId: string | null;
  content: string;
}

/** A recorded turn books under its run's id, so nobody books it twice. */
export interface RecordedCharge {
  id: string;
  threadId: string;
  attemptedSince: Date;
}

export async function recordTurn(
  threadId: string,
  messageId: string,
  record: TurnRecord,
): Promise<void> {
  await db
    .update(chatMessages)
    .set({
      metadata: sql`coalesce(${chatMessages.metadata}, '{}'::jsonb) || ${JSON.stringify({ turnRun: record })}::jsonb`,
    })
    .where(
      and(eq(chatMessages.id, messageId), eq(chatMessages.threadId, threadId)),
    );
}

/** Whether the claim of a thread row was given away and nobody took it yet. */
export function isHandedOver(): SQL<boolean> {
  return sql<boolean>`EXISTS (
    SELECT 1 FROM ${chatMessages}
    WHERE ${chatMessages.threadId} = ${chatThreads.id}
      AND ${chatMessages.metadata}->'turnRun'->>'runId' = ${chatThreads.streamingRunId}
      AND (${chatMessages.metadata}->'turnRun'->>'handedOverAt')::timestamptz AT TIME ZONE 'UTC'
        > ${chatThreads.streamingHeartbeatAt}
  )`;
}

/** Hand the record to the run that takes the claim, in the claim's transaction. */
export async function moveTurnRecord(
  tx: DbTransaction,
  params: {
    threadId: string;
    fromRunId: string;
    toRunId: string;
    /**
     * A server that shuts down gives the turn away: whoever takes it next did
     * not find it lost, so it does not count.
     */
    handsOver?: boolean;
  },
): Promise<{ messageId: string; record: TurnRecord } | null> {
  const { threadId, fromRunId, toRunId, handsOver = false } = params;
  const change = {
    runId: toRunId,
    ...(handsOver && { handedOverAt: new Date() }),
  };
  const [moved] = await tx
    .update(chatMessages)
    .set({
      metadata: sql`jsonb_set(${chatMessages.metadata}, '{turnRun}', ${chatMessages.metadata}->'turnRun'
        || ${JSON.stringify(change)}::jsonb
        || jsonb_build_object('takeovers', (${chatMessages.metadata}->'turnRun'->>'takeovers')::int + ${handsOver ? -1 : 1}::int,
          'lostRunIds', ${chatMessages.metadata}->'turnRun'->'lostRunIds' || to_jsonb(${fromRunId}::text)))`,
    })
    .where(
      and(
        eq(chatMessages.threadId, threadId),
        sql`${chatMessages.metadata}->'turnRun'->>'runId' = ${fromRunId}`,
      ),
    )
    .returning({
      id: chatMessages.id,
      record: sql<string>`(${chatMessages.metadata}->'turnRun')::text`,
    });
  const record = moved && turnRecordSchema.safeParse(JSON.parse(moved.record));
  return record?.success ? { messageId: moved.id, record: record.data } : null;
}

/** Another run goes on with this one's answer, and settles what it finished. */
export async function wasTakenOver(
  threadId: string,
  runId: string,
): Promise<boolean> {
  const [row] = await db
    .select({ id: chatMessages.id })
    .from(chatMessages)
    .where(
      and(
        eq(chatMessages.threadId, threadId),
        sql`${chatMessages.metadata}->'turnRun'->'lostRunIds' @> ${JSON.stringify([runId])}::jsonb`,
      ),
    )
    .limit(1);
  return row !== undefined;
}

export function parseAnswerRun(raw: string | null): AnswerRun | null {
  const parsed = raw && answerRunSchema.safeParse(JSON.parse(raw));
  return parsed && parsed.success ? parsed.data : null;
}

/** False once another run took the row over; every row without an owner is free. */
export function writesAnswerRow(runId: string): SQL {
  return sql`coalesce(${chatMessages.metadata}->'answerRun'->>'runId', ${runId}) = ${runId}`;
}
