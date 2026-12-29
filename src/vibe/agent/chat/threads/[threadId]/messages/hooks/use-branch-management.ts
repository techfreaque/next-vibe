/**
 * Branch Management Hook
 * Derives branchIndices from leafMessageId and the loaded message set.
 * Branch switching updates the URL ?message= param (persistent, linkable).
 *
 * The leaf message ID is the single source of truth for which branch is shown.
 * Every ancestor is uniquely determined by walking up the parentId chain.
 */

"use client";

import type { EndpointLogger } from "next-vibe/logger/types";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";

import type { ChatMessage } from "../../../../db";
import type { ChatNavigationState } from "../../../../hooks/use-chat-navigation-store";

export const BRANCH_INDEX_KEY = "__root__";

interface UseBranchManagementProps {
  /** All messages loaded in the current branch window */
  activeThreadMessages: ChatMessage[];
  /** The current leaf message ID */
  leafMessageId: string | null;
  /** Callback to update the leaf message ID */
  setLeafMessageId: ChatNavigationState["setLeafMessageId"];
  /** The active thread ID */
  threadId: string;
  logger: EndpointLogger;
}

interface UseBranchManagementReturn {
  /** Map of parentId → selected child index, derived from leafMessageId */
  branchIndices: Record<string, number>;
  /** Switch branch: find the index-th sibling of children of parentId, update URL */
  handleSwitchBranch: (parentMessageId: string, branchIndex: number) => void;
}

const EMPTY_BRANCH_INDICES: Record<string, number> = {};

/**
 * Derive branchIndices by walking UP from leafMessageId through loaded messages.
 * For each node, find its index among its siblings (sorted by createdAt).
 */
export function deriveBranchIndices(
  messages: ChatMessage[],
  leafMessageId: string | null,
): Record<string, number> {
  if (!leafMessageId || messages.length === 0) {
    return EMPTY_BRANCH_INDICES;
  }

  const byId = new Map<string, ChatMessage>();
  for (const msg of messages) {
    byId.set(msg.id, msg);
  }

  // Build parentId → children (sorted by createdAt)
  const childrenByParent = new Map<string | null, ChatMessage[]>();
  for (const msg of messages) {
    const key = msg.parentId ?? null;
    const arr = childrenByParent.get(key) ?? [];
    arr.push(msg);
    childrenByParent.set(key, arr);
  }
  for (const [key, arr] of childrenByParent.entries()) {
    childrenByParent.set(
      key,
      arr.toSorted((a, b) => a.createdAt.getTime() - b.createdAt.getTime()),
    );
  }

  const indices: Record<string, number> = {};

  // Walk up from leaf. `visited` stops a corrupt parentId cycle: without it a
  // cyclic thread pins the SSR renderer at 100% CPU forever.
  const visited = new Set<string>();
  let currentId: string | null = leafMessageId;
  while (currentId && !visited.has(currentId)) {
    visited.add(currentId);
    const msg = byId.get(currentId);
    if (!msg) {
      break;
    }

    const siblings = childrenByParent.get(msg.parentId ?? null) ?? [];
    // Only record real branches - parallel tool calls share the same non-null sequenceId
    // and must NOT trigger branch navigation or URL updates.
    // User messages always have sequenceId=null, so null-only sets are real branches.
    const seqs = new Set(siblings.map((s) => s.sequenceId));
    const allSameNonNull = seqs.size === 1 && !seqs.has(null);
    const isRealBranch = siblings.length > 1 && !allSameNonNull;
    if (isRealBranch) {
      const idx = siblings.findIndex((s) => s.id === currentId);
      const key = msg.parentId ?? BRANCH_INDEX_KEY;
      if (idx >= 0) {
        indices[key] = idx;
      }
    }

    currentId = msg.parentId;
  }

  return Object.keys(indices).length > 0 ? indices : EMPTY_BRANCH_INDICES;
}

/**
 * A batch can contain a live continuation or an older history page. Follow
 * newly loaded children from the selected leaf to tell the two apart.
 */
export function findNewBranchContinuation(
  messages: ChatMessage[],
  previousIds: ReadonlySet<string>,
  leafMessageId: string,
): string | null {
  const newChildren = new Map<string, ChatMessage[]>();
  for (const message of messages) {
    if (
      !message.parentId ||
      previousIds.has(message.id) ||
      message.metadata?.isOptimistic
    ) {
      continue;
    }
    const children = newChildren.get(message.parentId) ?? [];
    children.push(message);
    newChildren.set(message.parentId, children);
  }

  const pending = [leafMessageId];
  const visited = new Set(pending);
  let latest: ChatMessage | undefined;
  while (pending.length > 0) {
    const parentId = pending.pop();
    for (const child of newChildren.get(parentId ?? "") ?? []) {
      if (visited.has(child.id)) {
        continue;
      }
      visited.add(child.id);
      pending.push(child.id);
      if (!latest || child.createdAt >= latest.createdAt) {
        latest = child;
      }
    }
  }
  return latest?.id ?? null;
}

export function useBranchManagement({
  activeThreadMessages,
  leafMessageId,
  setLeafMessageId,
  threadId,
  logger,
}: UseBranchManagementProps): UseBranchManagementReturn {
  // Derive branchIndices from the leaf + loaded messages (local - for branch navigator rendering)
  const branchIndices = useMemo(
    () => deriveBranchIndices(activeThreadMessages, leafMessageId),
    [activeThreadMessages, leafMessageId],
  );

  // Stable identity: only changes when the SET of message IDs changes, not on content deltas.
  // This prevents the auto-switch effect from running on every streaming token update.
  const messageIds = useMemo(
    () => activeThreadMessages.map((m) => m.id).join(","),
    [activeThreadMessages],
  );

  // Keep a ref to the full messages array so the effect can read it without
  // taking it as a dependency (avoiding re-runs on content-only updates).
  const activeThreadMessagesRef = useRef(activeThreadMessages);

  // Track message IDs to detect new messages for auto-switch
  const prevMessageIdsRef = useRef<{
    threadId: string;
    ids: Set<string>;
  } | null>(null);
  const leafMessageIdRef = useRef(leafMessageId);

  // Sync latest-value refs after render (layout effects run before passive effects)
  useLayoutEffect(() => {
    activeThreadMessagesRef.current = activeThreadMessages;
    leafMessageIdRef.current = leafMessageId;
  });

  /**
   * Auto-switch to new leaf when a new message arrives.
   * Depends on `messageIds` (stable string) rather than `activeThreadMessages`
   * so it only fires when the set of IDs changes - not on every content delta.
   */
  useEffect(() => {
    if (!threadId) {
      return;
    }

    const currentIds = new Set(messageIds ? messageIds.split(",") : []);
    const previous = prevMessageIdsRef.current;
    prevMessageIdsRef.current = { threadId, ids: currentIds };

    const currentLeaf = leafMessageIdRef.current;
    if (
      !currentLeaf ||
      previous?.threadId !== threadId ||
      previous.ids.size === 0
    ) {
      return;
    }
    const newLeaf = findNewBranchContinuation(
      activeThreadMessagesRef.current,
      previous.ids,
      currentLeaf,
    );
    if (newLeaf) {
      logger.debug("[BranchManagement] Auto-switching to new leaf", {
        newLeaf,
        threadId,
      });
      setLeafMessageId(newLeaf, "preserve");
    }
  }, [messageIds, threadId, logger, setLeafMessageId]);

  /**
   * Switch branch: find the index-th sibling of children of parentMessageId,
   * then walk DOWN locally to find the true leaf of that branch.
   * Update URL to that leaf.
   *
   * Walking down locally is correct because the server returns ALL branch paths
   * in the chunk - every sibling and all their descendants are in the loaded set.
   */
  const handleSwitchBranch = useCallback(
    (parentMessageId: string, branchIndex: number): void => {
      // Build children map (sorted by createdAt ascending)
      // Use the ref so this callback stays stable across streaming deltas -
      // it only needs a new identity when threadId or setLeafMessageId change.
      const loaded = activeThreadMessagesRef.current;
      const ids = new Set(loaded.map((message) => message.id));
      const childrenByParent = new Map<string | null, ChatMessage[]>();
      for (const msg of loaded) {
        const key = msg.parentId && ids.has(msg.parentId) ? msg.parentId : null;
        const arr = childrenByParent.get(key) ?? [];
        arr.push(msg);
        childrenByParent.set(key, arr);
      }
      for (const [key, arr] of childrenByParent.entries()) {
        childrenByParent.set(
          key,
          arr.toSorted((a, b) => a.createdAt.getTime() - b.createdAt.getTime()),
        );
      }

      // Get the children of the fork point
      const parentKey =
        parentMessageId === BRANCH_INDEX_KEY ? null : parentMessageId;
      const children = childrenByParent.get(parentKey) ?? [];
      const clamped = Math.min(Math.max(0, branchIndex), children.length - 1);
      const targetSibling = children[clamped];

      if (!targetSibling) {
        return;
      }

      // Walk DOWN from the target sibling to find the true leaf.
      // Always follow the latest child (by createdAt) at each level.
      // The chunk contains ALL branch paths so this walk is complete.
      let trueLeafId = targetSibling.id;
      let currentId = targetSibling.id;
      const visited = new Set<string>();
      while (!visited.has(currentId)) {
        visited.add(currentId);
        const kids = childrenByParent.get(currentId);
        if (!kids || kids.length === 0) {
          break;
        }
        // kids is sorted ascending - take the last one (latest)
        const latestKid = kids[kids.length - 1];
        if (!latestKid) {
          break;
        }
        trueLeafId = latestKid.id;
        currentId = latestKid.id;
      }

      logger.debug("[BranchManagement] Switching branch", {
        parentMessageId,
        branchIndex,
        sibling: targetSibling.id,
        trueLeaf: trueLeafId,
        threadId,
      });

      setLeafMessageId(trueLeafId);
    },
    [threadId, logger, setLeafMessageId],
  );

  return { branchIndices, handleSwitchBranch };
}
