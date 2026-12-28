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
  lte,
  ne,
  or,
  type SQL,
  sql,
} from "drizzle-orm";
import type { PgColumn } from "drizzle-orm/pg-core";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";

import { chatMessages, chatThreads } from "../../chat/db";
import { ChatMessageRole } from "../../chat/enum";
import { DREAM_DEFAULT_PROMPT } from "../../chat/settings/pulse/constants";
import { skillNeedsNewInput } from "../../skills/resolver";
import { cortexNodeRevisions, cortexNodes } from "../db";
import { CortexRevisionSource } from "../revisions/enum";
import { cortexDreamPieces } from "./db";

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
export interface DreamProgress {
  at: Date;
  id: string;
}

export interface DreamItem extends DreamProgress {
  kind: "message" | "file";
  /** What the model gets to read. */
  text: string;
  /** The changed file, which the model may have in its list already. */
  path?: string;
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

/** The next unread items. `more`: there are others behind them. */
export async function dreamInput(
  userId: string,
  since: DreamProgress,
  until: Date,
): Promise<{ items: DreamItem[]; more: boolean }> {
  const messages = await db
    .select({
      id: chatMessages.id,
      at: chatMessages.createdAt,
      role: chatMessages.role,
      text: chatMessages.content,
      chat: chatThreads.title,
    })
    .from(chatMessages)
    .innerJoin(chatThreads, eq(chatThreads.id, chatMessages.threadId))
    .where(
      and(
        eq(chatThreads.userId, userId),
        gte(chatMessages.createdAt, since.at),
        lte(chatMessages.createdAt, until),
        after(chatMessages.createdAt, chatMessages.id, since),
        isNotNull(chatMessages.content),
        ne(chatMessages.content, ""),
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
        lte(cortexNodeRevisions.createdAt, until),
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
    ...messages.map(({ id, at, role, text, chat }) => ({
      kind: "message" as const,
      id,
      at,
      text: `[${at.toISOString()}] Chat "${chat}", ${role === ChatMessageRole.USER ? "the user" : "the assistant"}:\n${shortened(text ?? "")}`,
    })),
    ...files.flatMap(({ id, at, path, text }) =>
      text === null || newest.get(path) !== id
        ? []
        : [
            {
              kind: "file" as const,
              id,
              at,
              path,
              text: `[${at.toISOString()}] The file ${path} was changed and reads:\n${shortened(text)}`,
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
