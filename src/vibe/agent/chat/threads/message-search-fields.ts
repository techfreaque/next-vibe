import { type SQL, sql } from "drizzle-orm";

import { chatMessages, messageSearchVector } from "../db";
import { ChatMessageRole } from "../enum";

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
    THEN to_tsvector('english', ${toolText}) ELSE ''::tsvector END`;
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
