/**
 * The user's own messages from the part of a chat a summary replaces, word for
 * word. A summary words what the user decided anew, and the next summary words
 * that again (T-214). They are kept with the summary row, so the state before
 * a compact stays readable and every later compact carries them on.
 */

import type { ChatMessage } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";

export interface CompactedUserMessage {
  id: string;
  /** ISO time the user sent it. */
  at: string;
  text: string;
  /** Characters of the message that did not fit. */
  cut?: number;
}

/** Most characters of all kept messages together, for a long context. */
const TOTAL_CHARS = 12_000;
/** A pasted document must not push the decisions out. */
const MESSAGE_CHARS = 3_000;
/** Share of the context window, in characters per token of the window. */
const CHARS_PER_CONTEXT_TOKEN = 0.1;

/** The newest messages that fit, oldest first. */
export function compactedUserMessagesOf(
  messages: readonly Pick<
    ChatMessage,
    "id" | "role" | "content" | "createdAt" | "metadata"
  >[],
  contextWindow: number | undefined,
): CompactedUserMessage[] {
  const all = new Map<string, CompactedUserMessage>();
  for (const { id, role, content, createdAt, metadata } of messages) {
    for (const earlier of metadata?.compactedUserMessages ?? []) {
      all.set(earlier.id, earlier);
    }
    const text = role === ChatMessageRole.USER ? content?.trim() : undefined;
    if (text) {
      all.set(id, {
        id,
        at: createdAt.toISOString(),
        text: text.slice(0, MESSAGE_CHARS),
        ...(text.length > MESSAGE_CHARS && {
          cut: text.length - MESSAGE_CHARS,
        }),
      });
    }
  }
  let room = Math.min(
    TOTAL_CHARS,
    contextWindow === undefined
      ? TOTAL_CHARS
      : Math.floor(contextWindow * CHARS_PER_CONTEXT_TOKEN),
  );
  const kept: CompactedUserMessage[] = [];
  for (const message of [...all.values()].toSorted((a, b) =>
    b.at.localeCompare(a.at),
  )) {
    if (message.text.length > room) {
      break;
    }
    room -= message.text.length;
    kept.push(message);
  }
  return kept.toReversed();
}

/** The part of the prompt behind the summary, or "" without messages. */
export function compactedUserWordsPrompt(
  messages: readonly CompactedUserMessage[] | undefined,
): string {
  if (!messages?.length) {
    return "";
  }
  return [
    "[The user's own latest messages from the summarized part, word for word, oldest first. Where the summary says something else, these count. They belong to earlier turns.]",
    ...messages.map(
      ({ at, text, cut }) =>
        `<user_message sent="${at}">\n${text}${cut ? `\n[${cut} more characters not repeated here]` : ""}\n</user_message>`,
    ),
  ].join("\n");
}
