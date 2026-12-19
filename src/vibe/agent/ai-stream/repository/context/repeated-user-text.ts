/**
 * Send a large user text once, even when the history holds it several times.
 *
 * Prod 2026-12-19 17:20 (GdNYT_CD, eqEh4C17): a new incognito user pasted a
 * 695,712-character text, the first two sends were refused before any model
 * ran (guest credits), they signed up and sent it again. The client's
 * history then carried all three copies: 2.1M characters, 1,267,882 tokens
 * against GLM 5.3 Flash's 1,048,576 window, and the request was rejected
 * although one copy fits easily.
 *
 * Rule: a user text part of at least MIN_CHARS whose exact text appears again
 * in a LATER user message is replaced by a short note. The newest copy, the
 * one the model answers, stays verbatim; nothing else changes.
 *
 * Properties the callers rely on:
 *  - Pure and deterministic (same input, same output), so the token estimate,
 *    the compaction decision and the request all see the same prompt.
 *  - Idempotent: a note is short and never matches a later text.
 *  - Prompt-cache friendly: an earlier copy is rewritten once, when the later
 *    copy arrives, and then stays byte-identical.
 */

import type { ModelMessage } from "ai";

/** User texts below this size are never collapsed (short repeats are normal). */
export const REPEATED_USER_TEXT_MIN_CHARS = 4_000;

export function repeatedUserTextNote(chars: number): string {
  return `[Earlier copy of a ${chars}-character text the user sent again later in this conversation: omitted here, the later copy is complete.]`;
}

function userTexts(message: ModelMessage): string[] {
  if (message.role !== "user") {
    return [];
  }
  if (typeof message.content === "string") {
    return [message.content];
  }
  return message.content.flatMap((part) =>
    part.type === "text" ? [part.text] : [],
  );
}

export function collapseRepeatedUserText(
  messages: ModelMessage[],
  minChars: number = REPEATED_USER_TEXT_MIN_CHARS,
): { messages: ModelMessage[]; collapsedParts: number; savedChars: number } {
  // Texts seen in later user messages, walking from the newest backwards.
  const later = new Set<string>();
  let collapsedParts = 0;
  let savedChars = 0;
  const newestFirst: ModelMessage[] = [];
  for (const message of messages.toReversed()) {
    if (message.role !== "user") {
      newestFirst.push(message);
      continue;
    }
    const collapse = (text: string): string => {
      if (text.length < minChars || !later.has(text)) {
        return text;
      }
      const note = repeatedUserTextNote(text.length);
      collapsedParts++;
      savedChars += text.length - note.length;
      return note;
    };
    const texts = userTexts(message);
    if (typeof message.content === "string") {
      const text = collapse(message.content);
      newestFirst.push(
        text === message.content ? message : { ...message, content: text },
      );
    } else {
      let changed = false;
      const content = message.content.map((part) => {
        if (part.type !== "text") {
          return part;
        }
        const text = collapse(part.text);
        if (text === part.text) {
          return part;
        }
        changed = true;
        return { ...part, text };
      });
      newestFirst.push(changed ? { ...message, content } : message);
    }
    for (const text of texts) {
      if (text.length >= minChars) {
        later.add(text);
      }
    }
  }
  return { messages: newestFirst.toReversed(), collapsedParts, savedChars };
}
