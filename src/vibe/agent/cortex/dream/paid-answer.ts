import "server-only";

import { aliasedTable, and, desc, eq, gt, like, sql } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";

import { chatMessages, chatThreads } from "../../chat/db";
import { ChatMessageRole } from "../../chat/enum";
import { stripThinkTags } from "../../media/text-to-speech/content-processing";
import { cortexDreamPieces } from "./db";
import { MARK_LINE, materialLine } from "./instructions";

export interface PaidAnswer {
  /** What stood between the marks. */
  material: string;
  /** What stood behind it, from us. */
  ours: string;
  text: string;
  credits: number;
}

/** All that can be asked since: own words, others and documents, twice each. */
const LAST_ANSWERS = 10;

/**
 * Answers a run had paid for when it was stopped before its piece was stored.
 * The next run takes them instead of paying for the same material again. A
 * note that changed since makes the material another one, so an answer never
 * meets text it was not written for.
 */
export async function paidAnswers(userId: string): Promise<PaidAnswer[]> {
  const [stored] = await db
    .select({ at: cortexDreamPieces.createdAt })
    .from(cortexDreamPieces)
    .where(eq(cortexDreamPieces.userId, userId))
    .orderBy(desc(cortexDreamPieces.createdAt))
    .limit(1);
  const request = aliasedTable(chatMessages, "request");
  const answers = await db
    .select({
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
        sql`${request.metadata}->>'memoryDisabled' IS DISTINCT FROM 'true'`,
        sql`${chatMessages.metadata}->>'memoryDisabled' IS DISTINCT FROM 'true'`,
        eq(request.role, ChatMessageRole.USER),
        like(request.content, "%\n\nThe mark is %"),
        stored ? gt(chatMessages.createdAt, stored.at) : undefined,
      ),
    )
    .orderBy(desc(chatMessages.createdAt))
    .limit(LAST_ANSWERS);
  return answers.flatMap(({ text, metadata, asked }) => {
    const credits = metadata?.creditCost;
    const mark = MARK_LINE.exec(asked ?? "")?.[1];
    const [, material, ...ours] = mark
      ? (asked?.split(`\n\n${materialLine(mark)}\n\n`) ?? [])
      : [];
    return text && credits !== undefined && material !== undefined
      ? [
          {
            material,
            ours: ours.join(""),
            text: stripThinkTags(text),
            credits,
          },
        ]
      : [];
  });
}
