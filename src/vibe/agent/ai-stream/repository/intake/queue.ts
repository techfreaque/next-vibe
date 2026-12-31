/**
 * AI Stream queue — enqueue (auto-queue branch) + drain (queue processor) of
 * the same server-side message queue.
 */

import "server-only";

import { and, eq, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { users } from "next-vibe/identity/user/db";
import { UserRepository } from "next-vibe/identity/user/repository";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";

import { DefaultFolderId } from "../../../../core/execution-context";
import {
  chatMessages,
  chatThreads,
  type MessageMetadata,
  type QueuedRecording,
} from "../../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../../chat/enum";
import { canGuestPostInThread } from "../../../chat/permissions/permissions";
import { parseSkillId } from "../../../chat/slugify";
import { createMessagesEmitter } from "../../../chat/threads/[threadId]/messages/emitter";
import type { QueueDelivery } from "../../../chat/threads/[threadId]/messages/queue-delivery";
import { MessagesRepository } from "../../../chat/threads/[threadId]/messages/repository";
import { sttLanguageSchema } from "../../../media/shared/speech-language";
import { buildFavoriteConfig } from "../../../skills/favorites/repository";
import { DEFAULT_CHAT_MODEL_ID } from "../../constants";
import { scopedTranslation as nativeLifecycleTranslation } from "../../providers/native-agent/chat-lifecycle/i18n";
import {
  savedNativeSteer,
  steerNativeChat,
} from "../../providers/native-agent/chat-lifecycle/steer";
import { persistBackgroundQueuedMessage } from "../../run/scheduling/queue";
import { storesUserMessage } from "../../stream/constants";
import type {
  AiStreamPostRequestOutput,
  AiStreamPostResponseOutput,
} from "../../stream/definition";
import type { AiStreamT } from "../../stream/i18n";
import { FileAttachmentHandler } from "../attachments/attachments";
import { buildSseMessageRow } from "../messages/db-writer/sse-row";
import { QueueRegistry } from "../run-state/stream";
import { releaseThreadRun } from "../run-state/streaming-state";
import { turnStoppedAt } from "../setup/early-stop";
import type { StoredAttachment } from "./attachment-upload";
import { releaseQueuedRows, type ReleaseReason } from "./queue-release";
import { refuseQueuedStart } from "./queued-start";
import { resolveStoredAttachments } from "./stored-attachments";
import { admitSend, takeNextQueued, type TurnLease } from "./turn-admission";

/**
 * Store the files of a send that waits in the queue, so the queued row carries
 * the whole send: attachments go to the thread's storage and onto the row,
 * a voice recording goes to storage for the dequeued run's own setup to
 * transcribe (with the favorite's STT model and the run's billing). Before,
 * the queue stored the text only: an image sent mid-reply was lost without an
 * error and a recording was refused (prod 2026-12-19).
 */
async function storeQueuedSendFiles(params: {
  data: AiStreamPostRequestOutput;
  userId: string | undefined;
  user: JwtPayloadType;
  logger: EndpointLogger;
  t: AiStreamT;
}): Promise<
  ResponseType<{
    attachments: StoredAttachment[];
    recording: QueuedRecording | undefined;
  }>
> {
  const { data, userId, user, logger, t } = params;
  const threadId = data.threadId;
  const userMessageId = data.userMessageId;
  if (!threadId || !userMessageId) {
    return success({ attachments: [], recording: undefined });
  }
  const attachments: StoredAttachment[] = [];
  const files = data.attachments ?? [];
  if (files.length > 0) {
    const uploaded = await FileAttachmentHandler.processFileAttachments({
      attachments: files,
      threadId,
      userMessageId,
      userId,
      logger,
      t,
    });
    if (!uploaded.success) {
      return uploaded;
    }
    uploaded.data.forEach((stored, index) => {
      const audioMode = stored.mimeType.startsWith("audio/")
        ? data.attachmentAudioModes?.[index]
        : undefined;
      attachments.push({ ...stored, ...(audioMode && { audioMode }) });
    });
  }
  if (data.storedAttachments && data.storedAttachments.length > 0) {
    const resolved = await resolveStoredAttachments({
      storedAttachments: data.storedAttachments,
      threadId,
      user,
      logger,
      t,
    });
    if (!resolved.success) {
      return resolved;
    }
    attachments.push(...resolved.data);
  }
  let recording: QueuedRecording | undefined;
  const recordingFile = data.audioInput?.file;
  if (recordingFile) {
    const uploaded = await FileAttachmentHandler.processFileAttachments({
      attachments: [recordingFile],
      threadId,
      userMessageId,
      userId,
      logger,
      t,
    });
    if (!uploaded.success) {
      return uploaded;
    }
    const stored = uploaded.data[0];
    if (stored) {
      recording = {
        id: stored.id,
        filename: stored.filename,
        mimeType: stored.mimeType,
        size: stored.size,
        ...(data.audioInput?.language && {
          language: data.audioInput.language,
        }),
      };
    }
  }
  return success({ attachments, recording });
}

/** Whether an earlier send needs its own run. */
async function hasQueuedStandaloneSend(
  threadId: string,
  exceptMessageId: string,
): Promise<boolean> {
  const [row] = await db
    .select({ id: chatMessages.id })
    .from(chatMessages)
    .where(
      and(
        eq(chatMessages.threadId, threadId),
        sql`${chatMessages.id} <> ${exceptMessageId}`,
        sql`${chatMessages.metadata}->>'isQueued' = 'true'`,
        sql`(${chatMessages.metadata}->>'queueDelivery' = 'after-reply'
          or jsonb_array_length(coalesce(${chatMessages.metadata}->'attachments', '[]'::jsonb)) > 0
          or ${chatMessages.metadata}->'queuedSettings' ? 'recording')`,
      ),
    )
    .limit(1);
  return row !== undefined;
}

/**
 * The audio input of a queued recording, read back from the thread's storage.
 * Null (logged as an error) when the stored file is gone.
 */
export async function readQueuedRecording(params: {
  recording: QueuedRecording;
  threadId: string;
  messageId: string;
  logger: EndpointLogger;
}): Promise<{
  file: File;
  language?: NonNullable<AiStreamPostRequestOutput["audioInput"]>["language"];
} | null> {
  const { recording, threadId, messageId, logger } = params;
  const { getStorageAdapter } = await import("../../../chat/storage");
  const stored = await getStorageAdapter().readFileBytes(
    recording.id,
    threadId,
  );
  if (!stored?.bytes.byteLength) {
    logger.error("[Queue] Queued recording missing from storage", {
      messageId,
      threadId,
      mimeType: recording.mimeType,
      size: recording.size,
    });
    return null;
  }
  const file = new File([new Uint8Array(stored.bytes)], recording.filename, {
    type: recording.mimeType,
  });
  const language = sttLanguageSchema.safeParse(recording.language).data;
  return language ? { file, language } : { file };
}

/**
 * Whether a queued row carries more than text. Such a send never joins the
 * running turn mid-stream (that injection is text only); the queue processor
 * starts its own run once the current one ends, so its files reach the model
 * and its recording is transcribed.
 */
function carriesFiles(
  metadata:
    | {
        attachments?: MessageMetadata["attachments"];
        queuedSettings?: { recording?: QueuedRecording };
      }
    | null
    | undefined,
): boolean {
  return (
    (metadata?.attachments?.length ?? 0) > 0 ||
    metadata?.queuedSettings?.recording !== undefined
  );
}

/**
 * Auto-queue branch: if the thread is already streaming, persist the user
 * message with `isQueued` metadata and return immediately — no AI stream, no
 * credits, no tools. A free thread is claimed for this send (params.lease).
 * The running stream's prepareStep injects a queued message as the next
 * user turn. Queue detection is entirely server-side via StreamRegistry; the
 * client sends a normal "send".
 *
 * Returns the terminal success response when it queued, or `null` when this
 * request is NOT a queue candidate (caller falls through to the normal path).
 */
export async function runAutoQueueBranch(params: {
  data: AiStreamPostRequestOutput;
  user: JwtPayloadType;
  userId: string | undefined;
  t: AiStreamT;
  logger: EndpointLogger;
  locale?: CountryLanguage;
  /** The caller has verified that this request originated on this instance. */
  allowNativeSteering?: boolean;
  /** TEST-ONLY browser E2E fixture scope (see CreateAiStreamParams). */
  fixtureScopeId: string | undefined;
  /** The main chat of a background agent, already found busy. */
  backgroundMain?: boolean;
  /** A run wrote this message, not a person: it is saved with that mark. */
  headless?: boolean;
  /** Receives the thread's claim when this send starts its own run. */
  lease: TurnLease;
}): Promise<ResponseType<AiStreamPostResponseOutput> | null> {
  const { data, user, userId, t, logger } = params;

  // Fast reject the non-queue shape before the DB read.
  if (
    !(
      storesUserMessage(data.operation) &&
      data.threadId &&
      data.userMessageId &&
      data.rootFolderId !== DefaultFolderId.INCOGNITO
    )
  ) {
    return null;
  }

  // The browser sends a message (new, regenerated or edited) again with the
  // same userMessageId when the first upload died on the wire and the admission proof found nothing. If the
  // first copy did arrive late, its message and run already exist: answer the
  // copy as accepted instead of starting a second run.
  // A dequeued message is stored by design; its run already holds the thread
  // and never gets here.
  const [[alreadyStored], [threadRow]] = await Promise.all([
    db
      .select({ id: chatMessages.id })
      .from(chatMessages)
      .where(
        and(
          eq(chatMessages.id, data.userMessageId),
          eq(chatMessages.threadId, data.threadId),
        ),
      )
      .limit(1),
    data.operation === "send"
      ? db
          .select({
            id: chatThreads.id,
            streamingState: chatThreads.streamingState,
            streamingRunId: chatThreads.streamingRunId,
            rootFolderId: chatThreads.rootFolderId,
            folderId: chatThreads.folderId,
            userId: chatThreads.userId,
            leadId: chatThreads.leadId,
            originInstanceId: chatThreads.originInstanceId,
            loopInstanceId: chatThreads.loopInstanceId,
          })
          .from(chatThreads)
          .where(eq(chatThreads.id, data.threadId))
          .limit(1)
      : [],
  ]);
  if (alreadyStored) {
    logger.info("[AI Stream] Duplicate send ignored (message already stored)", {
      messageId: data.userMessageId,
      threadId: data.threadId,
    });
    return success({
      success: true,
      messageId: data.userMessageId,
      responseThreadId: data.threadId,
    });
  }

  // Only a plain send joins a running stream's queue; a regenerated or edited
  // message starts its own branch on the normal path.
  if (data.operation !== "send") {
    return null;
  }

  // The person stopped this message while its upload hung. It arrived after
  // all, so it is part of the chat, but no running turn may answer it: it is
  // stored like a waiting message whose turn was stopped (releaseQueuedMessages).
  const { threadId, userMessageId } = data;
  const isStopped = async (): Promise<boolean> =>
    (await turnStoppedAt(user, [userMessageId])) !== null;
  const stoppedBefore = await isStopped();

  // A stream is live iff the DB says so (streaming/waiting) — the cross-process
  // truth (was the in-process StreamRegistry.isActive, which only saw this
  // process's streams). Only queue when a stream is actually running for the thread.
  const nativeText = data.content ?? "";
  let expectedNativeClaim: { ownerKey: string; runId: string } | undefined;
  if (
    params.allowNativeSteering &&
    !stoppedBefore &&
    threadRow &&
    !user.isPublic &&
    threadRow.userId === user.id &&
    threadRow.originInstanceId === null &&
    threadRow.loopInstanceId === null &&
    data.executionContext.mode === "local" &&
    data.role === ChatMessageRole.USER
  ) {
    // No message was stored above, and only a running chat stores one since.
    const saved =
      threadRow.streamingState === ThreadStreamingState.IDLE
        ? null
        : await savedNativeSteer({
            threadId: data.threadId,
            messageId: data.userMessageId,
            ownerKey: user.id,
            text: nativeText,
          });
    const native =
      saved ??
      (await steerNativeChat({
        thread: threadRow,
        user,
        logger,
        textOnly:
          nativeText.trim().length > 0 &&
          !data.audioInput?.file &&
          !data.attachments?.length &&
          !data.storedAttachments?.length,
        intent: {
          requestId: data.userMessageId,
          text: nativeText,
          parentId: data.parentMessageId ?? null,
          authorName: null,
        },
      }));
    if (native === "accepted") {
      return success({
        success: true,
        messageId: data.userMessageId,
        responseThreadId: data.threadId,
      });
    }
    if (
      native === "indeterminate" ||
      native === "unavailable" ||
      native === "conflict"
    ) {
      const ownerLocale =
        params.locale ??
        (
          await db
            .select({ locale: users.locale })
            .from(users)
            .where(eq(users.id, user.id))
            .limit(1)
        )[0]?.locale;
      const nativeT = ownerLocale
        ? nativeLifecycleTranslation.scopedT(ownerLocale).t
        : null;
      const message =
        native === "indeterminate"
          ? "steerUnknown"
          : native === "conflict"
            ? "steerConflict"
            : "steerUnavailable";
      return fail({
        message: nativeT?.(message) ?? t("route.errors.streamCreationFailed"),
        errorType:
          native === "unavailable"
            ? ErrorResponseTypes.EXTERNAL_SERVICE_ERROR
            : ErrorResponseTypes.CONFLICT,
      });
    }
    if (native === "queue" && threadRow.streamingRunId) {
      expectedNativeClaim = {
        ownerKey: user.id,
        runId: threadRow.streamingRunId,
      };
    }
  }
  if (!threadRow) {
    return null;
  }
  if (!params.backgroundMain && !expectedNativeClaim) {
    const admitted = await admitSend(data.threadId, logger);
    if (admitted !== "wait") {
      params.lease.claim = admitted;
      return null;
    }
  }

  // Queued messages bypass normal stream setup, including the reply gate.
  if (user.isPublic && !canGuestPostInThread(user, threadRow)) {
    logger.warn("[AI Stream] Guest denied queued reply", {
      threadId: data.threadId,
    });
    return fail({
      message: t("route.errors.threadPostForbidden"),
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
  }

  const queuedFiles = await storeQueuedSendFiles({
    data,
    userId,
    user,
    logger,
    t,
  });
  if (!queuedFiles.success) {
    return queuedFiles;
  }

  const authorName = userId
    ? await UserRepository.getUserPublicName(userId, logger)
    : null;

  // Embed the queued user message at write time too: it is NOT re-inserted when
  // the queue processor picks it up (only re-parented), so this is its one write
  // — the row must land with its search vector here. The threadId anchors the
  // fixture chain so replay is deterministic.
  const { makeHeadlessContext } =
    await import("../../../../core/execution-context");
  const queueEmbedContext = {
    ...makeHeadlessContext(undefined, data.threadId, data.timezone ?? "UTC"),
    headless: params.headless,
    fixtureScopeId: params.fixtureScopeId,
  };

  const favoriteSkill = data.favoriteConfig
    ? parseSkillId(data.favoriteConfig.skillId)
    : null;

  // The running turn's prepareStep reads a queued send at its next step. That
  // injection is text only: a send with files waits for its own run, and a
  // text send queued behind one waits too, so replies keep send order.
  const injectable =
    !stoppedBefore &&
    !params.backgroundMain &&
    !expectedNativeClaim &&
    !carriesFiles({
      attachments: queuedFiles.data.attachments,
      ...(queuedFiles.data.recording && {
        queuedSettings: { recording: queuedFiles.data.recording },
      }),
    }) &&
    !(await hasQueuedStandaloneSend(data.threadId, data.userMessageId));
  const queueDelivery: QueueDelivery = injectable ? "next-step" : "after-reply";
  const waiting: MessageMetadata = {
    isQueued: true,
    queueDelivery,
    queuedSettings: {
      model: data.model,
      skill: data.skill,
      rootFolderId: data.rootFolderId,
      subFolderId: data.subFolderId ?? null,
      voiceMode: data.voiceMode ?? { enabled: false },
      favoriteConfig: data.favoriteConfig
        ? buildFavoriteConfig({
            ...data.favoriteConfig,
            skillId: favoriteSkill?.skillId ?? data.favoriteConfig.skillId,
            variantId:
              favoriteSkill?.variantId ?? data.favoriteConfig.variantId,
          })
        : null,
      timezone: data.timezone,
      ...(queuedFiles.data.recording && {
        recording: queuedFiles.data.recording,
      }),
    },
  };
  const extraMetadata: MessageMetadata = {
    ...(data.favoriteConfig?.memoryEnabled === false && {
      memoryDisabled: true,
    }),
    ...(!stoppedBefore && waiting),
    ...(queuedFiles.data.attachments.length > 0 && {
      attachments: queuedFiles.data.attachments,
    }),
  };
  const response = success({
    success: true,
    messageId: data.userMessageId,
    responseThreadId: data.threadId,
  });
  let parentId = data.parentMessageId || null;
  let streamingState: ThreadStreamingState = ThreadStreamingState.STREAMING;
  if (params.backgroundMain || expectedNativeClaim) {
    const messageId = data.userMessageId;
    const stored = await persistBackgroundQueuedMessage({
      messageId,
      threadId: data.threadId,
      authorId: userId ?? null,
      authorName,
      content: data.content,
      parentId,
      metadata: extraMetadata,
      expectedNativeClaim,
    });
    if (stored.status === "claim-lost") {
      return fail({
        message: t("outOfCredits.inFlight.title"),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }
    if (stored.status === "existing") {
      return response;
    }
    if (stored.status !== "queued") {
      return fail({
        message: t("route.errors.threadPostForbidden"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    parentId = stored.parentId;
    streamingState = stored.state;
    const { embedMessageContent } =
      await import("../../../cortex/embeddings/message-embed");
    void embedMessageContent(
      { role: ChatMessageRole.USER, content: data.content, metadata: null },
      queueEmbedContext,
    )
      .then(async (fields) => {
        if (fields) {
          await db
            .update(chatMessages)
            .set(fields)
            .where(eq(chatMessages.id, messageId));
        }
        return fields;
      })
      .catch((error: Error) => {
        logger.warn("[Queue] Background message embedding failed", {
          messageId,
          error: error.message,
        });
      });
  } else {
    const stored = await MessagesRepository.createUserMessage({
      messageId: data.userMessageId,
      threadId: data.threadId,
      rootFolderId: data.rootFolderId,
      role: ChatMessageRole.USER,
      content: data.content,
      parentId: data.parentMessageId || null,
      userId,
      user,
      authorName,
      logger,
      toolExecutionContext: queueEmbedContext,
      extraMetadata,
    });
    if (!stored.landed) {
      return null;
    }
    parentId = stored.resolvedParentId;
  }

  // Emit message-created so the frontend can confirm persistence.
  const wsEmit = createMessagesEmitter(logger, user, {
    threadId: data.threadId,
    rootFolderId: data.rootFolderId,
  });
  wsEmit("message-created", {
    responseData: {
      // Keep streaming state — the AI is still streaming.
      streamingState,
      streamingRunId: threadRow?.streamingRunId ?? null,
      messages: [
        buildSseMessageRow({
          id: data.userMessageId,
          threadId: data.threadId,
          role: ChatMessageRole.USER,
          content: data.content,
          parentId,
          metadata: stoppedBefore
            ? { isQueued: false }
            : { isQueued: true, queueDelivery },
          authorName,
          authorId: userId ?? null,
        }),
      ],
    },
  });

  // The files are stored: swap the bubble's blob previews for them and end
  // its upload state. files-uploaded replaces the attachments list;
  // message-created merges arrays, which showed every image twice.
  if (extraMetadata.attachments) {
    wsEmit("files-uploaded", {
      responseData: {
        messages: [
          {
            id: data.userMessageId,
            metadata: {
              isUploadingAttachments: false,
              attachments: extraMetadata.attachments,
            },
          },
        ],
      },
    });
  }

  // A Stop that came while the row was written.
  if (stoppedBefore || (await isStopped())) {
    if (!stoppedBefore) {
      await releaseQueuedMessages({
        threadId,
        logger,
        user,
        rootFolderId: data.rootFolderId,
        reason: "stopped",
        messageId: userMessageId,
      });
    }
    logger.info("[Queue] A stopped message arrived late, stored unanswered", {
      messageId: userMessageId,
      threadId,
    });
    return response;
  }

  // Register in-memory so the running stream's prepareStep can inject this
  // message as the next user turn without ending and restarting the stream.
  if (injectable) {
    QueueRegistry.push(data.threadId, {
      id: data.userMessageId,
      content: data.content,
      metadata: { isQueued: true, queueDelivery },
      createdAt: new Date(),
    });
  }

  logger.info("[AI Stream] Queued message created", {
    messageId: data.userMessageId,
    threadId: data.threadId,
  });

  return response;
}
/**
 * Queue Processor - Server-side queue pickup after stream completion.
 *
 * After an AI stream completes naturally (not aborted), this module checks
 * for queued user messages in the thread and starts the next stream.
 *
 * Queued messages are USER messages with metadata.isQueued = true,
 * processed oldest-first by createdAt.
 */

/**
 * Start the oldest waiting message of a thread, if no run holds the thread.
 * Safe to call at any time: the message and the thread's claim are taken in
 * one step (turn-admission), so two callers never start it twice.
 *
 * Returns true if a queued message was found and stream was triggered.
 */
export async function processNextQueuedMessage(
  threadId: string,
  logger: EndpointLogger,
  user: JwtPayloadType,
  locale: CountryLanguage,
  aiStreamT: AiStreamT,
  rootFolderId: DefaultFolderId,
  subAgentDepth: number,
  /** Set by the end of a run: the message may start over a background wait. */
  endedRunId?: string,
): Promise<boolean> {
  const { released, next } = await takeNextQueued({
    threadId,
    logger,
    endedRunId,
  });
  // Never between the claim and the start: a failed read here would leave the
  // thread held by a run nobody starts.
  await announceReleasedRows({
    released,
    threadId,
    logger,
    user,
    rootFolderId,
    reason: "replied-under",
  }).catch((error: Error) => {
    logger.error("[Queue] Released messages could not be announced", {
      threadId,
      error: parseError(error).message,
    });
  });
  if (!next) {
    return false;
  }
  const { message: queuedMessage, parentId: resolvedParentId } = next;
  const queuedSettings = queuedMessage.metadata?.queuedSettings;

  logger.info("[Queue] Processing queued message", {
    messageId: queuedMessage.id,
    threadId,
  });

  // Emit message-created with updated parentId so the frontend moves
  // the message to the correct position in the branch tree
  const wsEmit = createMessagesEmitter(logger, user, {
    threadId,
    rootFolderId,
  });
  wsEmit("message-created", {
    responseData: {
      streamingState: ThreadStreamingState.STREAMING,
      streamingRunId: next.claim.runId,
      messages: [
        buildSseMessageRow({
          id: queuedMessage.id,
          threadId,
          role: ChatMessageRole.USER,
          content: queuedMessage.content,
          parentId: resolvedParentId,
          // Explicitly set isQueued: false so the client cache deep-merge clears
          // the flag (absent keys are not removed by the merge; false overrides true).
          metadata: { ...next.metadata, isQueued: false },
          authorId: queuedMessage.authorId,
          authorName: queuedMessage.authorName,
          createdAt: next.startedAt,
          updatedAt: next.startedAt,
        }),
      ],
    },
  });

  // Drain the in-memory QueueRegistry entry for this message before starting a
  // new stream. Without this, the new stream's prepareStep would find the entry
  // and inject it a second time, causing duplicate processing.
  // QueueRegistry is keyed by threadId; shift until we consume the matching entry
  // or the queue is empty (handles the case where multiple messages were queued).
  {
    let drained = QueueRegistry.shift(threadId);
    while (drained && drained.id !== queuedMessage.id) {
      // This entry was for a different message — it was already cleared from DB
      // by an in-stream prepareStep dequeue. Drop it (DB is the source of truth).
      logger.debug("[Queue] Dropping stale QueueRegistry entry", {
        drainedId: drained.id,
        targetId: queuedMessage.id,
        threadId,
      });
      drained = QueueRegistry.shift(threadId);
    }
    // If drained.id === queuedMessage.id, we consumed our target entry. Good.
    // If queue emptied without finding it, prepareStep already consumed it
    // and updated DB — but we still proceed since DB showed isQueued=true.
  }

  const start = { messageId: queuedMessage.id, runId: next.claim.runId };
  const queuedModel = queuedSettings?.model ?? DEFAULT_CHAT_MODEL_ID;
  const data: AiStreamPostRequestOutput = {
    operation: "send",
    rootFolderId: queuedSettings?.rootFolderId ?? rootFolderId,
    subFolderId: queuedSettings?.subFolderId ?? null,
    threadId,
    userMessageId: queuedMessage.id,
    parentMessageId: resolvedParentId,
    content: queuedMessage.content ?? "",
    role: ChatMessageRole.USER,
    model: queuedModel,
    skill: queuedSettings?.skill ?? "default",
    favoriteConfig: queuedSettings?.favoriteConfig ?? null,
    toolConfirmations: null,
    messageHistory: [],
    attachments: null,
    voiceMode: queuedSettings?.voiceMode ?? { enabled: false },
    audioInput: { file: null },
    timezone: queuedSettings?.timezone ?? "UTC",
    executionContext: { mode: "local" as const },
  };

  // A queued recording reaches the run as its audio input: setup transcribes
  // it with the favorite's STT model, bills it and fills the row's text.
  const recording = queuedSettings?.recording;
  if (recording) {
    const recordingInput = await readQueuedRecording({
      recording,
      threadId,
      messageId: queuedMessage.id,
      logger,
    }).catch((error: Error) => {
      logger.error("[Queue] Queued recording could not be read", {
        messageId: queuedMessage.id,
        threadId,
        error: parseError(error).message,
      });
      return null;
    });
    if (!recordingInput) {
      await refuseQueuedStart({
        start,
        failure: fail({
          message: aiStreamT("route.errors.streamCreationFailed"),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        }),
        data,
        user,
        logger,
      });
      await releaseThreadRun(next.claim, user, logger);
      return processNextQueuedMessage(
        threadId,
        logger,
        user,
        locale,
        aiStreamT,
        rootFolderId,
        subAgentDepth,
        endedRunId,
      );
    }
    data.audioInput = recordingInput;
  }

  // Start the AI stream for this dequeued message using its saved settings
  const { AiStreamRepository } = await import("../index");
  const streamResult = await AiStreamRepository.createAiStream({
    data,
    locale,
    logger,
    user,
    request: undefined,
    t: aiStreamT,
    subAgentDepth,
    // Consent was checked when the message was enqueued (the gate runs before
    // the auto-queue branch) - never strand an accepted message here.
    skipUncensoredConsentGate: true,
    turnClaim: next.claim,
    queuedStart: start,
    memoryDisabled: queuedMessage.metadata?.memoryDisabled,
  });

  if (!streamResult.success) {
    // The chat shows the reason below the message (queued-start). Setup logged
    // a refusal with its amounts; only server failures are errors of the queue.
    const { errorCode, errorKey } = streamResult.errorType;
    const isCreditRefusal =
      errorCode === ErrorResponseTypes.PAYMENT_REQUIRED.errorCode;
    const logFn =
      isCreditRefusal || streamResult.expected
        ? logger.info.bind(logger)
        : errorCode >= 500
          ? logger.error.bind(logger)
          : logger.warn.bind(logger);
    logFn(
      isCreditRefusal
        ? OperationalOutcome.QUEUED_MESSAGE_CREDIT_REFUSED
        : "[Queue] Failed to start stream for queued message",
      {
        messageId: queuedMessage.id,
        error: streamResult.message,
        errorCode,
        errorKey,
        streamFailureEvidence: {
          threadId,
          model: queuedModel,
          queuedForMs:
            next.startedAt.getTime() - queuedMessage.createdAt.getTime(),
          hasSavedSettings: queuedSettings !== undefined,
          hasParent: resolvedParentId !== null,
        },
      },
    );
    return false;
  }

  logger.info("[Queue] Stream started for dequeued message", {
    messageId: queuedMessage.id,
    threadId,
  });

  return true;
}

/**
 * Turn still-queued user messages of a thread into plain user messages, in
 * place: the row, its text and its parent stay, only the queue flag goes.
 *
 * - "turn-ended": the turn they waited for was stopped (user stop,
 *   error). Without this they stayed queued and the NEXT turn that
 *   ended naturally, minutes later and on whatever branch was live, started
 *   an AI turn for each of them: answers to messages nobody had just sent,
 *   and the stale row re-parented under the live tip with every reply the
 *   user had written below it (prod 2026-12-06, thread 1ef47656). Released,
 *   the message is part of the conversation the user's next send continues.
 *   A message written after the Stop (`stoppedAt`) is that next send: it only
 *   reached the server before the stopped turn was over, and stays queued.
 * - "stopped": the person stopped this one before it was stored.
 * - "replied-under": the user already wrote below a queued message, so the
 *   conversation went on without it being answered on its own.
 *
 * The client cache deep-merges message rows, so the event carries an
 * explicit `isQueued: false` to clear the flag.
 */
export async function releaseQueuedMessages(params: {
  threadId: string;
  logger: EndpointLogger;
  user: JwtPayloadType;
  rootFolderId: DefaultFolderId;
  reason: ReleaseReason;
  stoppedAt?: Date | null;
  /** Only this message. */
  messageId?: string;
}): Promise<number> {
  const { threadId, reason, stoppedAt, messageId } = params;
  const released = await releaseQueuedRows(
    db,
    threadId,
    reason,
    new Date(),
    stoppedAt,
    messageId,
  );
  await announceReleasedRows({ ...params, released });
  return released.length;
}

/** Tell the open views that these messages no longer wait. */
async function announceReleasedRows(params: {
  released: Awaited<ReturnType<typeof releaseQueuedRows>>;
  threadId: string;
  logger: EndpointLogger;
  user: JwtPayloadType;
  rootFolderId: DefaultFolderId;
  reason: ReleaseReason;
}): Promise<void> {
  const { released, threadId, logger, user, rootFolderId, reason } = params;
  if (released.length === 0) {
    return;
  }

  logger.info("[Queue] Released queued messages without starting a turn", {
    threadId,
    reason,
    messageIds: released.map((row) => row.id),
  });

  // message-created also sets the thread's streaming state on the client:
  // carry the real one (a remote wait keeps its stop button).
  const [thread] = await db
    .select({
      streamingState: chatThreads.streamingState,
      streamingRunId: chatThreads.streamingRunId,
    })
    .from(chatThreads)
    .where(eq(chatThreads.id, threadId))
    .limit(1);
  const streamingState = thread?.streamingState ?? ThreadStreamingState.IDLE;
  const wsEmit = createMessagesEmitter(logger, user, {
    threadId,
    rootFolderId,
  });
  for (const row of released) {
    wsEmit("message-created", {
      responseData: {
        streamingState,
        streamingRunId: thread?.streamingRunId ?? null,
        messages: [
          buildSseMessageRow({
            id: row.id,
            threadId,
            role: ChatMessageRole.USER,
            content: row.content,
            parentId: row.parentId,
            metadata: { ...row.metadata, isQueued: false },
            authorId: row.authorId,
            authorName: row.authorName,
            createdAt: row.createdAt,
            updatedAt: new Date(),
          }),
        ],
      },
    });
  }
}
