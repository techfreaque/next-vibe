/**
 * Does the conversation so far hold a picture the model is meant to see?
 *
 * One model can have routes with and without picture input. A follow-up
 * question brings no new attachment, so the cheapest text-only route took it
 * and the model answered from a description of the picture it had seen one
 * turn earlier (Atlas 2026-12-27).
 */
import "server-only";

import { sql } from "drizzle-orm";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { type ChatMessage, chatMessages } from "../../../chat/db";

type HistoryRow = Pick<ChatMessage, "metadata">;

/** Rows oldest first. Pictures before the last summary are not sent again. */
export function rowsHoldPicture(rows: readonly HistoryRow[]): boolean {
  const summary = rows.findLastIndex(
    (row) => row.metadata?.isCompacting === true,
  );
  return rows
    .slice(summary + 1)
    .some((row) =>
      row.metadata?.attachments?.some((file) =>
        file.mimeType.startsWith("image/"),
      ),
    );
}

export async function historyHoldsPicture(params: {
  /** Incognito: the browser sends the conversation along. */
  messageHistory: readonly HistoryRow[] | null | undefined;
  threadId: string | null | undefined;
  parentMessageId: string | null | undefined;
  logger: EndpointLogger;
}): Promise<boolean> {
  const { messageHistory, threadId, parentMessageId, logger } = params;
  if (messageHistory?.length) {
    return rowsHoldPicture(messageHistory);
  }
  if (!threadId || !parentMessageId) {
    return false;
  }
  try {
    // Only the branch this turn continues, up to its last summary.
    const { rows } = await db.execute<{ found: boolean }>(sql`
      WITH RECURSIVE branch AS (
        SELECT id, parent_id, metadata, ARRAY[id] AS visited
        FROM ${chatMessages}
        WHERE id = ${parentMessageId} AND thread_id = ${threadId}
        UNION ALL
        SELECT m.id, m.parent_id, m.metadata, b.visited || m.id
        FROM ${chatMessages} m
        JOIN branch b ON m.id = b.parent_id
        WHERE m.thread_id = ${threadId}
          AND NOT m.id = ANY(b.visited)
          AND (b.metadata->>'isCompacting') IS DISTINCT FROM 'true'
      )
      SELECT EXISTS (
        SELECT 1 FROM branch
        WHERE (metadata->>'isCompacting') IS DISTINCT FROM 'true'
          AND jsonb_path_exists(
            metadata,
            '$.attachments[*].mimeType ? (@ starts with "image/")'
          )
      ) AS found
    `);
    return rows[0]?.found === true;
  } catch (error) {
    logger.error(
      "[Setup] Could not look for pictures in the conversation",
      parseError(error),
    );
    return false;
  }
}
