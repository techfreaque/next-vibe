/** Puts the message of a turn into its thread, creating the thread if it is new. */

import "server-only";

import { success } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
} from "next-vibe/core/route/response.schema";

import type { ToolExecutionContext } from "../../../../core/execution-context";
import { ThreadStreamingState } from "../../../chat/enum";
import { ThreadsRepository } from "../../../chat/threads/repository";
import {
  rememberThreadSlot,
  type resolveTurnSlot,
} from "../../../skills/resolve/turn-slot";
import type { AiStreamPostRequestOutput } from "../../stream/definition";
import {
  createUserMessageWithAttachments,
  processOperation,
} from "../intake/messages";
import type { ModalityResolver } from "../model-choice/modality-resolver";
import { registerOwnedRun } from "../run-state/run-heartbeat";
import type { AiStreamSetupParams } from "./setup";

type Loaded<T> = T extends { success: true; data: infer D } ? D : never;
type Operation = Loaded<Awaited<ReturnType<typeof processOperation>>>;
type UserMessage = Loaded<
  Awaited<ReturnType<typeof createUserMessageWithAttachments>>
>;

export interface OpenedThread {
  thread: Loaded<Awaited<ReturnType<typeof ThreadsRepository.ensureThread>>>;
  effectiveThreadId: Operation["threadId"];
  effectiveContent: Operation["content"];
  effectiveRole: Operation["role"];
  voiceTranscription: Operation["voiceTranscription"];
  /** Null when the turn answers without a new message of the person. */
  userMessageId: string | null;
  effectiveParentMessageId: Operation["parentMessageId"];
  userMessageCreatedAt: Date;
  userMessage: UserMessage;
  userMessageMetadata:
    | { attachments?: UserMessage["attachmentMetadata"]; memoryDisabled?: true }
    | undefined;
  /** Time spent on the message's embedding, for the prompt warning. */
  userEmbedStages: ReadonlyMap<string, number>;
  /** Resolves when a search finds the new message. */
  messageEmbedReady: Promise<void>;
}

export async function openThread({
  params,
  data,
  isIncognito,
  isInteractive,
  streamRunId,
  favorite,
  sttModelSelection,
  toolExecutionContext,
}: {
  params: AiStreamSetupParams;
  data: AiStreamPostRequestOutput;
  isIncognito: boolean;
  isInteractive: boolean;
  streamRunId: string;
  favorite: Awaited<ReturnType<typeof resolveTurnSlot>>;
  sttModelSelection: ReturnType<typeof ModalityResolver.resolveSttSelection>;
  toolExecutionContext: ToolExecutionContext;
}): Promise<ResponseType<OpenedThread>> {
  const { timing, locale, logger, user, userId, leadId, aiStreamT } = params;
  // Process operation and handle audio transcription
  const endThreadAndUserMessage = timing.phase("threadAndUserMessage");
  const operationStartedAt = performance.now();
  const operationResult = await processOperation({
    operation: data.operation,
    data,
    user,
    locale,
    logger,
    sttModelSelection,
    toolExecutionContext,
  });
  const operationMs = Math.round(performance.now() - operationStartedAt);

  if (!operationResult.success) {
    return operationResult;
  }

  const {
    threadId: effectiveThreadId,
    parentMessageId: requestedParentMessageId,
    content: effectiveContent,
    role: effectiveRole,
    voiceTranscription,
  } = operationResult.data;
  const threadStartedAt = performance.now();
  const threadResult = await ThreadsRepository.ensureThread({
    threadId: effectiveThreadId,
    rootFolderId: data.rootFolderId,
    subFolderId: data.subFolderId,
    userId,
    leadId,
    isIncognito,
    allowGuestBackgroundCreation: params.allowGuestBackgroundCreation,
    threadTitle: params.threadTitle,
    openingText: effectiveContent,
    logger,
    user,
    locale,
    originInstanceId: params.originInstanceId ?? null,
    // A foreign copy (relay executor landing) NEVER re-routes its loop — the
    // loop is exactly here, so the column must stay NULL or a later revival
    // (wakeUp/auto-queue re-entry) would read the folder-derived instance and
    // relay itself away. Locally-pinned loops get NULL from the creation
    // stamp itself (the connection's loopLocation setting).
    ...(params.originInstanceId ? { loopInstanceId: null } : {}),
    syncEligible: params.syncEligible ?? true,
    parentThreadId: params.parentThreadId ?? null,
    streamingRunId: streamRunId,
  });
  const ensureThreadMs = Math.round(performance.now() - threadStartedAt);

  if (!threadResult.success) {
    // FORBIDDEN / NOT_FOUND are caller-state outcomes (bad thread id, no
    // access) - only unexpected failures belong in the error log.
    const expected =
      threadResult.errorType === ErrorResponseTypes.FORBIDDEN ||
      threadResult.errorType === ErrorResponseTypes.NOT_FOUND;
    logger[expected ? "warn" : "error"]("Failed to ensure thread", {
      message: threadResult.message,
      errorType: threadResult.errorType,
      threadId: effectiveThreadId,
      userId: userId ?? null,
      isPublic: user.isPublic,
      rootFolderId: data.rootFolderId,
      subFolderId: data.subFolderId ?? null,
      operation: data.operation,
      model: data.model,
    });
    if (threadResult.errorType === ErrorResponseTypes.FORBIDDEN) {
      // A bare "Forbidden" toast told the user nothing - say what to do.
      return fail({
        message: aiStreamT("route.errors.threadPostForbidden"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    return fail({
      message: aiStreamT("post.errors.notFound.title"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  }

  const thread = threadResult.data;
  if (thread.isNew && !isIncognito) {
    registerOwnedRun(streamRunId, thread.threadId, logger);
    params.onThreadEnsured?.({
      threadId: thread.threadId,
      runId: streamRunId,
      rootFolderId: data.rootFolderId,
      folderId: data.subFolderId ?? null,
      backgroundMain: false,
      restoreState: ThreadStreamingState.IDLE,
    });
  } else {
    params.onThreadEnsured?.();
  }
  // A run's named slot is remembered only by the chat that run created.
  if (userId && favorite && !isIncognito && (isInteractive || thread.isNew)) {
    await rememberThreadSlot({
      threadId: thread.threadId,
      userId,
      slot: favorite,
    });
  }

  // For "answer-as-ai" and "wakeup-resume", we don't create a user message
  // The AI message uses parentMessageId as its parent
  const userMessageId =
    data.operation === "answer-as-ai" || data.operation === "wakeup-resume"
      ? null
      : data.userMessageId;

  // A persistent thread created by this request has no message to reply to.
  // Existing threads still pass their chosen parent through the write guard,
  // and downstream consumers use the parent the message row actually received.
  let effectiveParentMessageId =
    userMessageId && !isIncognito && thread.isNew
      ? null
      : requestedParentMessageId;

  // Capture timestamp before user message insert so compacting message can be
  // assigned a timestamp strictly earlier (compacting re-parents user message,
  // so its createdAt must be < user message's createdAt to preserve chain order)
  const userMessageCreatedAt = new Date();

  // Embedding starts before system prompt timing. Save its stages for the
  // prompt warning even when one completed during message intake.
  const userEmbedStages = new Map<string, number>();
  // Create user message with attachments (if applicable)
  const userMessageStartedAt = performance.now();
  const userMessageResult = await createUserMessageWithAttachments({
    userMessageId,
    operation: data.operation,
    hasToolConfirmations: !!data.toolConfirmations?.length,
    isIncognito,
    threadId: thread.threadId,
    rootFolderId: data.rootFolderId,
    effectiveRole,
    effectiveContent,
    effectiveParentMessageId,
    userId,
    user,
    attachments: data.attachments ?? undefined,
    attachmentAudioModes: data.attachmentAudioModes,
    storedAttachments: data.storedAttachments,
    logger,
    t: aiStreamT,
    // Embed the user message at write time (row lands with its search vector).
    toolExecutionContext,
    reportPromptStage: (stage, elapsedMs): void => {
      userEmbedStages.set(stage, elapsedMs);
    },
  });
  timing.recordThreadPreparation({
    operationMs,
    ensureThreadMs,
    userMessageMs: Math.round(performance.now() - userMessageStartedAt),
    voiceTranscribed: voiceTranscription?.wasTranscribed === true,
  });

  endThreadAndUserMessage();
  if (!userMessageResult.success) {
    return userMessageResult;
  }

  if (userMessageResult.data.resolvedParentMessageId !== undefined) {
    effectiveParentMessageId = userMessageResult.data.resolvedParentMessageId;
  }

  // The user message's embed was FIRED at write time; the cortex search awaits
  // this so it sees the fresh vector — overlapped with the resolution work below.
  const messageEmbedReady =
    userMessageResult.data.userEmbedPromise ?? Promise.resolve();

  const attachments = userMessageResult.data.attachmentMetadata;
  const userMessageMetadata: OpenedThread["userMessageMetadata"] =
    attachments || toolExecutionContext.memoryDisabled
      ? {
          ...(attachments && { attachments }),
          ...(toolExecutionContext.memoryDisabled && { memoryDisabled: true }),
        }
      : undefined;

  return success({
    thread,
    effectiveThreadId,
    effectiveContent,
    effectiveRole,
    voiceTranscription,
    userMessageId,
    effectiveParentMessageId,
    userMessageCreatedAt,
    userMessage: userMessageResult.data,
    userMessageMetadata,
    userEmbedStages,
    messageEmbedReady,
  });
}
