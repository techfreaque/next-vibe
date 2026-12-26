/**
 * What earlier, failed attempts at the same prompt already did.
 *
 * Retry sends the prompt again as a sibling of the failed attempt, so the
 * model's history starts before that attempt and shows none of its tool calls.
 * Prod 2026-12-21 01:47-01:54 (T-187 to T-191): each run filed the user's
 * report, the provider then refused the closing answer, and each of four
 * retries filed the same report again. Calls that took effect stay in effect
 * when their turn fails, so the new attempt is told about them.
 */

import "server-only";

import { sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import { z } from "zod";

import { ChatMessageRole } from "../../../chat/enum";

/** Newest calls listed; a long failed run keeps the ones nearest its end. */
const MAX_LISTED_CALLS = 20;
/** Enough to recognise a call; its result is not repeated. */
const MAX_ARGS_CHARS = 400;

const completedCallSchema = z.object({ tool: z.string(), args: z.string() });
export type CompletedCall = z.infer<typeof completedCallSchema>;

/**
 * Completed tool calls of the attempts at this prompt that ended in an error,
 * oldest first. An attempt that ended with an answer is left out: retrying it
 * asks for the work to be done again.
 */
export async function fetchFailedAttemptCalls(params: {
  threadId: string;
  parentMessageId: string | null;
  content: string;
  /** The new attempt's own row, already stored next to the failed ones. */
  userMessageId: string | null;
}): Promise<CompletedCall[]> {
  const { threadId, parentMessageId, content, userMessageId } = params;
  const result = await db.execute(sql`
    WITH RECURSIVE attempt AS (
      SELECT id, id AS root_id, role, metadata, created_at
      FROM chat_messages
      WHERE thread_id = ${threadId}::uuid
        AND parent_id IS NOT DISTINCT FROM ${parentMessageId}::uuid
        AND role = ${ChatMessageRole.USER}
        AND content = ${content}
        AND id IS DISTINCT FROM ${userMessageId}::uuid
      UNION
      SELECT m.id, a.root_id, m.role, m.metadata, m.created_at
      FROM chat_messages m
      JOIN attempt a ON m.parent_id = a.id
      WHERE m.thread_id = ${threadId}::uuid
        AND m.role <> ${ChatMessageRole.USER}
    ), calls AS (
      SELECT created_at, metadata->'toolCall' AS call
      FROM attempt
      WHERE role = ${ChatMessageRole.TOOL}
        AND metadata->'toolCall'->>'status' = 'completed'
        AND metadata->'toolCall'->>'error' IS NULL
        AND metadata->'toolCall'->'result'->>'success' IS DISTINCT FROM 'false'
        AND root_id IN (
          SELECT root_id FROM attempt WHERE role = ${ChatMessageRole.ERROR}
        )
      ORDER BY created_at DESC
      LIMIT ${MAX_LISTED_CALLS}
    )
    SELECT COALESCE(call->'args'->>'toolName', call->>'toolName') AS tool,
           LEFT(COALESCE(
             CASE WHEN call->'args' ? 'toolName'
               THEN call->'args'->'input' ELSE call->'args' END,
             '{}'::jsonb)::text, ${MAX_ARGS_CHARS}) AS args
    FROM calls
    ORDER BY created_at
  `);
  return z.array(completedCallSchema).parse(result.rows);
}

/** The system note for the new attempt, or null when nothing took effect. */
export function failedAttemptNote(
  calls: readonly CompletedCall[],
): string | null {
  if (calls.length === 0) {
    return null;
  }
  return [
    "The user is retrying this message because an earlier attempt failed before it could answer. These tool calls of the earlier attempt completed and are still in effect:",
    ...calls.map(({ tool, args }) => `- ${tool} ${args}`),
    "Do not repeat a call that sent, submitted, created, changed or bought something: tell the user it is already done. Read again whatever you need.",
  ].join("\n");
}
