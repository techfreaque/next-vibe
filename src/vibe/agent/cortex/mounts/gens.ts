import "server-only";

/**
 * Gens Virtual Mount
 * Exposes AI-generated media (images, audio, video) as markdown files
 * at /gens/<type>/<YYYY-MM>/<prompt-slug>-<id>.md.
 */
import {
  and,
  desc,
  eq,
  inArray,
  isNotNull,
  ne,
  or,
  type SQL,
  sql,
} from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import { z } from "zod";

import { chatMessages, chatThreads } from "../../chat/db";
import { ChatMessageRole, ThreadStatus } from "../../chat/enum";
import { isDeletedMediaResult } from "../../chat/storage/deleted-media";
import {
  normalizeStoredMediaCall,
  readStoredChatMediaResult,
  VIDEO_TOOL_RESULT_NAMES,
} from "../../chat/storage/tool-media-result";
import {
  storedMediaCallCandidates,
  storedMediaResultFilter,
  storedVideoResultFilter,
} from "../../chat/storage/video-result-filter";
import { studioGenerations } from "../../media/media-studio/db";
import { VIDEO_GEN_ALIAS } from "../../media/video-generation/constants";
import { newestMessagesFirst } from "./newest-first";
import type {
  LiveMountIndex,
  VirtualListEntry,
  VirtualReadResult,
} from "./resolver";
import { originChat } from "./threads";

/**
 * Generation tool names and their media types
 */
const GEN_TOOLS = {
  images: "generate_image",
  audio: "generate_music",
  video: VIDEO_GEN_ALIAS,
} as const;
const GEN_TYPE_FOLDERS = ["images", "audio", "video"] as const;
type GenType = (typeof GEN_TYPE_FOLDERS)[number];

function isGenType(value: string): value is GenType {
  return GEN_TYPE_FOLDERS.some((folder) => folder === value);
}

interface GenRow {
  id: string;
  toolName: string;
  prompt: string;
  mediaType: GenType;
  mediaUrl: string;
  creditCost?: number;
  durationSeconds?: number;
  threadId?: string;
  threadTitle?: string;
  /** Studio videos have none. */
  chat?: VirtualReadResult["chat"];
  generatedAt: Date;
}

const genToolArgs = z.object({ prompt: z.string().optional() });
const legacyGenResult = z.object({
  audioUrl: z.string().optional(),
  imageUrl: z.string().optional(),
  url: z.string().optional(),
  creditCost: z.number().optional(),
  durationSeconds: z.number().optional(),
});

/**
 * Slugify a string for path segments
 */
function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .replaceAll(/[^a-z0-9]+/g, "-")
      .replaceAll(/^-|-$/g, "")
      .slice(0, 60) || "gen"
  );
}

/**
 * Format a date as YYYY-MM for month folder organization
 */
function toMonthFolder(date: Date): string {
  return date.toISOString().slice(0, 7);
}

/** The messages of a user that hold a generated file. */
export function chatGenerations(
  userId: string,
  type?: GenType,
): SQL | undefined {
  return and(
    eq(chatThreads.userId, userId),
    ne(chatThreads.status, ThreadStatus.DELETED),
    ne(chatThreads.rootFolderId, DefaultFolderId.INCOGNITO),
    eq(chatMessages.role, ChatMessageRole.TOOL),
    isNotNull(chatMessages.metadata),
    sql`(${chatMessages.metadata}->'toolCall'->'result') IS NOT NULL`,
    storedMediaCallCandidates([
      ...(!type || type === "images" ? [GEN_TOOLS.images] : []),
      ...(!type || type === "audio" ? [GEN_TOOLS.audio] : []),
      ...(!type || type === "video" ? VIDEO_TOOL_RESULT_NAMES : []),
    ]),
    // Direct calls and calls made through execute-tool alike.
    or(
      !type || type === "images"
        ? storedMediaResultFilter([GEN_TOOLS.images])
        : undefined,
      !type || type === "audio"
        ? storedMediaResultFilter([GEN_TOOLS.audio])
        : undefined,
      !type || type === "video" ? storedVideoResultFilter() : undefined,
    ),
  );
}

function studioVideoFilter(userId: string): SQL | undefined {
  return and(
    eq(studioGenerations.userId, userId),
    eq(studioGenerations.kind, "video"),
    eq(studioGenerations.status, "completed"),
    isNotNull(studioGenerations.url),
  );
}

/** Newest messages and Studio videos one listing reads per type. */
const GEN_SCAN_LIMIT = 500;

async function loadUserGens(
  userId: string,
  type: GenType,
  /** Only these generations. */
  ids?: readonly string[],
): Promise<{ gens: GenRow[]; complete: boolean }> {
  const chat = db
    .select({
      id: chatMessages.id,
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
        chatGenerations(userId, type),
        ids ? inArray(chatMessages.id, [...ids]) : undefined,
      ),
    )
    .orderBy(newestMessagesFirst())
    .limit(GEN_SCAN_LIMIT);

  const studio =
    type === "video"
      ? db
          .select({
            id: studioGenerations.id,
            title: studioGenerations.title,
            url: studioGenerations.url,
            credits: studioGenerations.credits,
            createdAt: studioGenerations.createdAt,
          })
          .from(studioGenerations)
          .where(
            and(
              studioVideoFilter(userId),
              ids ? inArray(studioGenerations.id, [...ids]) : undefined,
            ),
          )
          .orderBy(desc(studioGenerations.createdAt))
          .limit(GEN_SCAN_LIMIT)
      : [];
  const [rows, studioRows] = await Promise.all([chat, studio]);
  const chatGens = rows.flatMap((row): GenRow[] => {
    const storedCall = row.metadata?.toolCall;
    if (
      !storedCall ||
      storedCall.error ||
      storedCall.status === "failed" ||
      storedCall.status === "pending" ||
      isDeletedMediaResult(storedCall.result)
    ) {
      return [];
    }
    const call = normalizeStoredMediaCall(storedCall);
    const args = genToolArgs.safeParse(call.args);
    const prompt =
      args.data?.prompt?.trim() || (type === "video" ? row.threadTitle : null);
    const video = type === "video" ? readStoredChatMediaResult(call) : null;
    const legacy =
      type !== "video"
        ? legacyGenResult.safeParse(call.result).data
        : undefined;
    const mediaUrl =
      video?.url ?? legacy?.audioUrl ?? legacy?.imageUrl ?? legacy?.url;
    return prompt && mediaUrl
      ? [
          {
            id: row.id,
            toolName: GEN_TOOLS[type],
            prompt,
            mediaType: type,
            mediaUrl,
            creditCost: video?.creditCost ?? legacy?.creditCost,
            durationSeconds: video?.durationSeconds ?? legacy?.durationSeconds,
            threadId: row.threadId,
            threadTitle: row.threadTitle,
            chat: originChat({
              id: row.threadId,
              title: row.threadTitle,
              rootFolderId: row.rootFolderId,
            }),
            generatedAt: row.createdAt,
          },
        ]
      : [];
  });
  const studioGens = studioRows.flatMap((row): GenRow[] =>
    row.url
      ? [
          {
            id: row.id,
            toolName: VIDEO_GEN_ALIAS,
            prompt: row.title,
            mediaType: "video",
            mediaUrl: row.url,
            creditCost: row.credits ?? undefined,
            generatedAt: row.createdAt,
          },
        ]
      : [],
  );
  return {
    gens: [...chatGens, ...studioGens].toSorted(
      (a, b) => b.generatedAt.getTime() - a.generatedAt.getTime(),
    ),
    complete:
      rows.length < GEN_SCAN_LIMIT && studioRows.length < GEN_SCAN_LIMIT,
  };
}

/**
 * The generation behind a /gens/<type>/<YYYY-MM>/<prompt-slug>-<id>.md path,
 * or null when the path is malformed or names nothing of this user's.
 */
async function findGen(userId: string, path: string): Promise<GenRow | null> {
  const segments = path.split("/").filter(Boolean);
  // gens / type / YYYY-MM / prompt-slug-messageId.md
  if (segments.length < 4) {
    return null;
  }

  const typeSegment = segments[1];
  const monthSegment = segments[2];
  const filenameSegment = segments[3];

  if (
    !typeSegment ||
    !isGenType(typeSegment) ||
    !monthSegment ||
    !filenameSegment
  ) {
    return null;
  }

  if (!/^\d{4}-\d{2}$/.test(monthSegment)) {
    return null;
  }

  // Extract message ID (UUID before optional .md extension)
  const filenameBase = filenameSegment.replace(/\.md$/i, "");
  const uuidMatch = filenameBase.match(
    /([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i,
  );
  if (!uuidMatch) {
    return null;
  }
  const {
    gens: [gen],
  } = await loadUserGens(userId, typeSegment, [uuidMatch[1]]);
  return gen ?? null;
}

/**
 * The stored file behind a /gens/ path, for tools that receive the virtual
 * path instead of the file (cortex-save-media). null = no such generation.
 */
export async function resolveGenMedia(
  userId: string,
  path: string,
): Promise<{ mediaUrl: string; prompt: string } | null> {
  const gen = await findGen(userId, path);
  return gen ? { mediaUrl: gen.mediaUrl, prompt: gen.prompt } : null;
}

/**
 * Read a generated media file rendered as markdown.
 * Path: /gens/<type>/<YYYY-MM>/<prompt-slug>-<messageId>.md
 */
export async function readGenPath(
  userId: string,
  path: string,
): Promise<VirtualReadResult | null> {
  const gen = await findGen(userId, path);
  if (!gen) {
    return null;
  }

  const mediaLabel =
    gen.mediaType === "images"
      ? "Image"
      : gen.mediaType === "audio"
        ? "Audio"
        : "Video";

  const frontmatterLines = [
    "---",
    `prompt: "${gen.prompt.replaceAll('"', '\\"')}"`,
    `mediaType: "${gen.mediaType}"`,
    `mediaUrl: "${gen.mediaUrl}"`,
    `tool: "${gen.toolName}"`,
    ...(gen.threadId ? [`threadId: "${gen.threadId}"`] : []),
    ...(gen.threadTitle
      ? [`threadTitle: "${gen.threadTitle.replaceAll('"', '\\"')}"`]
      : []),
    `generatedAt: "${gen.generatedAt.toISOString()}"`,
    ...(gen.creditCost !== undefined ? [`creditCost: ${gen.creditCost}`] : []),
    ...(gen.durationSeconds !== undefined
      ? [`durationSeconds: ${gen.durationSeconds}`]
      : []),
    "---",
  ];

  const lines = [
    frontmatterLines.join("\n"),
    "",
    `# ${gen.prompt.slice(0, 80)}`,
    "",
    `**${mediaLabel}:** [View](${gen.mediaUrl})`,
    "",
    `| Field | Value |`,
    `| --- | --- |`,
    `| Type | ${gen.mediaType} |`,
    `| Tool | \`${gen.toolName}\` |`,
    ...(gen.threadTitle ? [`| Thread | ${gen.threadTitle} |`] : []),
    `| Generated | ${gen.generatedAt.toISOString().slice(0, 10)} |`,
    ...(gen.creditCost !== undefined
      ? [`| Credits | ${gen.creditCost} |`]
      : []),
    ...(gen.durationSeconds !== undefined
      ? [`| Duration | ${gen.durationSeconds}s |`]
      : []),
  ];

  return {
    content: lines.join("\n"),
    nodeType: "file",
    updatedAt: gen.generatedAt.toISOString(),
    mediaUrl: gen.mediaUrl,
    chat: gen.chat,
  };
}

/** Every generation of the user, newest first, in type and month folders. */
export async function indexGens(
  userId: string,
  ids?: readonly string[],
): Promise<LiveMountIndex> {
  const loaded = await Promise.all(
    GEN_TYPE_FOLDERS.map(async (type) => ({
      type,
      ...(await loadUserGens(userId, type, ids)),
    })),
  );
  const now = new Date().toISOString();
  const folders: VirtualListEntry[] = [];
  const files: VirtualListEntry[] = [];
  for (const { type, gens } of loaded) {
    folders.push({
      name: type,
      path: `/gens/${type}`,
      nodeType: "dir",
      size: null,
      updatedAt: now,
    });
    const months = new Set<string>();
    for (const gen of gens) {
      const month = toMonthFolder(gen.generatedAt);
      const updatedAt = gen.generatedAt.toISOString();
      if (!months.has(month)) {
        months.add(month);
        folders.push({
          name: month,
          path: `/gens/${type}/${month}`,
          nodeType: "dir",
          size: null,
          updatedAt,
        });
      }
      const slug = `${slugify(gen.prompt)}-${gen.id}`;
      files.push({
        name: `${slug}.md`,
        title: gen.prompt,
        path: `/gens/${type}/${month}/${slug}.md`,
        nodeType: "file",
        size: null,
        updatedAt,
      });
    }
  }
  return {
    entries: [...folders, ...files],
    complete: loaded.every((entry) => entry.complete),
  };
}

export function generationExistsExpression(userId: string): SQL {
  const chat = db
    .select({ found: sql`1` })
    .from(chatMessages)
    .innerJoin(chatThreads, eq(chatMessages.threadId, chatThreads.id))
    .where(chatGenerations(userId))
    .limit(1);
  const studio = db
    .select({ found: sql`1` })
    .from(studioGenerations)
    .where(studioVideoFilter(userId))
    .limit(1);
  return sql`EXISTS (${studio}) OR EXISTS (${chat})`;
}
