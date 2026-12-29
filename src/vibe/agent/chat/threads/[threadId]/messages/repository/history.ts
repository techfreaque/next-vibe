/** The branch of a thread a model reads. */

import "server-only";

import { and, eq, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { fetchAncestorBranch } from "../../../../../ai-stream/repository/context/tree-walk";
import {
  CHAT_MESSAGE_COLUMNS,
  type ChatMessage,
  chatMessages,
} from "../../../../db";
import { ChatMessageRole } from "../../../../enum";

/**
 * Fetch message history for a thread, optionally filtered by branch
 * Returns messages in chronological order for AI context
 *
 * Branch filtering logic:
 * - If parentMessageId is null/undefined: Return empty array (new thread root)
 * - If parentMessageId is provided: Traverse UP the tree from that message to root
 *   and return all ancestors in chronological order
 *
 * @param threadId - The thread ID to fetch messages from
 * @param logger - Logger instance
 * @param parentMessageId - Optional parent message ID to filter by branch
 * @returns Array of messages in AI SDK format
 */
export async function fetchMessageHistory(
  threadId: string,
  logger: EndpointLogger,
  parentMessageId: string | null,
): Promise<ChatMessage[]> {
  // If no parent message, this is a new root message - return empty history
  if (!parentMessageId) {
    logger.debug("No parent message - returning empty history (new root)", {
      threadId,
    });
    return [];
  }

  // Walk the ancestor chain via the shared fetchAncestorBranch utility.
  // Stops at a successful compacting boundary; returns rows oldest-first.
  // After the walk, a single extra query fetches sibling tool messages
  // (parallel tool calls from the same assistant turn) if needed.
  const branchMessages = await fetchAncestorBranch(
    threadId,
    parentMessageId,
    logger,
  );

  // Sibling tool messages: if the starting parent is a tool message, other tool
  // messages from the same assistant turn share the same parentId. We need them
  // all so the model sees the complete parallel batch. Fetch only their IDs first,
  // then their full rows — avoids loading unrelated messages.
  const parentMsg = branchMessages.find((m) => m.id === parentMessageId);
  if (parentMsg?.role === ChatMessageRole.TOOL && parentMsg.parentId) {
    const siblingAssistantParentId = parentMsg.parentId;
    // Check if any siblings exist that aren't already in the branch
    const branchIds = new Set(branchMessages.map((m) => m.id));
    const siblings = await db
      .select(CHAT_MESSAGE_COLUMNS)
      .from(chatMessages)
      .where(
        and(
          sql`/* ai-sibling-tools */ true`,
          eq(chatMessages.threadId, threadId),
          eq(chatMessages.parentId, siblingAssistantParentId),
          eq(chatMessages.role, ChatMessageRole.TOOL),
        ),
      );
    // By time, next to the batch at the end of the branch. The branch itself
    // keeps its order: kept messages are older than their summary.
    for (const sibling of siblings) {
      if (!branchIds.has(sibling.id)) {
        const before = branchMessages.findLastIndex(
          (m) =>
            m.id === siblingAssistantParentId ||
            m.createdAt.getTime() <= sibling.createdAt.getTime(),
        );
        branchMessages.splice(before + 1, 0, sibling);
      }
    }
  }

  logger.debug("Fetched branch message history via recursive CTE", {
    threadId,
    branchMessageCount: branchMessages.length,
    parentMessageId,
    stoppedAtCompacting: branchMessages[0]?.metadata?.isCompacting === true,
  });

  return branchMessages;
}
