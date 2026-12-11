import "server-only";

import { type SQL, sql } from "drizzle-orm";
import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";

import { chatMessages } from "../db";
import { VIDEO_TOOL_RESULT_NAMES } from "./tool-media-result";

/** Result keys that make a stored tool result a finished media file. */
const MEDIA_RESULT_KEYS = ["imageUrl", "videoUrl", "audioUrl", "response"];

/**
 * Index-backed candidate rows for `storedMediaResultFilter`: tool rows with a
 * stored result whose tool is one of `names` or execute-tool. Matches the
 * partial index `chat_messages_thread_tool_call_idx` (thread_id, trimmed tool
 * name), so the planner walks only the media calls of the caller's threads
 * instead of evaluating the jsonb result filter on every tool row of every
 * account (25 s on prod, holding pool connections). Put it at the top level
 * of the WHERE clause, next to the thread filter.
 */
export function storedMediaCallCandidates(names: readonly string[]): SQL {
  const call = sql`${chatMessages.metadata}->'toolCall'`;
  const nameList = sql.join(
    [...new Set([...names, EXECUTE_TOOL_ALIAS])].map((name) => sql`${name}`),
    sql`, `,
  );
  return sql`(${chatMessages.role} = 'tool'
    AND (${call}->'result') IS NOT NULL
    AND TRIM(${call}->>'toolName') IN (${nameList}))`;
}

/**
 * Completed results of the named tools, called directly or through
 * execute-tool (`args.toolName`, output under `result.result`; a deferred
 * completion stores it in `result`). Dispatch acknowledgments, failed,
 * pending and deleted results never match. SQL twin of
 * `unwrapExecutedToolCall` + `readStoredChatMediaResult`.
 */
export function storedMediaResultFilter(
  names: readonly string[],
  resultKeys: readonly string[] = MEDIA_RESULT_KEYS,
): SQL {
  const call = sql`${chatMessages.metadata}->'toolCall'`;
  const outer = sql`(${call}->'result')`;
  const direct = sql`TRIM(${call}->>'toolName')`;
  const wrapped = sql`${direct} = ${EXECUTE_TOOL_ALIAS}`;
  const result = sql`(CASE WHEN ${wrapped} AND jsonb_typeof(${outer}->'result') = 'object' THEN ${outer}->'result' ELSE ${outer} END)`;
  const nameList = sql.join(
    names.map((name) => sql`${name}`),
    sql`, `,
  );
  const keyList = sql.join(
    resultKeys.map((key) => sql`${key}`),
    sql`, `,
  );
  return sql`(
    (${direct} IN (${nameList}) OR (${wrapped} AND TRIM(${call}->'args'->>'toolName') IN (${nameList})))
    AND ${call}->>'status' IS DISTINCT FROM 'failed'
    AND ${call}->>'status' IS DISTINCT FROM 'pending'
    AND ${call}->>'error' IS NULL
    AND ${outer}->>'mediaDeleted' IS DISTINCT FROM 'true'
    AND ${result}->>'mediaDeleted' IS DISTINCT FROM 'true'
    AND jsonb_typeof(${result}) = 'object'
    AND ${result} ?| array[${keyList}]::text[]
  )`;
}

/** Match completed video payloads, excluding execute-tool dispatch acknowledgments. */
export function storedVideoResultFilter(): SQL {
  const call = sql`${chatMessages.metadata}->'toolCall'`;
  const outer = sql`(${call}->'result')`;
  const direct = sql`TRIM(${call}->>'toolName')`;
  const wrapped = sql`${direct} = ${EXECUTE_TOOL_ALIAS}`;
  const result = sql`(CASE WHEN ${wrapped} AND jsonb_typeof(${outer}->'result') = 'object' THEN ${outer}->'result' ELSE ${outer} END)`;
  return sql`(
    ${storedMediaResultFilter(VIDEO_TOOL_RESULT_NAMES, ["videoUrl", "file", "url"])}
    AND COALESCE(${result}->>'videoUrl', ${result}->>'file', ${result}->>'url', '') <> ''
  )`;
}
