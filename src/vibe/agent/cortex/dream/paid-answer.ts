import "server-only";

import { aliasedTable, and, desc, eq, gte, like } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";

import { chatMessages, chatThreads } from "../../chat/db";
import { ChatMessageRole } from "../../chat/enum";
import { stripThinkTags } from "../../text-to-speech/content-processing";
import { cortexDreamPieces } from "./db";
import type { DreamItem } from "./input";
import { MARK_LINE, materialLine } from "./instructions";

/** What the model read: the notes, then what is new. */
export function pieceMaterial(
  files: string,
  items: readonly Pick<DreamItem, "text">[],
): string {
  return [
    `${files}# New since the last time`,
    ...items.map(({ text }) => text),
  ].join("\n\n");
}

/**
 * The answer of a run that was stopped after it was paid and before its piece
 * was stored. The next run takes it instead of paying for the same material
 * again. `count`: how many of the items it had read. Null when there is none,
 * or when a note changed since, because it was written for other text.
 */
export async function paidAnswer(
  userId: string,
  files: string,
  items: readonly DreamItem[],
): Promise<{ text: string; credits: number; count: number } | null> {
  const request = aliasedTable(chatMessages, "request");
  const [last] = await db
    .select({
      at: chatMessages.createdAt,
      text: chatMessages.content,
      metadata: chatMessages.metadata,
      asked: request.content,
    })
    .from(chatMessages)
    .innerJoin(chatThreads, eq(chatThreads.id, chatMessages.threadId))
    .innerJoin(request, eq(request.id, chatMessages.parentId))
    .where(
      and(
        eq(chatThreads.userId, userId),
        eq(chatThreads.rootFolderId, DefaultFolderId.BACKGROUND),
        eq(chatMessages.role, ChatMessageRole.ASSISTANT),
        eq(request.role, ChatMessageRole.USER),
        like(request.content, "%\n\nThe mark is %"),
      ),
    )
    .orderBy(desc(chatMessages.createdAt))
    .limit(1);
  const credits = last?.metadata?.creditCost;
  const mark = MARK_LINE.exec(last?.asked ?? "")?.[1];
  if (!last?.text || !mark || credits === undefined) {
    return null;
  }
  const [stored] = await db
    .select({ id: cortexDreamPieces.id })
    .from(cortexDreamPieces)
    .where(
      and(
        eq(cortexDreamPieces.userId, userId),
        gte(cortexDreamPieces.createdAt, last.at),
      ),
    )
    .limit(1);
  if (stored) {
    return null;
  }
  const line = `\n\n${materialLine(mark)}\n\n`;
  const read = last.asked?.split(line)[1];
  const count = [...items.keys()]
    .map((index) => index + 1)
    .find((size) => pieceMaterial(files, items.slice(0, size)) === read);
  return count === undefined
    ? null
    : { text: stripThinkTags(last.text), credits, count };
}
