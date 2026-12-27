import { DefaultFolderId } from "next-vibe/core/execution-context";

export const THREAD_MESSAGES_ALIAS = "thread-messages" as const;
export const THREAD_MESSAGE_SEARCH_TOOL =
  "vibe_agent_chat_threads_threadId_messages_search_GET" as const;

/** The publisher and a sender waiting for its first event must choose the same channel. */
export function messagesUseResourceChannel(root: DefaultFolderId): boolean {
  return root === DefaultFolderId.PUBLIC || root === DefaultFolderId.SHARED;
}
