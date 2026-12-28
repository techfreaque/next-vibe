import "server-only";

/**
 * Whether chats are embedded on this installation (CORTEX_EMBED_CHATS). Every
 * path that turns a chat into a vector asks here: messages, search rows and
 * the backfill. Without vectors a chat is still found by its words.
 */
import { cortexEnv } from "../env";

/** What chats leave in Cortex. Files, skills and tasks are not chats. */
export const CHAT_ROOTS = [
  "/threads",
  "/uploads",
  "/searches",
  "/gens",
] as const;

export function embedsChats(): boolean {
  return cortexEnv.CORTEX_EMBED_CHATS;
}

/** Whether a file at this path, or a search below it, may use the provider. */
export function embedsPath(path: string): boolean {
  return (
    embedsChats() ||
    !CHAT_ROOTS.some((root) => path === root || path.startsWith(`${root}/`))
  );
}
