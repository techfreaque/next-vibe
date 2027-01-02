import { type SQL, sql } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { searchedText } from "next-vibe/database/search-text";
import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";

import { chatMessages, type chatThreads, messageSearchVector } from "../db";
import { ChatMessageRole } from "../enum";
import { TOOLS_OPEN_IN_PUBLIC_CHAT } from "../public-tools";

const SNIPPET_LENGTH = 2_000;

export function messageSearchFields(
  query: string,
  searchQuery: SQL,
): {
  matching: SQL;
  rank: SQL<number>;
  content: SQL<string | null>;
  headline: SQL<string>;
} {
  const textVector = messageSearchVector(chatMessages);
  const tool = sql`${chatMessages.metadata}->'toolCall'`;
  const result = sql`(${tool}->>'result')`;
  const name = sql`(${tool}->>'toolName')`;
  const isToolResult = sql`${chatMessages.role} = ${ChatMessageRole.TOOL} AND ${result} IS NOT NULL`;
  const toolText = sql`concat_ws(' ', ${name}, ${result})`;
  const toolVector = sql`CASE WHEN ${isToolResult}
    THEN to_tsvector('english', ${searchedText(toolText)}) ELSE ''::tsvector END`;
  const mediaUrl = sql`COALESCE(
    ${tool}->'result'->>'imageUrl',
    ${tool}->'result'->>'videoUrl',
    ${tool}->'result'->>'audioUrl',
    ${tool}->'result'->'result'->>'imageUrl',
    ${tool}->'result'->'result'->>'videoUrl',
    ${tool}->'result'->'result'->>'audioUrl'
  )`;
  // Full-text search handles words and tool names. Exact URL searches also
  // match portable paths and opaque CDN filenames with punctuation.
  const mediaMatch = /^(?:https?:\/\/|\/)/iu.test(query.trim())
    ? sql`OR (${isToolResult} AND strpos(${result}, ${query.trim()}) > 0)`
    : sql.empty();
  const options = "MaxWords=40, MinWords=12, MaxFragments=2";
  const content = sql<string | null>`left(
    CASE WHEN ${isToolResult} THEN concat_ws(' ', left(${name}, 128), ${mediaUrl}, ${result})
      ELSE ${chatMessages.content} END,
    ${SNIPPET_LENGTH}
  )`;

  return {
    matching: sql`(${textVector} @@ ${searchQuery} OR (${toolVector}) @@ ${searchQuery} ${mediaMatch})`,
    rank: sql<number>`greatest(ts_rank(${textVector}, ${searchQuery}), ts_rank(${toolVector}, ${searchQuery}))`,
    content,
    headline: sql<string>`left(
      CASE WHEN ${isToolResult} THEN
        concat_ws(' ', left(${name}, 128), ${mediaUrl}, ts_headline('english', ${result}, ${searchQuery}, ${options}))
      ELSE ts_headline('english', coalesce(${chatMessages.content}, ''), ${searchQuery}, ${options})
      END,
      ${SNIPPET_LENGTH}
    )`,
  };
}

/**
 * What a search may find in a public or shared thread: no credit refusal of
 * another person, and nothing of a tool call another person ran unless the
 * tool is open there. Decided before ranking and counting, so that not even
 * the number of results tells what such a row holds.
 */
export function rowsVisibleInSearch(
  rootFolder: DefaultFolderId | typeof chatThreads.rootFolderId,
  viewerId: string,
): SQL {
  const { errorCode, errorKey } = ErrorResponseTypes.PAYMENT_REQUIRED;
  const status = String(errorCode);
  const serializedStatus = `"errorCode"[[:space:]]*:[[:space:]]*${status}([^0-9]|$)`;
  const call = sql`${chatMessages.metadata}->'toolCall'`;
  const calledName = sql`CASE WHEN ${call}->>'toolName' = ${EXECUTE_TOOL_ALIAS}
    THEN ${call}->'args'->>'toolName' ELSE ${call}->>'toolName' END`;
  const openTools = sql.join(
    [...TOOLS_OPEN_IN_PUBLIC_CHAT].map((name) => sql`${name}`),
    sql`, `,
  );
  return sql`NOT (
    ${rootFolder} IN (${DefaultFolderId.PUBLIC}, ${DefaultFolderId.SHARED})
    AND ${chatMessages.role} = ${ChatMessageRole.TOOL}
    AND ${chatMessages.authorId} <> ${viewerId}
    AND (${call}->'native' IS NOT NULL OR coalesce(${calledName}, '') NOT IN (${openTools}))
  ) AND NOT (
    ${rootFolder} IN (${DefaultFolderId.PUBLIC}, ${DefaultFolderId.SHARED})
    AND ${chatMessages.role} = ${ChatMessageRole.ERROR}
    AND ${chatMessages.authorId} IS DISTINCT FROM ${viewerId}
    AND (
      coalesce(${chatMessages.errorCode}, '') = ${status}
      OR coalesce(${chatMessages.errorType}, '') = ${status}
      OR coalesce(${chatMessages.metadata}->'streamError'->>'status', '') = ${status}
      OR coalesce(${chatMessages.metadata}->'streamError'->>'key', '') = ${errorKey}
      OR coalesce(${chatMessages.content}, '') ~ ${serializedStatus}
    )
  )`;
}
