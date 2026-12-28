import "server-only";

/**
 * Searches Virtual Mount
 * Exposes past web search results as markdown files at /searches/<YYYY-MM>/<query-slug>-<messageId>.md
 * Reconstructed from the chat messages that hold a web search, called by its
 * own name or through execute-tool
 */
import { and, eq, inArray, ne, or, type SQL, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";
import { z } from "zod";

import { chatMessages, chatThreads } from "../../chat/db";
import { unwrapExecutedToolCall } from "../../chat/storage/tool-media-result";
import { storedMediaCallCandidates } from "../../chat/storage/video-result-filter";
import { newestMessagesFirst } from "./newest-first";
import type {
  LiveMountIndex,
  VirtualListEntry,
  VirtualReadResult,
} from "./resolver";
import { originChat } from "./threads";

interface SearchResult {
  title: string;
  url: string;
  snippet: string;
  age?: string;
  source?: string;
}

const searchCallSchema = z.object({
  args: z.object({ query: z.string().min(1) }),
  result: z.object({
    usedProvider: z.string().optional(),
    output: z.string().optional(),
    results: z
      .array(
        z.object({
          title: z.string(),
          url: z.string(),
          snippet: z.string(),
          age: z.string().optional(),
          source: z.string().optional(),
        }),
      )
      .optional(),
  }),
});

interface SearchRow {
  messageId: string;
  query: string;
  provider: string;
  output: string | undefined;
  results: SearchResult[];
  threadId: string;
  threadTitle: string;
  rootFolderId: string;
  searchedAt: Date;
}

/**
 * Slugify a string for use as a path segment
 */
function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .replaceAll(/[^a-z0-9]+/g, "-")
      .replaceAll(/^-|-$/g, "")
      .slice(0, 60) || "search"
  );
}

/**
 * Format a date as YYYY-MM for month folder organization
 */
function toMonthFolder(date: Date): string {
  return date.toISOString().slice(0, 7);
}

/**
 * Search tool names - covers all variants used across providers and API versions
 */
const SEARCH_TOOL_NAMES = [
  "web-search",
  "brave-search",
  "kagi-search",
  "mojeek-search",
  "yep-search",
  "agent_brave-search_GET",
  "v1_core_agent_brave-search_GET",
] as const;

/** The indexed tool name in chat_messages_thread_tool_call_idx. */
const TOOL_NAME = sql`TRIM(${chatMessages.metadata}->'toolCall'->>'toolName')`;

/** Newest search messages one listing reads. */
const SEARCH_SCAN_LIMIT = 500;

/**
 * Load all web search tool calls for a user
 */
async function loadUserSearches(
  userId: string,
  /** Only the searches of these messages. */
  ids?: readonly string[],
): Promise<{ searches: SearchRow[]; complete: boolean }> {
  const rows = await db
    .select({
      messageId: chatMessages.id,
      metadata: chatMessages.metadata,
      createdAt: chatMessages.createdAt,
      threadId: chatMessages.threadId,
      threadTitle: chatThreads.title,
      rootFolderId: chatThreads.rootFolderId,
    })
    .from(chatMessages)
    .innerJoin(chatThreads, eq(chatMessages.threadId, chatThreads.id))
    .where(
      and(
        chatSearches(userId),
        ids ? inArray(chatMessages.id, [...ids]) : undefined,
      ),
    )
    .orderBy(newestMessagesFirst())
    .limit(SEARCH_SCAN_LIMIT);

  const searches: SearchRow[] = [];

  for (const row of rows) {
    const stored = row.metadata?.toolCall;
    const call = stored
      ? searchCallSchema.safeParse(unwrapExecutedToolCall(stored)).data
      : undefined;
    if (!call) {
      continue;
    }
    const {
      args: { query },
      result,
    } = call;

    searches.push({
      messageId: row.messageId,
      query,
      provider: result.usedProvider ?? "unknown",
      output: result.output,
      results: result.results ?? [],
      threadId: row.threadId,
      threadTitle: row.threadTitle ?? "Untitled",
      rootFolderId: row.rootFolderId,
      searchedAt: row.createdAt,
    });
  }

  return { searches, complete: rows.length < SEARCH_SCAN_LIMIT };
}

/**
 * Read a search result file rendered as markdown.
 * Path: /searches/<YYYY-MM>/<query-slug>-<messageId>.md
 */
export async function readSearchPath(
  userId: string,
  path: string,
): Promise<VirtualReadResult | null> {
  const segments = path.split("/").filter(Boolean);
  // searches / YYYY-MM / query-slug-messageId.md
  if (segments.length < 3) {
    return null;
  }

  const monthSegment = segments[1];
  const filenameSegment = segments[2];
  if (!monthSegment || !filenameSegment) {
    return null;
  }

  // Validate month format YYYY-MM
  if (!/^\d{4}-\d{2}$/.test(monthSegment)) {
    return null;
  }

  // Extract message ID from filename (UUID before optional .md extension)
  const filenameBase = filenameSegment.replace(/\.md$/i, "");
  const uuidMatch = filenameBase.match(
    /([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i,
  );
  if (!uuidMatch) {
    return null;
  }
  const messageId = uuidMatch[1];

  const {
    searches: [search],
  } = await loadUserSearches(userId, [messageId]);
  if (!search) {
    return null;
  }

  const { truncateContent } = await import("../_shared/text-utils");

  const frontmatterLines = [
    "---",
    `query: "${search.query.replaceAll('"', '\\"')}"`,
    `provider: "${search.provider}"`,
    `threadId: "${search.threadId}"`,
    `threadTitle: "${search.threadTitle.replaceAll('"', '\\"')}"`,
    `searchedAt: "${search.searchedAt.toISOString()}"`,
    `resultCount: ${search.results.length}`,
    "---",
  ];

  const contentLines: string[] = [
    frontmatterLines.join("\n"),
    "",
    `# ${search.query}`,
    "",
  ];

  if (search.output) {
    contentLines.push("## AI Answer", "", search.output, "");
  }

  if (search.results.length > 0) {
    contentLines.push("## Results", "");
    for (let i = 0; i < search.results.length; i++) {
      const result = search.results[i];
      if (!result) {
        continue;
      }
      const snippet = truncateContent(result.snippet, 200);
      const meta = [result.source, result.age].filter(Boolean).join(" · ");
      contentLines.push(
        `${i + 1}. **[${result.title}](${result.url})**${meta ? ` - ${meta}` : ""}`,
        `   ${snippet}`,
        "",
      );
    }
  }

  return {
    content: contentLines.join("\n"),
    nodeType: "file",
    updatedAt: search.searchedAt.toISOString(),
    chat: originChat({
      id: search.threadId,
      title: search.threadTitle,
      rootFolderId: search.rootFolderId,
    }),
  };
}

/** Every search of the user, newest first, in month folders. */
export async function indexSearches(
  userId: string,
  ids?: readonly string[],
): Promise<LiveMountIndex> {
  const { searches, complete } = await loadUserSearches(userId, ids);
  const months = new Map<string, VirtualListEntry>();
  const files: VirtualListEntry[] = [];
  for (const search of searches) {
    const month = toMonthFolder(search.searchedAt);
    const updatedAt = search.searchedAt.toISOString();
    if (!months.has(month)) {
      months.set(month, {
        name: month,
        path: `/searches/${month}`,
        nodeType: "dir",
        size: null,
        updatedAt,
      });
    }
    const slug = `${slugify(search.query)}-${search.messageId}`;
    files.push({
      name: `${slug}.md`,
      title: search.query,
      path: `/searches/${month}/${slug}.md`,
      nodeType: "file",
      size: null,
      updatedAt,
    });
  }
  return { entries: [...months.values(), ...files], complete };
}

/** The messages of a user that hold a web search. */
export function chatSearches(userId: string): SQL | undefined {
  return and(
    eq(chatThreads.userId, userId),
    storedMediaCallCandidates(SEARCH_TOOL_NAMES),
    or(
      ne(TOOL_NAME, EXECUTE_TOOL_ALIAS),
      inArray(
        sql`TRIM(${chatMessages.metadata}->'toolCall'->'args'->>'toolName')`,
        SEARCH_TOOL_NAMES,
      ),
    ),
  );
}

export function searchExistsExpression(userId: string): SQL {
  const query = db
    .select({ found: sql`1` })
    .from(chatMessages)
    .innerJoin(chatThreads, eq(chatMessages.threadId, chatThreads.id))
    .where(chatSearches(userId))
    .limit(1);
  return sql`EXISTS (${query})`;
}
