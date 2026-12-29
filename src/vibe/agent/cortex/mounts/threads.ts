import "server-only";

/**
 * Threads Virtual Mount
 * Renders chat threads as markdown files at /threads/<rootFolder>/<folder>/<thread>.md
 */
import { and, count as drizzleCount, desc, eq, ne, sql } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";

import {
  CHAT_MESSAGE_COLUMNS,
  chatFolders,
  type ChatMessage,
  chatMessages,
  chatThreads,
  threadSearchVector,
} from "../../chat/db";
import { ChatMessageRole } from "../../chat/enum";
import { standardFolderName } from "../../chat/folders/standard-name";
import type { LiveMountIndex, VirtualReadResult } from "./resolver";
import type { VirtualSearchHit } from "./tasks";

const ROOT_FOLDERS: readonly DefaultFolderId[] = [
  DefaultFolderId.PRIVATE,
  DefaultFolderId.SHARED,
  DefaultFolderId.PUBLIC,
  DefaultFolderId.BACKGROUND,
];

/**
 * Slugify a thread title for use as a filename
 */
function slugify(title: string): string {
  return (
    title
      .toLowerCase()
      .replaceAll(/[^a-z0-9]+/g, "-")
      .replaceAll(/^-|-$/g, "")
      .slice(0, 60) || "untitled"
  );
}

/** Messages a thread file shows: the newest ones. */
export const THREAD_FILE_MESSAGE_LIMIT = 100;

type ThreadFileMessage = Pick<
  ChatMessage,
  "role" | "content" | "model" | "metadata" | "createdAt"
>;

/**
 * Markdown lines for a thread file. `messages` are the newest rows, oldest
 * first; `total` is the thread's message count, so a cut is stated instead of
 * looking like the end of the thread. Empty assistant placeholders (the row
 * between sequential tool calls) are skipped: rendered, they were bare
 * headers that read as phantom turns. Error rows (a stopped generation)
 * are shown, so an interruption is visible in the log.
 */
export function renderThreadMessages(
  messages: readonly ThreadFileMessage[],
  total: number,
): string[] {
  const messageLines: string[] = [];
  const omitted = total - messages.length;
  if (omitted > 0) {
    messageLines.push(
      `\n*[${String(omitted)} earlier messages not shown. This file holds the latest ${String(messages.length)} of ${String(total)}.]*`,
    );
  }
  for (const msg of messages) {
    const timestamp = msg.createdAt
      .toISOString()
      .slice(0, 16)
      .replace("T", " ");

    if (msg.role === ChatMessageRole.USER) {
      messageLines.push(`\n**User** (${timestamp}):\n${msg.content ?? ""}`);
    } else if (msg.role === ChatMessageRole.ASSISTANT) {
      const content = msg.content ?? "";
      if (!content.trim()) {
        continue;
      }
      const model = msg.model ? ` [${msg.model}]` : "";
      messageLines.push(`\n**Assistant**${model} (${timestamp}):\n${content}`);
    } else if (msg.role === ChatMessageRole.TOOL) {
      const toolCall = msg.metadata?.toolCall;
      if (toolCall) {
        const argsStr = toolCall.args
          ? JSON.stringify(toolCall.args, null, 2)
          : "";
        const resultStr = toolCall.result
          ? typeof toolCall.result === "string"
            ? toolCall.result
            : JSON.stringify(toolCall.result, null, 2)
          : "";
        // Marked as a finished log entry: a model that reads this file and
        // sees a bare "**Tool** call + Result" block copies the shape into its
        // own reply and invents results instead of calling the tool (T-239:
        // cortex-edit "success" blocks with revision ids that never existed).
        messageLines.push(
          `\n*[Log entry, already executed at ${timestamp}. Never write a tool call or its result as text; call the tool.]* \`${toolCall.toolName ?? "unknown"}\`\nArguments:\n\`\`\`\n${argsStr}\n\`\`\`\nResult:\n\`\`\`\n${resultStr}\n\`\`\``,
        );
      }
    } else if (msg.role === ChatMessageRole.SYSTEM) {
      messageLines.push(`\n*[System]* (${timestamp}):\n${msg.content ?? ""}`);
    } else if (msg.role === ChatMessageRole.ERROR && msg.content) {
      messageLines.push(`\n*[Error]* (${timestamp}):\n${msg.content}`);
    }
  }
  return messageLines;
}

const NEXT_ENTRY = /\n(?=\*\*(?:User|Assistant)\*\*[^\n]* \(\d{4}-|\*\[)/;
const TURN = /^\*\*(?:User|Assistant)\*\*[^\n]*:\n([\s\S]*)$/;

/** What the two said to each other in a thread file: no headers, no tool log. */
export function conversationText(file: string): string {
  return file
    .split(NEXT_ENTRY)
    .flatMap((entry) => TURN.exec(entry)?.[1]?.trim() ?? [])
    .join("\n");
}

/**
 * Read a thread rendered as markdown.
 * Path formats:
 *   /threads/private/<threadId>.md
 *   /threads/private/<folderId>/<threadId>.md
 */
export async function readThreadPath(
  userId: string,
  path: string,
): Promise<VirtualReadResult | null> {
  // Extract the thread ID from the path - it's always the last segment ending in .md
  const segments = path.split("/").filter(Boolean);
  // threads / rootFolder / [folder /] threadId.md
  if (segments.length < 3) {
    return null;
  }

  const lastSegment = segments[segments.length - 1];
  if (!lastSegment) {
    return null;
  }

  // The threadId is the UUID at the END of the filename: "<slug>-<threadId>.md".
  // Anchor to the tail (before the optional .md) so a UUID embedded in the slug
  // (from a title that contained one) cannot shadow the real threadId.
  const uuidMatch = lastSegment.match(
    /([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?:\.md)?$/i,
  );

  if (!uuidMatch) {
    return null;
  }

  const threadId = uuidMatch[1];
  const thread = await db
    .select()
    .from(chatThreads)
    .where(and(eq(chatThreads.id, threadId), eq(chatThreads.userId, userId)))
    .limit(1)
    .then((rows) => rows[0]);

  if (!thread) {
    return null;
  }

  // The NEWEST messages, rendered oldest first. Ordering ascending with a
  // limit rendered the first 100 rows: on a long thread the file ended
  // hours before the latest turn (prod 2026-12-06: the log stopped at
  // 20:18 while the thread ran until 20:27, so the model "found" turns
  // missing and blamed the loop).
  const [newest, [totals]] = await Promise.all([
    db
      .select(CHAT_MESSAGE_COLUMNS)
      .from(chatMessages)
      .where(eq(chatMessages.threadId, threadId))
      .orderBy(desc(chatMessages.createdAt))
      .limit(THREAD_FILE_MESSAGE_LIMIT),
    db
      .select({ total: drizzleCount() })
      .from(chatMessages)
      .where(eq(chatMessages.threadId, threadId)),
  ]);
  const messages = newest.toReversed();

  // Build markdown
  const frontmatterLines = [
    "---",
    `threadId: "${thread.id}"`,
    `title: "${(thread.title ?? "Untitled").replaceAll('"', '\\"')}"`,
  ];

  if (thread.defaultModel) {
    frontmatterLines.push(`model: "${thread.defaultModel}"`);
  }
  if (thread.defaultSkill) {
    frontmatterLines.push(`skill: "${thread.defaultSkill}"`);
  }
  if (thread.tags && thread.tags.length > 0) {
    frontmatterLines.push(`tags: [${thread.tags.join(", ")}]`);
  }
  frontmatterLines.push(
    `status: "${thread.status}"`,
    `rootFolder: "${thread.rootFolderId}"`,
    `created: "${thread.createdAt.toISOString()}"`,
    `updated: "${thread.updatedAt.toISOString()}"`,
    "---",
  );

  const messageLines = renderThreadMessages(messages, totals?.total ?? 0);

  const content = `${frontmatterLines.join("\n")}\n${messageLines.join("\n")}`;

  return {
    content,
    nodeType: "file",
    updatedAt: thread.updatedAt.toISOString(),
  };
}

/** The /threads file name of a thread. Every writer and reader of the path uses it. */
export function threadFileName(thread: {
  id: string;
  title: string | null;
}): string {
  return `${slugify(thread.title ?? "untitled")}-${thread.id}.md`;
}

/**
 * What the search row of a thread is embedded from: title, tags and preview.
 * The messages have vectors of their own.
 */
export function buildThinThreadContent(thread: {
  title: string | null;
  rootFolderId: string;
  tags: string[] | null;
  description: string | null;
}): string {
  return [
    `# ${thread.title ?? "Untitled"}`,
    `Folder: ${thread.rootFolderId}`,
    thread.tags?.length ? `Tags: ${thread.tags.join(", ")}` : "",
    thread.description
      ? `Description: ${thread.description.slice(0, 300)}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");
}

/** The chat something in another folder comes from. Its id is what finds it. */
export function originChat(thread: {
  id: string;
  title: string | null;
  rootFolderId: string;
}): { path: string; title: string } {
  return {
    path: `/threads/${thread.rootFolderId}/${threadFileName(thread)}`,
    title: thread.title ?? "",
  };
}

/** Every chat folder and thread of the user, folders nested as in the sidebar. */
export async function indexThreads(
  userId: string,
  locale: CountryLanguage,
): Promise<LiveMountIndex> {
  const [folders, threads] = await Promise.all([
    db
      .select({
        id: chatFolders.id,
        name: chatFolders.name,
        standardKind: chatFolders.standardKind,
        useStandardName: chatFolders.useStandardName,
        parentId: chatFolders.parentId,
        rootFolderId: chatFolders.rootFolderId,
        updatedAt: chatFolders.updatedAt,
      })
      .from(chatFolders)
      .where(eq(chatFolders.userId, userId))
      .orderBy(chatFolders.sortOrder),
    db
      .select({
        id: chatThreads.id,
        title: chatThreads.title,
        folderId: chatThreads.folderId,
        rootFolderId: chatThreads.rootFolderId,
        updatedAt: chatThreads.updatedAt,
      })
      .from(chatThreads)
      .where(eq(chatThreads.userId, userId))
      .orderBy(desc(chatThreads.updatedAt)),
  ]);
  const folderById = new Map(folders.map((folder) => [folder.id, folder]));
  /** Folder ids from the root down. A missing or looping parent ends the chain. */
  const folderPath = (
    rootFolderId: string,
    folderId: string | null,
  ): string => {
    const ids: string[] = [];
    let current = folderId ? folderById.get(folderId) : undefined;
    while (current && !ids.includes(current.id)) {
      ids.unshift(current.id);
      current = current.parentId ? folderById.get(current.parentId) : undefined;
    }
    return ["/threads", rootFolderId, ...ids].join("/");
  };
  const now = new Date().toISOString();
  const roots = new Set<string>([
    ...ROOT_FOLDERS,
    ...threads.map((thread) => thread.rootFolderId),
  ]);
  return {
    entries: [
      ...[...roots].map((id) => ({
        name: id,
        path: `/threads/${id}`,
        nodeType: "dir" as const,
        size: null,
        updatedAt: now,
      })),
      ...folders.map((folder) => ({
        name: standardFolderName(folder, locale),
        path: folderPath(folder.rootFolderId, folder.id),
        nodeType: "dir" as const,
        size: null,
        updatedAt: folder.updatedAt.toISOString(),
      })),
      ...threads.map((thread) => {
        const name = threadFileName(thread);
        return {
          name,
          title: thread.title ?? undefined,
          path: `${folderPath(thread.rootFolderId, thread.folderId)}/${name}`,
          nodeType: "file" as const,
          size: null,
          updatedAt: thread.updatedAt.toISOString(),
        };
      }),
    ],
    complete: true,
  };
}

/**
 * Get thread counts by root folder
 */
export async function getThreadCounts(
  userId: string,
): Promise<{ total: number; byRoot: Record<string, number> }> {
  const rows = await db
    .select({
      rootFolderId: chatThreads.rootFolderId,
      count: drizzleCount(),
    })
    .from(chatThreads)
    .where(eq(chatThreads.userId, userId))
    .groupBy(chatThreads.rootFolderId);

  let total = 0;
  const byRoot: Record<string, number> = {};
  for (const row of rows) {
    byRoot[row.rootFolderId] = row.count;
    total += row.count;
  }

  return { total, byRoot };
}

/** Threads by the words of their title and description, best first. */
export async function searchThreads(
  userId: string,
  query: string,
  /** "/", "/threads" or one of its root folders. */
  path: string,
  limit: number,
): Promise<VirtualSearchHit[]> {
  const vector = threadSearchVector(chatThreads);
  const words = sql`plainto_tsquery('english', ${query})`;
  const [folder, ...below] = path.split("/").slice(2);
  if (below.length > 0) {
    return [];
  }
  const threads = await db
    .select({
      id: chatThreads.id,
      title: chatThreads.title,
      rootFolderId: chatThreads.rootFolderId,
      updatedAt: chatThreads.updatedAt,
    })
    .from(chatThreads)
    .where(
      and(
        eq(chatThreads.userId, userId),
        ne(chatThreads.rootFolderId, DefaultFolderId.INCOGNITO),
        folder ? sql`${chatThreads.rootFolderId} = ${folder}` : undefined,
        sql`${vector} @@ ${words}`,
      ),
    )
    .orderBy(
      sql`ts_rank(${vector}, ${words}) DESC`,
      desc(chatThreads.updatedAt),
    )
    .limit(limit);
  return threads.map((thread) => ({
    path: originChat(thread).path,
    excerpt: "",
    updatedAt: thread.updatedAt,
  }));
}
