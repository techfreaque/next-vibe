/**
 * Chat history import: alias and limits.
 * Shared by the definition (schema bounds), the parser and the repository.
 */

export const CHAT_IMPORT_ALIAS = "chat-import" as const;

/** Decoded file size limit (a ChatGPT/Claude conversations.json). */
export const CHAT_IMPORT_MAX_BYTES = 50 * 1024 * 1024;
/** Same limit as base64 (web upload) plus room for a data URL prefix. */
export const CHAT_IMPORT_MAX_INPUT_CHARS =
  Math.ceil(CHAT_IMPORT_MAX_BYTES / 3) * 4 + 64;

/** New threads created per run. The rest is picked up by the next run. */
export const CHAT_IMPORT_MAX_CONVERSATIONS = 1000;
/** Messages kept per conversation (active branch, oldest first). */
export const CHAT_IMPORT_MAX_MESSAGES = 2000;
/** Characters kept per message. Longer text is cut with a marker. */
export const CHAT_IMPORT_MAX_MESSAGE_CHARS = 100_000;
/** Characters kept per thread title. */
export const CHAT_IMPORT_MAX_TITLE_CHARS = 200;
/** Title fallback from the first user message. */
export const CHAT_IMPORT_TITLE_FROM_MESSAGE_CHARS = 80;
