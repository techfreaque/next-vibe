/**
 * The user's own messages from the part of a chat a summary replaces, word for
 * word. A summary words what the user decided anew, and the next summary words
 * that again (T-214).
 *
 * The summary row keeps only the ids. The text is read from the messages each
 * time, so there is no second copy: an edited message shows its new text, a
 * deleted one is gone. Incognito messages are not on the server and are never
 * kept here.
 */

import "server-only";

import { and, eq, inArray, sql } from "drizzle-orm";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { type ChatMessage, chatMessages } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";

/** Most characters of all kept messages together, for a long context. */
const TOTAL_CHARS = 8_000;
/** A pasted document must not push the decisions out. */
const MESSAGE_CHARS = 2_000;
/** Characters per token of the context window. */
const CHARS_PER_CONTEXT_TOKEN = 0.1;
/** Newest messages looked at. */
const MAX_MESSAGES = 60;

interface UserWords {
  id: string;
  at: Date;
  text: string;
  length: number;
}

/** The newest messages that fit, oldest first. */
export function fittingUserMessages(
  messages: readonly UserWords[],
  contextWindow: number,
): UserWords[] {
  let room = Math.min(
    TOTAL_CHARS,
    Math.floor(contextWindow * CHARS_PER_CONTEXT_TOKEN),
  );
  const kept: UserWords[] = [];
  for (const message of messages.toSorted(
    (a, b) => b.at.getTime() - a.at.getTime(),
  )) {
    const size = Math.min(message.length, MESSAGE_CHARS);
    if (size > room) {
      break;
    }
    room -= size;
    kept.push(message);
  }
  return kept.toReversed();
}

async function readUserWords(
  threadId: string,
  ids: readonly string[],
): Promise<UserWords[]> {
  if (ids.length === 0) {
    return [];
  }
  const rows = await db
    .select({
      id: chatMessages.id,
      at: chatMessages.createdAt,
      text: sql<string>`left(btrim(${chatMessages.content}), ${MESSAGE_CHARS})`,
      length: sql<number>`length(btrim(${chatMessages.content}))`,
    })
    .from(chatMessages)
    .where(
      and(
        eq(chatMessages.threadId, threadId),
        eq(chatMessages.role, ChatMessageRole.USER),
        inArray(chatMessages.id, [...ids]),
      ),
    );
  return rows
    .filter((row) => row.text)
    .toSorted((a, b) => a.at.getTime() - b.at.getTime());
}

/** Ids for the summary row that replaces `messages`. */
export async function compactedUserMessageIds({
  messages,
  threadId,
  contextWindow,
  logger,
}: {
  /** The branch the summary covers, earlier summaries included. */
  messages: readonly Pick<ChatMessage, "id" | "role" | "metadata">[];
  threadId: string;
  contextWindow: number;
  logger: EndpointLogger;
}): Promise<string[]> {
  const ids = new Set(
    messages.flatMap((message) => [
      ...(message.metadata?.compactedUserMessageIds ?? []),
      ...(message.role === ChatMessageRole.USER ? [message.id] : []),
    ]),
  );
  try {
    const words = await readUserWords(threadId, [...ids].slice(-MAX_MESSAGES));
    return fittingUserMessages(words, contextWindow).map(({ id }) => id);
  } catch (error) {
    logger.error("[Compacting] The user's own messages could not be read", {
      threadId,
      error: parseError(error),
    });
    return [];
  }
}

/** The part of the prompt behind the summary, or "" without messages. */
export async function compactedUserWordsPrompt(
  threadId: string,
  ids: readonly string[] | undefined,
  logger: EndpointLogger,
): Promise<string> {
  try {
    const words = await readUserWords(threadId, ids ?? []);
    if (words.length === 0) {
      return "";
    }
    return [
      "[The user's own latest messages from the summarized part, word for word, oldest first. Where the summary says something else, these count. They belong to earlier turns.]",
      ...words.map(({ at, text, length }) => {
        const cut = length - text.length;
        return `<user_message sent="${at.toISOString()}">\n${text}${cut > 0 ? `\n[${cut} more characters not repeated here]` : ""}\n</user_message>`;
      }),
    ].join("\n");
  } catch (error) {
    logger.error("[Compacting] The user's own messages could not be read", {
      threadId,
      error: parseError(error),
    });
    return "";
  }
}

/**
 * Rows on their way to an instance that does not hold this chat: it cannot
 * look the ids up, so each summary carries the words of this one request.
 */
export async function withUserWords(
  rows: readonly ChatMessage[],
  logger: EndpointLogger,
): Promise<ChatMessage[]> {
  return Promise.all(
    rows.map(async (row) => {
      const ids = row.metadata?.compactedUserMessageIds;
      if (!row.content || !ids?.length) {
        return row;
      }
      const words = await compactedUserWordsPrompt(row.threadId, ids, logger);
      return {
        ...row,
        content: [row.content, words].filter(Boolean).join("\n\n"),
        metadata: { ...row.metadata, compactedUserMessageIds: undefined },
      };
    }),
  );
}
