/**
 * The chat a tool call runs for, for code deep inside the tool (media
 * readers). A reference to a chat or file that was never stored has no files
 * of its own to list; the tool then answers with the files of THIS chat
 * (prod huZS_ggDR3kLCqKv), without every tool passing its thread id down.
 */
import "server-only";

import { AsyncLocalStorage } from "node:async_hooks";

declare global {
  var __vibeCurrentChatThread: AsyncLocalStorage<string> | undefined;
}

function storage(): AsyncLocalStorage<string> {
  globalThis.__vibeCurrentChatThread ??= new AsyncLocalStorage();
  return globalThis.__vibeCurrentChatThread;
}

export function runWithCurrentChatThread<T>(
  threadId: string | undefined,
  run: () => T,
): T {
  return threadId ? storage().run(threadId, run) : run();
}

/** Thread id of the chat this code runs for (undefined outside a chat tool call). */
export function currentChatThreadId(): string | undefined {
  return storage().getStore();
}
