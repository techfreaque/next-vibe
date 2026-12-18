import type { DefaultFolderId } from "next-vibe/core/execution-context";

/**
 * "Share this chat" from inside a chat: attach the thread the call runs in.
 *
 * The thread fields are hidden, so an AI call to the contact form sets
 * shareThread but never names a thread. The handler rejected it after the
 * user had confirmed the call (prod wVCqaYK4 2026-12-18, private thread).
 * An explicit threadId (web "Send to support", CLI, MCP) always wins.
 */
export function withCurrentChatThread<
  T extends {
    shareThread?: boolean;
    threadId?: string;
    threadRootFolderId?: DefaultFolderId;
  },
>(
  data: T,
  current: { threadId: string | undefined; rootFolderId: DefaultFolderId },
): T {
  if (!data.shareThread || data.threadId || !current.threadId) {
    return data;
  }
  return {
    ...data,
    threadId: current.threadId,
    threadRootFolderId: current.rootFolderId,
  };
}
