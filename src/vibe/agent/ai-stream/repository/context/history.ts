/**
 * Message context pipeline — fetch/hydrate/assemble/decorate stages plus the
 * buildMessageContext / rebuildWithCompactedHistory orchestrators.
 */

import "server-only";

import type { ModelMessage } from "ai";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { MAX_UPLOAD_BYTES } from "next-vibe/core/route/body-limit";
import { mapWithConcurrency } from "next-vibe/core/utils/concurrency";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { ToolExecutionContext } from "../../../../core/execution-context";
import { DefaultFolderId } from "../../../../core/execution-context";
import type { ChatMessage, ToolCall } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import { withChatFilesNote } from "../../../chat/storage/chat-media-names";
import { parseStorageUrl } from "../../../chat/storage/url-utils";
import {
  selectLiveHistory,
  walkBranch,
} from "../../../chat/threads/[threadId]/messages/live-history";
import { MessagesRepository } from "../../../chat/threads/[threadId]/messages/repository";
import { toolCallForReaders } from "../../../chat/threads/[threadId]/messages/tool-calls-for-readers";
import {
  type ChatModelId,
  type ChatModelOption,
  getChatModelById,
} from "../../models";
import {
  CONTEXT_LINE_PREFIX,
  formatAbsoluteTimestamp,
} from "../../system-prompt/builder";
import type { AttachmentPreparationTiming } from "../timing/turn-timing-schema";
import { stripAttachmentsFromMessages } from "./attachments";
import { type MediaPreparation, toAiSdkMessages } from "./convert";
import {
  failedAttemptNote,
  fetchFailedAttemptCalls,
} from "./failed-attempt-calls";
import { attachInlineMedia } from "./inline-media";
import { fetchAncestorBranch } from "./tree-walk";

// ─── Stage: fetch (history DB/incognito, branch walk) ───
// Full-history fetch (DB via MessagesRepository / passed incognito history) lives
// inline in buildMessageContext below. This stage owns the branch walk used by
// the compacting decision.

/**
 * A public chat can be continued by anybody, and a model repeats what it
 * reads. So it gets of another person's closed tool call what that reader
 * sees: the name (chat/threads/[threadId]/messages/tool-calls-for-readers.ts).
 */
function hideOthersToolData(
  history: ChatMessage[],
  rootFolderId: DefaultFolderId,
  userId: string | undefined,
): ChatMessage[] {
  if (rootFolderId !== DefaultFolderId.PUBLIC) {
    return history;
  }
  return history.map((message) => {
    const toolCall = message.metadata?.toolCall;
    if (!toolCall || !message.authorId || message.authorId === userId) {
      return message;
    }
    const shown = toolCallForReaders(toolCall);
    return shown === toolCall
      ? message
      : {
          ...message,
          metadata: {
            ...message.metadata,
            toolCall: {
              ...shown,
              result: "Only the person who ran this tool can see its result.",
            },
          },
        };
  });
}

/**
 * Fetch branch messages by walking up parent chain
 * Works for both server (DB) and incognito (localStorage)
 * Server: Fetches ALL thread messages in ONE query, then filters branch
 */
export async function fetchBranchMessages(params: {
  threadId: string;
  parentMessageId: string | null | undefined;
  isIncognito: boolean;
  messageHistory?: ChatMessage[];
  rootFolderId: DefaultFolderId;
  userId: string | undefined;
  logger: EndpointLogger;
}): Promise<ChatMessage[]> {
  const { threadId, parentMessageId, isIncognito, messageHistory, logger } =
    params;

  if (!parentMessageId) {
    return [];
  }

  if (isIncognito && messageHistory) {
    // For incognito: walk up parent chain in messageHistory array
    const branchMessages = selectLiveHistory(
      walkBranch(messageHistory, parentMessageId),
    );
    logger.debug("[fetchBranchMessages] Incognito branch messages fetched", {
      count: branchMessages.length,
      parentMessageId,
    });
    return branchMessages;
  }
  const branchMessages = await fetchAncestorBranch(
    threadId,
    parentMessageId,
    logger,
  );
  logger.debug("[fetchBranchMessages] Server branch messages fetched", {
    count: branchMessages.length,
    parentMessageId,
    stoppedAtCompacting: branchMessages[0]?.metadata?.isCompacting
      ? branchMessages[0]?.id
      : null,
  });
  return hideOthersToolData(branchMessages, params.rootFolderId, params.userId);
}

/** Stored attachments read at once while the history loads. */
const ATTACHMENT_READ_CONCURRENCY = 6;

// ─── Stage: assemble (synthesize current msg, waiting-confirmation strip) ───
// The waiting-for-confirmation strip operates inline in buildMessageContext
// (splices contextMessages in place). This stage owns the single synthetic
// current-user ChatMessage factory shared by buildMessageContext and
// shouldTriggerCompacting.

/**
 * Construct the synthetic current-user ChatMessage. The user message may not
 * exist in DB yet (compacting check) or is being appended to context
 * (buildMessageContext) - both sites build the identical shape.
 */
export function buildCurrentUserChatMessage(params: {
  id: string;
  threadId: string;
  parentId: string | null;
  role: ChatMessageRole;
  content: string;
  metadata: ChatMessage["metadata"];
  authorId: string | null;
}): ChatMessage {
  return {
    id: params.id,
    threadId: params.threadId,
    parentId: params.parentId,
    sequenceId: params.id,
    role: params.role,
    content: params.content,
    metadata: params.metadata,
    model: null,
    skill: null,
    upvotes: 0,
    downvotes: 0,
    authorId: params.authorId,
    authorName: null,
    isAI: false,
    errorType: null,
    errorMessage: null,
    errorCode: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  } satisfies ChatMessage;
}

// ─── Stage: decorate (vision warning, operation system messages, [Context:] line, trailing) ───
// Vision-warning and operation-specific system messages (answer-as-ai /
// wakeup-resume hints) plus the trailing system message are appended inline in
// buildMessageContext. This stage owns the single [Context:] line factory shared
// by buildMessageContext and rebuildWithCompactedHistory.

/**
 * Build the [Context:] line announcing the upcoming assistant message
 * (short ID, model, optional skill, posted timestamp). Always appended last.
 */
function buildContextLine(params: {
  upcomingAssistantMessageId: string;
  model: ChatModelId;
  skill: string | null;
  upcomingAssistantMessageCreatedAt: Date;
  timezone: string;
  logger: EndpointLogger;
}): string {
  const shortId = params.upcomingAssistantMessageId.slice(-8);
  const metadataParts: string[] = [`ID:${shortId}`];
  metadataParts.push(`Model:${params.model}`);
  if (params.skill) {
    metadataParts.push(`Skill:${params.skill}`);
  }
  const timestamp = formatAbsoluteTimestamp(
    params.upcomingAssistantMessageCreatedAt,
    params.timezone,
    params.logger,
  );
  metadataParts.push(`Posted:${timestamp}`);
  return `${CONTEXT_LINE_PREFIX}${metadataParts.join(" | ")}]`;
}

// ─── Orchestrators (buildMessageContext, rebuildWithCompactedHistory) ───

export type HistoryPreparationTiming = {
  historySource: "client" | "database" | "none";
  historyMessageCount: number;
  branchReadMs?: number;
  attachmentReadMs?: number;
  attachmentReadCount?: number;
  conversionMs: number;
  convertedMessageCount: number;
  /** Pictures and videos the conversion got ready, when there were any. */
  media?: MediaPreparation[];
  firstTurn?: boolean;
  attachments?: AttachmentPreparationTiming[];
};

interface BuildMessageContextParams {
  operation: "send" | "retry" | "edit" | "answer-as-ai" | "wakeup-resume";
  threadId: string | null | undefined;
  parentMessageId: string | null | undefined;
  locale: CountryLanguage;
  content: string;
  role: ChatMessageRole;
  userId: string | undefined;
  isIncognito: boolean;
  rootFolderId: DefaultFolderId;
  messageHistory?: ChatMessage[];
  logger: EndpointLogger;
  timezone: string;
  upcomingResponseContext?: { model: ChatModelId; skill: string | null };
  userMessageMetadata?: {
    attachments?: Array<{
      id: string;
      url: string;
      filename: string;
      mimeType: string;
      size: number;
      data?: string;
    }>;
  };
  hasToolConfirmations?: boolean;
  toolConfirmationResults?: Array<{
    messageId: string;
    sequenceId: string;
    toolCall: ToolCall;
  }>;
  userMessageId: string | null;
  upcomingAssistantMessageId: string;
  upcomingAssistantMessageCreatedAt: Date;
  modelConfig: ChatModelOption;
  /** Pre-built trailing system message string (STT + tasks + memories + favorites), built in builder.ts via generator.ts */
  trailingSystemMessage: string;
  /** Fixture chain of the calling stream — attachment/media downloads bind it. */
  toolExecutionContext: ToolExecutionContext;
  reportHistoryPreparation?: (timing: HistoryPreparationTiming) => void;
}

/**
 * Build complete message context for AI streaming
 * Includes: history, current message, and tool confirmation results
 * Force recompile: 2026-01-01
 */
export async function buildMessageContext(
  params: BuildMessageContextParams,
): Promise<ModelMessage[]> {
  params.logger.debug("[BuildMessageContext] === FUNCTION CALLED ===", {
    operation: params.operation,
    isIncognito: params.isIncognito,
    hasUserId: !!params.userId,
    hasThreadId: !!params.threadId,
    hasUserMessageMetadata: !!params.userMessageMetadata,
    attachmentCount: params.userMessageMetadata?.attachments?.length ?? 0,
  });
  // SECURITY: Reject non-empty messageHistory for non-incognito threads
  // Non-incognito threads must fetch history from database to prevent manipulation
  if (
    !params.isIncognito &&
    params.messageHistory &&
    params.messageHistory.length > 0
  ) {
    params.logger.error(
      "Security violation: messageHistory provided for non-incognito thread",
      {
        operation: params.operation,
        threadId: params.threadId,
        isIncognito: params.isIncognito,
        messageHistoryLength: params.messageHistory.length,
      },
    );
    // Setup refuses this request first (stream-history-for-server-thread).
    // Should another caller get here, the supplied history is ignored: the
    // database history below is the only source for a server thread.
  }

  // Get message history - source depends on mode (incognito: passed, server: DB)
  let history: ChatMessage[] = [];
  let historySource: HistoryPreparationTiming["historySource"] = "none";
  let branchReadMs: number | undefined;
  let attachmentReadMs: number | undefined;
  let attachmentReadCount: number | undefined;

  if (params.isIncognito && params.messageHistory) {
    historySource = "client";
    // Incognito: the passed history, cut to what the last summary left.
    history = selectLiveHistory(params.messageHistory);
    params.logger.debug(
      "[BuildMessageContext] Using passed message history (incognito)",
      {
        operation: params.operation,
        historyLength: history.length,
        originalLength: params.messageHistory.length,
        trimmedAtCompacting: history.length < params.messageHistory.length,
      },
    );
  } else if (!params.isIncognito && params.threadId) {
    historySource = "database";
    const branchReadStartedAt = performance.now();
    // Server: fetch message history from database
    if (
      (params.operation === "answer-as-ai" ||
        params.operation === "wakeup-resume") &&
      params.parentMessageId
    ) {
      // For answer-as-ai/wakeup-resume: walk up parent chain (same as fetchMessageHistory)
      // to respect compacting boundaries.
      history = await MessagesRepository.fetchMessageHistory(
        params.threadId,
        params.logger,
        params.parentMessageId,
      );
    } else {
      // For other operations: fetch history filtered by branch
      history = await MessagesRepository.fetchMessageHistory(
        params.threadId,
        params.logger,
        params.parentMessageId ?? null,
      );
    }
    history = hideOthersToolData(history, params.rootFolderId, params.userId);
    branchReadMs = Math.round(performance.now() - branchReadStartedAt);

    // Legacy document rows can have only the attachment id as a usable
    // storage reference. Modern rows are loaded on demand by the converter.
    const attachmentReadStartedAt = performance.now();
    const threadId = params.threadId;
    const pending = history.flatMap((message) =>
      (message.metadata?.attachments ?? []).filter((attachment) => {
        if (
          !attachment.url ||
          attachment.data ||
          /^(image|audio|video)\//.test(attachment.mimeType) ||
          attachment.size > MAX_UPLOAD_BYTES
        ) {
          return false;
        }
        const ref = parseStorageUrl(attachment.url);
        return (
          !ref || ref.threadId !== threadId || ref.fileId !== attachment.id
        );
      }),
    );
    if (pending.length > 0) {
      const { getStorageAdapter } = await import("../../../chat/storage");
      const storage = getStorageAdapter();
      await mapWithConcurrency(
        pending,
        ATTACHMENT_READ_CONCURRENCY,
        async (attachment): Promise<void> => {
          const file = await storage.readFileBytes(attachment.id, threadId);
          if (file?.bytes.byteLength) {
            attachInlineMedia(attachment, file.bytes);
          }
        },
      );
    }
    attachmentReadMs = Math.round(performance.now() - attachmentReadStartedAt);
    attachmentReadCount = pending.length;

    params.logger.debug(
      "[BuildMessageContext] Fetched message history from DB (server)",
      {
        operation: params.operation,
        historyLength: history.length,
      },
    );
  } else {
    params.logger.debug("[BuildMessageContext] No history (new conversation)", {
      operation: params.operation,
      hasThreadId: !!params.threadId,
    });
  }

  const contextMessages: ChatMessage[] = [...history];

  // Add current user message to context (unless it's answer-as-ai or wakeup-resume)
  const shouldAddCurrentMessage =
    params.operation !== "answer-as-ai" &&
    params.operation !== "wakeup-resume" &&
    (params.content.trim() ||
      (params.userMessageMetadata?.attachments?.length ?? 0) > 0);

  if (shouldAddCurrentMessage && params.userMessageId) {
    const { userMessageId } = params;
    const currentMessage: ChatMessage = buildCurrentUserChatMessage({
      id: userMessageId,
      threadId: params.threadId || "",
      parentId: params.parentMessageId || null,
      role: params.role,
      content: params.content,
      metadata: params.userMessageMetadata || null,
      authorId: params.userId || null,
    });
    contextMessages.push(currentMessage);

    params.logger.debug(
      "[BuildMessageContext] Added current message to context",
      {
        role: params.role,
        hasMetadata: !!params.userMessageMetadata,
        attachmentCount: params.userMessageMetadata?.attachments?.length ?? 0,
      },
    );
  }

  // When processing tool confirmations, strip any waitingForConfirmation tool messages
  // from history - they'll be replaced by the confirmed results via toolConfirmationResults.
  // This ensures AI never sees the waiting_for_confirmation placeholder.
  if (params.hasToolConfirmations && contextMessages.length > 0) {
    const before = contextMessages.length;
    for (let i = contextMessages.length - 1; i >= 0; i--) {
      const msg = contextMessages[i];
      if (
        msg &&
        msg.role === ChatMessageRole.TOOL &&
        "metadata" in msg &&
        msg.metadata?.toolCall?.waitingForConfirmation === true
      ) {
        contextMessages.splice(i, 1);
      }
    }
    params.logger.debug(
      "[BuildMessageContext] Stripped waitingForConfirmation tool messages from confirm stream",
      { before, after: contextMessages.length },
    );
  }

  params.logger.debug("[BuildMessageContext] Built message context", {
    totalMessages: contextMessages.length,
    isIncognito: params.isIncognito,
  });

  let visionWarningMessage: string | null = null;

  if (params.upcomingResponseContext?.model) {
    const modelConfig =
      params.modelConfig ??
      getChatModelById(params.upcomingResponseContext.model);

    // Always run strip logic - it uses supportsAttachmentNatively per-attachment,
    // injects cached text variants, and keeps un-bridged attachments for GapFillExecutor.
    const result = stripAttachmentsFromMessages(
      contextMessages,
      modelConfig.name,
      modelConfig,
    );

    if (result.totalRemoved > 0) {
      visionWarningMessage = result.warningMessage;
      params.logger.debug(
        "[BuildMessageContext] Replaced attachments with cached variants",
        {
          model: modelConfig.name,
          attachmentsReplaced: result.totalRemoved,
          formats: result.formats.join(", "),
        },
      );
    }
  }

  const media: MediaPreparation[] = [];
  const attachments: AttachmentPreparationTiming[] = [];
  const conversionStartedAt = performance.now();
  const messages =
    contextMessages.length > 0
      ? await toAiSdkMessages(
          contextMessages,
          params.logger,
          params.timezone,
          params.rootFolderId,
          params.modelConfig,
          params.operation === "wakeup-resume",
          params.toolExecutionContext,
          params.locale,
          "inline",
          (preparation) => media.push(preparation),
          (preparation) => attachments.push(preparation),
        )
      : [];
  params.reportHistoryPreparation?.({
    historySource,
    historyMessageCount: history.length,
    branchReadMs,
    attachmentReadMs,
    attachmentReadCount,
    conversionMs: Math.round(performance.now() - conversionStartedAt),
    convertedMessageCount: contextMessages.length,
    ...(media.length > 0 && { media }),
    ...(attachments.length > 0 && {
      firstTurn: !params.parentMessageId,
      attachments,
    }),
  });

  params.logger.debug("[BuildMessageContext] Converted to AI SDK format", {
    convertedMessages: messages.length,
  });

  // Strip unsupported file/image parts from ASSISTANT messages in history.
  // Assistant messages can carry generated images (file parts) from previous turns.
  // If the active model doesn't support image input, drop those parts to avoid
  // API errors - GapFill only handles user messages, not assistant history.
  if (params.modelConfig && !params.modelConfig.inputs?.includes("image")) {
    for (const msg of messages) {
      if (msg.role === "assistant" && Array.isArray(msg.content)) {
        const filtered = msg.content.filter((part) => {
          const partType: string = part.type;
          return partType !== "file" && partType !== "image";
        });
        if (filtered.length !== msg.content.length) {
          msg.content = filtered;
        }
      }
    }
  }

  // Add vision warning as system message if needed
  if (visionWarningMessage) {
    messages.push({
      role: "system",
      content: visionWarningMessage,
    });
  }

  // Answer-as-AI on a USER message with no extra instructions: the model simply
  // answers it, exactly like a normal turn. The "respond to the previous AI
  // message" prompt only makes sense when the parent is an AI message.
  // (Independent bug fix - not tied to any feature.)
  const answersUserMessageDirectly =
    history.at(-1)?.role === ChatMessageRole.USER && !params.content.trim();
  if (params.operation === "answer-as-ai" && !answersUserMessageDirectly) {
    const { CONTINUE_CONVERSATION_PROMPT } =
      await import("../../system-prompt/builder");
    const systemContent = params.content.trim()
      ? `${CONTINUE_CONVERSATION_PROMPT}\n\nAdditional instructions: ${params.content}`
      : CONTINUE_CONVERSATION_PROMPT;

    messages.push({ role: "system", content: systemContent });
    params.logger.debug(
      "[BuildMessageContext] Added CONTINUE_CONVERSATION_PROMPT",
      {
        hasAdditionalContent: !!params.content.trim(),
      },
    );
  }
  if (params.operation === "wakeup-resume") {
    messages.push({
      role: "system",
      content:
        "The async background task dispatched earlier has finished. The tool result above is the final outcome. Resume the conversation naturally, following any instructions in the original user message.",
    });
    params.logger.debug(
      "[BuildMessageContext] Added wakeup-resume revival hint",
    );
  }

  if (params.operation === "retry" && !params.isIncognito && params.threadId) {
    const note = failedAttemptNote(
      await fetchFailedAttemptCalls({
        threadId: params.threadId,
        parentMessageId: params.parentMessageId ?? null,
        content: params.content,
        userMessageId: params.userMessageId,
      }),
    );
    if (note) {
      messages.push({ role: "system", content: note });
    }
  }

  // Build [Context:] line for the trailing messages
  let contextLine: string | null = null;
  if (params.upcomingResponseContext) {
    contextLine = buildContextLine({
      upcomingAssistantMessageId: params.upcomingAssistantMessageId,
      model: params.upcomingResponseContext.model,
      skill: params.upcomingResponseContext.skill,
      upcomingAssistantMessageCreatedAt:
        params.upcomingAssistantMessageCreatedAt,
      timezone: params.timezone,
      logger: params.logger,
    });
  }

  // Trailing system message (STT + tasks + memories + favorites), pre-built in builder.ts
  appendTrailingSystemMessages({
    messages,
    // After the conversion above, which gave every stored file its name.
    trailingSystemMessage: withChatFilesNote(
      params.trailingSystemMessage,
      params.toolExecutionContext,
    ),
    contextLine,
    modelConfig: params.modelConfig,
  });

  return messages;
}

/**
 * Append the trailing system message + [Context:] line.
 *
 * Text models get them at the very end (state reminders closest to
 * generation). Native image-output models are far more literal: when the
 * conversation ends in system state dumps instead of the user's generation
 * instruction, they reason about the state instead of producing image tokens.
 * For those models the trailing block is inserted BEFORE the final user
 * message so the instruction stays last.
 */
function appendTrailingSystemMessages(params: {
  messages: ModelMessage[];
  trailingSystemMessage: string;
  contextLine: string | null;
  modelConfig?: ChatModelOption;
}): void {
  const { messages, trailingSystemMessage, contextLine, modelConfig } = params;
  const tail: ModelMessage[] = [];
  if (trailingSystemMessage.trim()) {
    tail.push({ role: "system", content: trailingSystemMessage });
  }
  if (contextLine) {
    tail.push({ role: "system", content: contextLine });
  }
  if (tail.length === 0) {
    return;
  }

  if (modelConfig?.outputs?.includes("image")) {
    const lastUserIdx = messages.findLastIndex((m) => m.role === "user");
    if (lastUserIdx >= 0) {
      messages.splice(lastUserIdx, 0, ...tail);
      return;
    }
  }
  messages.push(...tail);
}

interface RebuildWithCompactedHistoryParams {
  compactedSummary: string;
  compactingMessageId: string;
  currentUserMessage: ChatMessage | null;
  threadId: string;
  isIncognito: boolean;
  messageHistory?: ChatMessage[]; // For incognito mode
  logger: EndpointLogger;
  upcomingAssistantMessageId: string;
  upcomingAssistantMessageCreatedAt: Date;
  model: ChatModelId;
  skill: string | null;
  timezone: string;
  rootFolderId: DefaultFolderId;
  /** Pre-built trailing system message string, built in builder.ts via generator.ts */
  trailingSystemMessage: string;
  locale: CountryLanguage;
  modelConfig?: ChatModelOption;
  /** Fixture chain of the calling stream — attachment/media downloads bind it. */
  toolExecutionContext: ToolExecutionContext;
}

/**
 * Rebuild message history with compacted summary
 * Replaces old messages with compacted summary as system message
 */
export async function rebuildWithCompactedHistory(
  params: RebuildWithCompactedHistoryParams,
): Promise<ModelMessage[] | null> {
  const { compactedSummary, compactingMessageId, currentUserMessage, logger } =
    params;

  // We just compacted everything up to (but not including) the current user message
  // The compacting operation summarized all parent messages in the chain
  // There are no messages "after compacting" - we go straight to the current user message
  const messagesAfterCompacting: ChatMessage[] = [];

  logger.debug("[Compacting] No messages between summary and current message", {
    compactingMessageId,
    isIncognito: params.isIncognito,
  });

  logger.debug("[Compacting] Rebuilding history", {
    compactedSummaryLength: compactedSummary.length,
    messagesAfterCompacting: messagesAfterCompacting.length,
    hasCurrentUserMessage: !!currentUserMessage,
    currentUserMessageContent: currentUserMessage?.content?.slice(0, 100),
    currentUserMessageRole: currentUserMessage?.role,
  });

  // Build new message array for AI
  const messages: ModelMessage[] = [];

  // Add compacted history as system message
  messages.push({
    role: "system",
    content: `Previous conversation summary:\n\n${compactedSummary}`,
  });

  // Convert messages after compacting and current user message
  // Build array of ChatMessages, then convert all at once with context system messages
  const messagesToConvert: ChatMessage[] = [
    ...messagesAfterCompacting,
    ...(currentUserMessage ? [currentUserMessage] : []),
  ];

  if (messagesToConvert.length > 0) {
    const converted = await toAiSdkMessages(
      messagesToConvert,
      logger,
      params.timezone,
      params.rootFolderId,
      params.modelConfig,
      undefined,
      params.toolExecutionContext,
      params.locale,
    );
    messages.push(...converted);
  }

  // Build [Context:] line
  const contextLine = buildContextLine({
    upcomingAssistantMessageId: params.upcomingAssistantMessageId,
    model: params.model,
    skill: params.skill,
    upcomingAssistantMessageCreatedAt: params.upcomingAssistantMessageCreatedAt,
    timezone: params.timezone,
    logger: params.logger,
  });

  const finalMessages = messages.filter(Boolean);
  appendTrailingSystemMessages({
    messages: finalMessages,
    // After the conversion above, which gave every stored file its name.
    trailingSystemMessage: withChatFilesNote(
      params.trailingSystemMessage,
      params.toolExecutionContext,
    ),
    contextLine,
    modelConfig: params.modelConfig,
  });
  return finalMessages;
}
