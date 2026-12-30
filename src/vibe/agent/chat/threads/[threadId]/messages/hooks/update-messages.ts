"use client";

/**
 * Message cache helpers - minimal imperative writes for cases the framework
 * event system cannot handle: optimistic inserts, delete, vote, history pagination,
 * and HTTP-error messages.
 *
 * All streaming state (content-delta, message-created, stream-finished, …) is
 * handled declaratively by the event declarations in definition.ts - no manual
 * writes needed for those.
 */

import { DefaultFolderId } from "next-vibe/core/execution-context";
import { success } from "next-vibe/core/route/response.schema";
import {
  registerPageBusyProbe,
  registerReloadKeeps,
} from "next-vibe/logger/page-busy";
import type { EndpointLogger } from "next-vibe/logger/types";
import { getCurrentPathname } from "next-vibe/ui/lib/location";
import { apiClient, queryClient } from "next-vibe/unified-ui/hooks/store";
import { z } from "zod";

import { useAIStreamStore } from "../../../../../ai-stream/stream/hooks/store";
import type { ChatMessage } from "../../../../db";
import { ChatMessageRole, ThreadStreamingState } from "../../../../enum";
import messagesDefinition from "../definition";
import { DOM_IDS } from "../widget/layout";

// ─── Page busy (stale-tab reload) ─────────────────────────────────────────────

const streamingThreadSchema = z.object({
  success: z.literal(true),
  data: z.object({ streamingState: z.enum(ThreadStreamingState) }),
});

/**
 * An AI reply is running on any thread this page holds: a sent turn waiting
 * for its first event, an incognito stream, or a cached thread whose
 * streamingState is not idle. A stale tab never reloads under it.
 */
export function isAiReplyActive(): boolean {
  const { pendingThreads, incognitoStreams } = useAIStreamStore.getState();
  if (pendingThreads.size > 0 || incognitoStreams.size > 0) {
    return true;
  }
  return queryClient
    .getQueryCache()
    .getAll()
    .some((query) => {
      const cached = streamingThreadSchema.safeParse(query.state.data);
      return (
        cached.success &&
        cached.data.data.streamingState !== ThreadStreamingState.IDLE
      );
    });
}

registerPageBusyProbe("ai-stream", isAiReplyActive);

// An incognito chat lives in this browser only: it never reloads by itself.
registerPageBusyProbe("incognito", () => {
  const [, , section, rootFolderId] = getCurrentPathname().split("/");
  return (
    section === "threads" &&
    z.enum(DefaultFolderId).safeParse(rootFolderId).data ===
      DefaultFolderId.INCOGNITO
  );
});

// A chat opens at its newest message.
registerReloadKeeps({
  text: () => false,
  scroll: ({ id, atEnd }) => atEnd && id === DOM_IDS.MESSAGES_CONTAINER,
});

// ─── Core write ───────────────────────────────────────────────────────────────

function writeMessages(
  threadId: string,
  rootFolderId: DefaultFolderId,
  logger: EndpointLogger,
  updater: (messages: ChatMessage[]) => ChatMessage[],
): void {
  apiClient.updateEndpointData(
    messagesDefinition.GET,
    logger,
    (old) => {
      const existing = old?.success ? old.data.messages : [];
      const updated = updater(existing);
      if (!old?.success && updated.length === 0) {
        // Nothing to remove from a list that is not loaded: an invented empty
        // success would show the thread as empty.
        return old;
      }
      return success({
        ...(old?.success ? old.data : undefined),
        streamingState: old?.success
          ? old.data.streamingState
          : ThreadStreamingState.IDLE,
        backgroundTasks: old?.success ? old.data.backgroundTasks : [],
        messages: updated,
      });
    },
    { urlPathParams: { threadId }, requestData: { rootFolderId } },
  );
}

// ─── Public helpers ───────────────────────────────────────────────────────────

export function upsertMessage(
  threadId: string,
  rootFolderId: DefaultFolderId,
  logger: EndpointLogger,
  message: ChatMessage,
): void {
  writeMessages(threadId, rootFolderId, logger, (msgs) => {
    const idx = msgs.findIndex((m) => m.id === message.id);
    if (idx === -1) {
      return [...msgs, message];
    }
    const next = [...msgs];
    next[idx] = message;
    return next;
  });
}

/**
 * Patch specific keys inside a message's metadata object without replacing
 * the entire metadata. Used by the files-uploaded event to replace attachments
 * without triggering the id-based array merger that would duplicate images.
 */
export function writeMessagesMetadataPatch(
  threadId: string,
  rootFolderId: DefaultFolderId,
  logger: EndpointLogger,
  messageId: string,
  metadataPatch: Partial<NonNullable<ChatMessage["metadata"]>>,
): void {
  writeMessages(threadId, rootFolderId, logger, (msgs) =>
    msgs.map((m) =>
      m.id === messageId
        ? {
            ...m,
            metadata: { ...(m.metadata ?? {}), ...metadataPatch },
            updatedAt: new Date(),
          }
        : m,
    ),
  );
}

export function patchMessage(
  threadId: string,
  rootFolderId: DefaultFolderId,
  logger: EndpointLogger,
  messageId: string,
  patch: Partial<ChatMessage>,
): void {
  writeMessages(threadId, rootFolderId, logger, (msgs) =>
    msgs.map((m) =>
      m.id === messageId ? { ...m, ...patch, updatedAt: new Date() } : m,
    ),
  );
}

export function removeMessage(
  threadId: string,
  rootFolderId: DefaultFolderId,
  logger: EndpointLogger,
  messageId: string,
): void {
  writeMessages(threadId, rootFolderId, logger, (msgs) => {
    const target = msgs.find((m) => m.id === messageId);
    const targetParentId = target?.parentId ?? null;
    return msgs
      .filter((m) => m.id !== messageId)
      .map((m) =>
        m.parentId === messageId ? { ...m, parentId: targetParentId } : m,
      );
  });
}

/** Remove optimistic placeholders with matching parentId across all folder caches. */
export function removeOptimisticByParentId(
  threadId: string,
  parentId: string,
  logger: EndpointLogger,
): void {
  for (const folderId of Object.values(DefaultFolderId)) {
    writeMessages(threadId, folderId, logger, (msgs) =>
      msgs.filter(
        (m) => !(m.metadata?.isOptimistic && m.parentId === parentId),
      ),
    );
  }
}

/** Remove ALL optimistic placeholders from the thread across all folder caches.
 * Used when an error arrives mid-stream - any dangling optimistic assistants must go. */
export function removeAllOptimistic(
  threadId: string,
  logger: EndpointLogger,
): void {
  for (const folderId of Object.values(DefaultFolderId)) {
    writeMessages(threadId, folderId, logger, (msgs) =>
      msgs.filter((m) => !m.metadata?.isOptimistic),
    );
  }
}

/**
 * Wipe content of streaming AI messages so the UI stops showing new tokens
 * immediately after the user clicks cancel. The server abort will follow
 * within ~1 RTT; this just makes the visual stop instant.
 * Only clears non-error AI/tool messages that have partial content.
 */
export function clearStreamingMessages(
  threadId: string,
  rootFolderId: DefaultFolderId,
  logger: EndpointLogger,
): void {
  writeMessages(threadId, rootFolderId, logger, (msgs) =>
    msgs.map((m) =>
      (m.role === ChatMessageRole.ASSISTANT ||
        m.role === ChatMessageRole.TOOL) &&
      !m.errorType &&
      m.content
        ? { ...m, content: "" }
        : m,
    ),
  );
  logger.debug("Cleared streaming message content after cancel", { threadId });
}

/** Read-only cache access - for incognito persistence and error handling. */
export function getCachedMessages(
  threadId: string,
  rootFolderId: DefaultFolderId,
  logger: EndpointLogger,
): ChatMessage[] {
  const data = apiClient.getEndpointData(messagesDefinition.GET, logger, {
    urlPathParams: { threadId },
    requestData: { rootFolderId },
  });
  return data?.success ? data.data.messages : [];
}

/** The run whose answer this page shows as running, if it knows one. */
export function getVisibleRunId(
  threadId: string,
  rootFolderId: DefaultFolderId,
  logger: EndpointLogger,
): string | undefined {
  const cached = apiClient.getEndpointData(messagesDefinition.GET, logger, {
    urlPathParams: { threadId },
    requestData: { rootFolderId },
  });
  return cached?.success &&
    cached.data.streamingState !== ThreadStreamingState.IDLE
    ? (cached.data.streamingRunId ?? undefined)
    : undefined;
}

/**
 * Undo an optimistic send that the server refused before it started (e.g. a
 * 402 credit refusal or 403 consent refusal shown outside the thread): drops
 * optimistic placeholders and the unsent user message, inserting nothing.
 */
export function discardOptimisticTurn(
  threadId: string,
  rootFolderId: DefaultFolderId,
  logger: EndpointLogger,
  userMessageId?: string | null,
): void {
  const msgs = getCachedMessages(threadId, rootFolderId, logger);
  for (const m of msgs) {
    if (m.metadata?.isOptimistic) {
      removeMessage(threadId, rootFolderId, logger, m.id);
    }
  }
  if (userMessageId) {
    const unsentUserMsg = msgs.find(
      (m) =>
        m.id === userMessageId &&
        m.role === ChatMessageRole.USER &&
        !m.metadata?.isOptimistic,
    );
    if (unsentUserMsg) {
      removeMessage(threadId, rootFolderId, logger, unsentUserMsg.id);
    }
    return;
  }
  // Exclude optimistic placeholders before finding the leaf: the optimistic
  // assistant placeholder is inserted after the optimistic user message and
  // can carry a newer createdAt timestamp.
  const leafMsg = msgs
    .filter((m) => !m.metadata?.isOptimistic)
    .toSorted(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )[0];
  if (leafMsg?.role === ChatMessageRole.USER) {
    removeMessage(threadId, rootFolderId, logger, leafMsg.id);
  }
}

/**
 * The unsent user message of a failed send: the given id, or (callers that do
 * not know it) a voice message still waiting for its transcript. Only a row
 * without replies counts: a confirmed turn is never removed.
 */
function isUnsentUserMessage(
  message: ChatMessage,
  msgs: readonly ChatMessage[],
  failedUserMessageId: string | null,
): boolean {
  return (
    message.role === ChatMessageRole.USER &&
    (failedUserMessageId
      ? message.id === failedUserMessageId
      : message.metadata?.isTranscribing === true) &&
    !msgs.some((m) => m.parentId === message.id && !m.metadata?.isOptimistic)
  );
}

/**
 * Insert an error message at the current branch leaf.
 * De-dupes: if the leaf is already an ERROR message, patches it in place.
 * Always reverts the failed send first (its optimistic user message and
 * assistant placeholder), also when the server's own error card arrived
 * before the HTTP answer: the error then hangs off the same parent the
 * server used, never beside a stale "transcribing" bubble as a second branch.
 */
export function addErrorMessageToChat(
  threadId: string,
  rootFolderId: DefaultFolderId,
  content: string,
  errorType: string,
  errorCode: string | null = null,
  sequenceId: string | null = null,
  logger: EndpointLogger,
  clientStreamFailure?: NonNullable<
    ChatMessage["metadata"]
  >["clientStreamFailure"],
  failedUserMessageId: string | null = null,
): string {
  const cached = getCachedMessages(threadId, rootFolderId, logger);
  // Incognito saves the user message to local storage before the POST so a
  // transport loss never drops the prompt (T-170, prod MC8EMYt1tqiS9GYk:
  // Android WiFi upload cut mid-body while hidden). Keep that user message in
  // the thread, hang the error card off it so Retry targets this exact turn,
  // and persist the card in incognito storage so it survives tab reloads.
  const preservedIncognitoUserMessage =
    rootFolderId === DefaultFolderId.INCOGNITO &&
    failedUserMessageId !== null &&
    (errorType === "HTTP_ERROR" ||
      clientStreamFailure?.reportedByTransport === true)
      ? cached.find(
          (m) =>
            m.id === failedUserMessageId &&
            m.role === ChatMessageRole.USER &&
            !m.metadata?.isTranscribing,
        )
      : undefined;

  const unsent = preservedIncognitoUserMessage
    ? []
    : cached.filter((m) => isUnsentUserMessage(m, cached, failedUserMessageId));
  for (const m of cached) {
    if (m.metadata?.isOptimistic) {
      removeMessage(threadId, rootFolderId, logger, m.id);
    }
  }
  for (const m of unsent) {
    removeMessage(threadId, rootFolderId, logger, m.id);
  }
  const removedIds = new Set(unsent.map((m) => m.id));
  const msgs = cached.filter(
    (m) => !m.metadata?.isOptimistic && !removedIds.has(m.id),
  );
  // The leaf is the newest REAL message left after the revert.
  const leafMsg = msgs.toSorted(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )[0];

  if (
    !preservedIncognitoUserMessage &&
    leafMsg?.role === ChatMessageRole.ERROR
  ) {
    patchMessage(threadId, rootFolderId, logger, leafMsg.id, {
      content,
      errorType,
      errorMessage: content,
      errorCode,
      metadata: {
        ...leafMsg.metadata,
        clientStreamFailure,
      },
    });
    return leafMsg.id;
  }

  let errorParentId: string | null =
    preservedIncognitoUserMessage?.id ??
    unsent[0]?.parentId ??
    leafMsg?.id ??
    null;
  if (
    !preservedIncognitoUserMessage &&
    !unsent[0] &&
    leafMsg?.role === ChatMessageRole.USER
  ) {
    errorParentId = leafMsg.parentId;
    removeMessage(threadId, rootFolderId, logger, leafMsg.id);
  }

  const errorMessageId = crypto.randomUUID();
  const errorMessage: ChatMessage = {
    id: errorMessageId,
    threadId,
    role: ChatMessageRole.ERROR,
    content,
    parentId: errorParentId,
    sequenceId,
    authorId: "system",
    authorName: null,
    isAI: false,
    model: null,
    skill: null,
    errorType,
    errorMessage: content,
    errorCode,
    // Never committed server-side: the next send must not chain off this id
    // (send-message skips local-only messages when resolving the parent).
    metadata: { isLocalOnly: true, clientStreamFailure },
    upvotes: 0,
    downvotes: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  upsertMessage(threadId, rootFolderId, logger, errorMessage);
  if (preservedIncognitoUserMessage) {
    void import("../../../../incognito/storage")
      .then(({ saveMessage }) => saveMessage(errorMessage, logger))
      .catch(() => {
        /* local storage unavailable; in-memory error bubble still shows */
      });
  }
  return errorMessageId;
}
