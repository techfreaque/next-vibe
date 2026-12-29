/**
 * Message Grouping Utilities
 * Groups messages that are part of the same AI response sequence
 */

import type { ChatMessage, MessageMetadata } from "../../../../db";
import { ChatMessageRole } from "../../../../enum";

/** Sum settled charges. Live step estimates are already included at settlement. */
export function sumGroupCreditCost(
  messages: ReadonlyArray<{ metadata?: MessageMetadata | null }>,
): number | null {
  let total: number | null = null;
  for (const { metadata } of messages) {
    if (metadata?.creditCost !== undefined) {
      total = (total ?? 0) + metadata.creditCost;
    }
  }
  return total;
}

/**
 * Credits the running turn has used so far: the sum of the per-step charges
 * the server emits after every tool step (stepCreditCost). Null until the
 * first step finished. Only for display while the turn streams; once settled
 * the group shows sumGroupCreditCost.
 */
export function sumGroupRunningCost(
  messages: ReadonlyArray<{ metadata?: MessageMetadata | null }>,
): number | null {
  let total: number | null = null;
  for (const { metadata } of messages) {
    if (metadata?.stepCreditCost !== undefined) {
      total = (total ?? 0) + metadata.stepCreditCost;
    }
  }
  return total;
}

/**
 * Grouped message sequence
 * Contains a primary message (first in sequence) and optional continuation messages
 */
export interface MessageGroup {
  primary: ChatMessage; // First message in sequence (shows header/avatar)
  continuations: ChatMessage[]; // Subsequent messages in sequence (no header)
  sequenceId: string | null; // Sequence ID (null for non-sequenced messages)
}

/**
 * A summary that failed leaves its row in the branch and nothing to read. Such
 * a row takes no place in the chat, not even its author line.
 */
export function isFailedSummaryOnly(messages: ChatMessage[]): boolean {
  return messages.every((message) => message.metadata?.compactingFailed);
}

/**
 * Last group built for each primary message object. Every streaming delta
 * replaces one message object, but regrouping used to create new group
 * objects for the WHOLE thread, so every memoized group row re-rendered on
 * every delta. A group whose primary and continuations are the same message
 * objects as last time is returned as the same object instead.
 */
const previousGroups = new WeakMap<ChatMessage, MessageGroup>();

function reuseGroup(group: MessageGroup): MessageGroup {
  const previous = previousGroups.get(group.primary);
  if (
    previous &&
    previous.sequenceId === group.sequenceId &&
    previous.continuations.length === group.continuations.length &&
    previous.continuations.every(
      (message, index) => message === group.continuations[index],
    )
  ) {
    return previous;
  }
  previousGroups.set(group.primary, group);
  return group;
}

/**
 * Group messages by sequence ID
 * Messages with the same sequenceId are grouped together
 * The first message in each group is the primary (shows header)
 * Subsequent messages are continuations (no header)
 * A message the person sent in between ends the group: the rest of the answer
 * stands below it.
 */
export function groupMessagesBySequence(
  messages: ChatMessage[],
): MessageGroup[] {
  const groups: MessageGroup[] = [];
  const sequenceMap = new Map<string, MessageGroup>();

  // Sort messages by createdAt to ensure correct order
  const sortedMessages = [...messages].toSorted(
    (a, b) => a.createdAt.getTime() - b.createdAt.getTime(),
  );

  for (const message of sortedMessages) {
    // If message has no sequenceId, it's a standalone message
    if (!message.sequenceId) {
      groups.push({
        primary: message,
        continuations: [],
        sequenceId: null,
      });
      if (
        message.role === ChatMessageRole.USER &&
        !message.metadata?.isQueued
      ) {
        sequenceMap.clear();
      }
      continue;
    }

    // Check if we already have a group for this sequence
    const existingGroup = sequenceMap.get(message.sequenceId);

    if (existingGroup) {
      // Add to existing group as continuation
      existingGroup.continuations.push(message);
    } else {
      // Create new group with this message as primary
      const newGroup: MessageGroup = {
        primary: message,
        continuations: [],
        sequenceId: message.sequenceId,
      };
      groups.push(newGroup);
      sequenceMap.set(message.sequenceId, newGroup);
    }
  }

  // Unchanged groups keep their identity so memoized rows skip re-rendering.
  return groups.map(reuseGroup);
}
