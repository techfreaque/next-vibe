/**
 * The start of a waiting message, from the moment it takes the thread until its
 * run is accepted.
 *
 *   waiting --takeNextQueued--> starting --accepted--> its run answers it
 *      ^                           |
 *      |                           +--refused--> the reason is stored below it
 *      +------the process died-----+
 *
 * While it starts, the row keeps everything the start needs (`queuedSettings`)
 * and names the run that holds the thread for it (`startingRunId`). That run's
 * claim and heartbeat are the lease: when the stale-run reaper takes over the
 * claim of a dead process, the message waits again. A start therefore ends in
 * exactly one of three ways, whatever stopped it, and never in silence.
 *
 * 2026-12-27: a message was taken and its run refused 0.2 s later by the free
 * allowance. The reason went out as a live event only, so nothing in the chat
 * said why no answer came, and the next send named the card nobody had stored.
 */

import "server-only";

import { and, eq, sql } from "drizzle-orm";
import type { ErrorResponseType } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { chatMessages } from "../../../chat/db";
import type { AiStreamPostRequestOutput } from "../../stream/definition";
import { emitSetupError } from "../errors/errors";

/** The message a run answers that was taken from the queue. */
export interface QueuedStart {
  messageId: string;
  runId: string;
}

/**
 * A start whose process died runs once more. A second death shows the
 * interrupted card instead: the message itself may be what kills the process.
 */
const MAX_START_ATTEMPTS = 2;

const startOf = (runId: string): ReturnType<typeof sql> =>
  sql`${chatMessages.metadata}->>'startingRunId' = ${runId}`;

/** The start is over: its run was accepted, or the person was told why not. */
export async function endQueuedStart(start: QueuedStart): Promise<void> {
  await db
    .update(chatMessages)
    .set({
      metadata: sql`${chatMessages.metadata} - 'queuedSettings' - 'startingRunId' - 'startAttempts'`,
    })
    .where(and(eq(chatMessages.id, start.messageId), startOf(start.runId)));
}

/**
 * The run was refused or failed before it was accepted. Nobody waits for an
 * HTTP answer here, so the reason is stored below the message for everyone who
 * opens the chat. `expected`: the person stopped the start, or an edit or retry
 * of theirs took the thread.
 */
export async function refuseQueuedStart(params: {
  start: QueuedStart;
  failure: ErrorResponseType;
  data: AiStreamPostRequestOutput;
  user: JwtPayloadType;
  logger: EndpointLogger;
}): Promise<void> {
  const { start, failure, data, user, logger } = params;
  if (!failure.expected) {
    await emitSetupError({
      setupResult: failure,
      data,
      user,
      logger,
      acceptedTip: start.messageId,
    });
  }
  await endQueuedStart(start);
}

/**
 * The process that was starting a message died: the message waits again. Not
 * when something was already written below it, which is a cut-off answer.
 */
export async function requeueDeadStart(
  threadId: string,
  deadRunId: string,
): Promise<string | null> {
  const [requeued] = await db
    .update(chatMessages)
    .set({
      metadata: sql`(${chatMessages.metadata} - 'startingRunId') || '{"isQueued":true}'::jsonb`,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(chatMessages.threadId, threadId),
        startOf(deadRunId),
        sql`coalesce((${chatMessages.metadata}->>'startAttempts')::int, 1) < ${MAX_START_ATTEMPTS}`,
        sql`NOT EXISTS (SELECT 1 FROM chat_messages reply WHERE reply.parent_id = ${chatMessages.id}
          AND reply.metadata->>'isQueued' IS DISTINCT FROM 'true')`,
      ),
    )
    .returning({ id: chatMessages.id });
  return requeued?.id ?? null;
}
