import "server-only";

/**
 * What a nightly memory run has not read yet: the person's chats and the files
 * they or their assistant changed, oldest first, since the last finished piece.
 */
import {
  and,
  asc,
  desc,
  eq,
  gte,
  inArray,
  isNotNull,
  isNull,
  lt,
  ne,
  or,
  type SQL,
  sql,
} from "drizzle-orm";
import type { PgColumn } from "drizzle-orm/pg-core";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";

import { CreditUsageChannel } from "@/credits/usage-channel";

import { chatMessages, chatThreads } from "../../chat/db";
import { ChatMessageRole } from "../../chat/enum";
import { DREAM_DEFAULT_PROMPT } from "../../chat/settings/pulse/constants";
import { stripThinkTags } from "../../media/text-to-speech/content-processing";
import { skillNeedsNewInput } from "../../skills/resolve/resolver";
import { cortexNodeRevisions, cortexNodes } from "../db";
import { CortexRevisionSource } from "../revisions/enum";
import { cortexDreamPieces } from "./db";
import { isRunFile } from "./paths";

/** The Dreamer with its own instructions. With others it is a normal run. */
export function isDreamRun(
  input: Partial<Record<"skill" | "prompt", string | null>>,
): boolean {
  return (
    Boolean(input.skill && skillNeedsNewInput(input.skill)) &&
    input.prompt === DREAM_DEFAULT_PROMPT
  );
}

/** A first run looks back this far: what lies before is history, not news. */
const FIRST_LOOK_MS = 48 * 60 * 60 * 1000;
/** Read per list and call; a run asks again after each piece. */
const PAGE = 400;
/** One very long message must not fill a piece of its own. */
const ITEM_CHARS = 6_000;

/** Up to where everything was read. The id orders what shares a time. */
interface DreamProgress {
  at: Date;
  id: string;
}

export interface DreamItem extends DreamProgress {
  kind: "message" | "file";
  /**
   * What the request with the person's own words gets to read. Empty for all
   * that somebody else wrote: the assistant, a mail, a page.
   */
  text: string;
  /** The person's message alone. */
  said?: string;
  /** A changed file with somebody else's words, for the other request. */
  outside?: { path: string; text: string };
  /** What the message says and what it answers. */
  reply?: { chat: string; threadId: string; parentId: string; text: string };
}

/** Files that hold what others wrote: what the person or a peer put there. */
function fromOutside(path: string, source: string | null): boolean {
  return (
    path.startsWith("/documents/") &&
    !isRunFile(path) &&
    (path.startsWith("/documents/inbox/") ||
      source === CortexRevisionSource.USER ||
      source === CortexRevisionSource.SYNC)
  );
}

const START_ID = "00000000-0000-0000-0000-000000000000";

export async function dreamProgress(
  userId: string,
  now: Date,
): Promise<DreamProgress> {
  const [last] = await db
    .select({
      at: cortexDreamPieces.readUntil,
      id: cortexDreamPieces.readUntilId,
    })
    .from(cortexDreamPieces)
    .where(eq(cortexDreamPieces.userId, userId))
    .orderBy(
      desc(cortexDreamPieces.readUntil),
      desc(cortexDreamPieces.readUntilId),
    )
    .limit(1);
  return last ?? { at: new Date(now.getTime() - FIRST_LOOK_MS), id: START_ID };
}

/** The database keeps microseconds, a Date does not: both sides in ms. */
function inMs(column: PgColumn): SQL {
  return sql`date_trunc('milliseconds', ${column})`;
}

function after(at: PgColumn, id: PgColumn, since: DreamProgress): SQL {
  return sql`(${inMs(at)}, ${id}) > (${since.at.toISOString()}::timestamp, ${since.id}::uuid)`;
}

function shortened(text: string): string {
  return text.length <= ITEM_CHARS
    ? text
    : `${text.slice(0, ITEM_CHARS)}\n(${text.length - ITEM_CHARS} more characters not shown)`;
}

function inOrder(a: DreamProgress, b: DreamProgress): number {
  return (
    a.at.getTime() - b.at.getTime() || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
  );
}

/** A turn paid through one of these was ordered by a run. */
export const RUN_CHANNELS = [
  CreditUsageChannel.AI_TOOL,
  CreditUsageChannel.TASK,
  CreditUsageChannel.API,
];
/** Says as little about who wrote a message as no channel at all. */
export const UNKNOWN_CHANNEL = CreditUsageChannel.UNKNOWN;

/**
 * Typed by the person. Not by somebody else in a chat of theirs, nor by a run.
 * A message from before runs were marked is told by the answer to it.
 */
function ownWord(message: SQL, userId: string): SQL {
  return sql`${message}.author_id = ${userId}
    AND ${message}.metadata->>'memoryDisabled' IS DISTINCT FROM 'true'
    AND ${message}.metadata->>'isRunOrder' IS DISTINCT FROM 'true'
    AND NOT EXISTS (
      SELECT 1 FROM chat_messages answered
      WHERE answered.parent_id = ${message}.id
        AND answered.metadata->>'usageChannel' IN (${sql.join(
          RUN_CHANNELS.map((channel) => sql`${channel}`),
          sql`, `,
        )})
    )`;
}

/**
 * What names a chat: the start of the person's first message in it. The title
 * can come from an assistant that had read something else.
 */
function opening(userId: string): SQL<string | null> {
  return sql<string | null>`(
    SELECT left(first.content, 80) FROM chat_messages first
    WHERE first.thread_id = ${chatMessages.threadId}
      AND first.role = ${ChatMessageRole.USER}
      AND ${ownWord(sql`first`, userId)}
      AND coalesce(first.content, '') <> ''
    ORDER BY first.created_at LIMIT 1)`;
}

/** Does this document hold what others wrote? Asked before it is edited. */
export async function isFromOutside(
  userId: string,
  path: string,
): Promise<boolean> {
  const rows = await db
    .selectDistinct({ source: cortexNodeRevisions.source })
    .from(cortexNodeRevisions)
    .where(
      and(
        eq(cortexNodeRevisions.userId, userId),
        eq(cortexNodeRevisions.path, path),
      ),
    );
  // No history says nothing, so it counts as somebody else's.
  return (
    rows.length === 0 || rows.some(({ source }) => fromOutside(path, source))
  );
}

/** The next unread items. `more`: there are others behind them. */
export async function dreamInput(
  userId: string,
  since: DreamProgress,
  until: Date,
): Promise<{ items: DreamItem[]; more: boolean }> {
  // A JavaScript timestamp represents the entire millisecond in PostgreSQL.
  const nextMillisecond = new Date(until.getTime() + 1);
  const messages = await db
    .select({
      id: chatMessages.id,
      at: chatMessages.createdAt,
      role: chatMessages.role,
      text: chatMessages.content,
      chat: chatThreads.title,
      opening: opening(userId),
      threadId: chatMessages.threadId,
      parentId: chatMessages.parentId,
    })
    .from(chatMessages)
    .innerJoin(chatThreads, eq(chatThreads.id, chatMessages.threadId))
    .where(
      and(
        eq(chatThreads.userId, userId),
        gte(chatMessages.createdAt, since.at),
        lt(chatMessages.createdAt, nextMillisecond),
        after(chatMessages.createdAt, chatMessages.id, since),
        isNotNull(chatMessages.content),
        sql`${chatMessages.metadata}->>'isQueued' IS DISTINCT FROM 'true'`,
        sql`${chatMessages.metadata}->>'startingRunId' IS NULL`,
        sql`${chatMessages.metadata}->>'memoryDisabled' IS DISTINCT FROM 'true'`,
        ne(chatMessages.content, ""),
        // Others write in a shared chat, too, and an assistant can start a run.
        or(
          ne(chatMessages.role, ChatMessageRole.USER),
          ownWord(sql`${chatMessages}`, userId),
        ),
        // Of a background chat only what the person answered there: the first
        // message is the order of a run, the rest its own work.
        or(
          and(
            ne(chatThreads.rootFolderId, DefaultFolderId.BACKGROUND),
            inArray(chatMessages.role, [
              ChatMessageRole.USER,
              ChatMessageRole.ASSISTANT,
            ]),
          ),
          and(
            eq(chatMessages.role, ChatMessageRole.USER),
            isNotNull(chatMessages.parentId),
          ),
        ),
      ),
    )
    .orderBy(asc(inMs(chatMessages.createdAt)), asc(chatMessages.id))
    .limit(PAGE);
  const files = await db
    .select({
      id: cortexNodeRevisions.id,
      at: cortexNodeRevisions.createdAt,
      path: cortexNodeRevisions.path,
      source: cortexNodeRevisions.source,
      // As it is now: an earlier piece may have changed it already.
      text: cortexNodes.content,
    })
    .from(cortexNodeRevisions)
    .leftJoin(
      cortexNodes,
      and(
        eq(cortexNodes.userId, cortexNodeRevisions.userId),
        eq(cortexNodes.path, cortexNodeRevisions.path),
        eq(cortexNodes.isDeleted, false),
      ),
    )
    .where(
      and(
        eq(cortexNodeRevisions.userId, userId),
        gte(cortexNodeRevisions.createdAt, since.at),
        lt(cortexNodeRevisions.createdAt, nextMillisecond),
        after(cortexNodeRevisions.createdAt, cortexNodeRevisions.id, since),
        // Its own work is not news.
        or(
          isNull(cortexNodeRevisions.source),
          ne(cortexNodeRevisions.source, CortexRevisionSource.BACKGROUND),
        ),
      ),
    )
    .orderBy(
      asc(inMs(cortexNodeRevisions.createdAt)),
      asc(cortexNodeRevisions.id),
    )
    .limit(PAGE);

  // A list that was cut says nothing about what comes after its last entry, so
  // the other one stops there too: progress must never pass an unread item.
  const lists: DreamProgress[][] = [messages, files];
  const [end] = lists
    .flatMap((list) => (list.length === PAGE ? list.slice(-1) : []))
    .toSorted(inOrder);
  // A file changed several times counts once, one that is gone or has moved
  // on not at all.
  const newest = new Map(files.map((file) => [file.path, file.id]));
  const items: DreamItem[] = [
    ...messages.map(
      ({ id, at, role, text, chat, opening: about, threadId, parentId }) => {
        const message = { kind: "message" as const, id, at, text: "" };
        if (role !== ChatMessageRole.USER) {
          return message;
        }
        const said = shortened(text ?? "");
        return {
          ...message,
          said,
          text: `[${at.toISOString()}] Chat "${about?.replaceAll(/\s+/g, " ").trim() ?? ""}"${parentId ? ", in reply to the assistant" : ""}:\n${said}`,
          ...(parentId && { reply: { chat, threadId, parentId, text: said } }),
        };
      },
    ),
    ...files.flatMap(({ id, at, path, source, text }) =>
      text === null || newest.get(path) !== id
        ? []
        : [
            {
              kind: "file" as const,
              id,
              at,
              text: "",
              ...(fromOutside(path, source) && {
                outside: { path, text: shortened(text) },
              }),
            },
          ],
    ),
  ];
  const next = items
    .filter((item) => end === undefined || inOrder(item, end) <= 0)
    .toSorted(inOrder);
  // A whole page of files that are gone hides what comes after it.
  return next.length === 0 && end
    ? dreamInput(userId, end, until)
    : { items: next, more: end !== undefined };
}

/** How much of an answer is looked at to see what the person said yes to. */
const ANSWER_CHARS = 3_000;

/** The answer a message replies to, its end first of all: there it asks. */
export async function answerBefore(
  userId: string,
  reply: NonNullable<DreamItem["reply"]>,
): Promise<string | null> {
  const { rows } = await db.execute<{ text: string }>(sql`
    WITH RECURSIVE before AS (
      SELECT m.id, m.parent_id, m.role, m.content, 1 AS step
      FROM chat_messages m JOIN chat_threads t ON t.id = m.thread_id
      WHERE m.id = ${reply.parentId}::uuid AND m.thread_id = ${reply.threadId}::uuid
        AND m.metadata->>'memoryDisabled' IS DISTINCT FROM 'true'
        AND t.user_id = ${userId}::uuid
      UNION ALL
      SELECT m.id, m.parent_id, m.role, m.content, step + 1
      FROM before JOIN chat_messages m ON m.id = before.parent_id
      WHERE before.role <> ${ChatMessageRole.USER} AND step < 200
        AND m.metadata->>'memoryDisabled' IS DISTINCT FROM 'true'
        AND NOT (before.role = ${ChatMessageRole.ASSISTANT} AND coalesce(before.content, '') <> '')
    )
    SELECT content AS text FROM before
    WHERE role = ${ChatMessageRole.ASSISTANT} AND coalesce(content, '') <> ''
    LIMIT 1
  `);
  const text = stripThinkTags(rows[0]?.text ?? "").trim();
  return text === "" ? null : text.slice(-ANSWER_CHARS);
}
