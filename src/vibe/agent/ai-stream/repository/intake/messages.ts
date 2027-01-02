/**
 * AI Stream user-message intake — operation processing (incl. audio
 * transcription) and user-message creation with attachments.
 */

import "server-only";

import { and, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { MAX_UPLOAD_BYTES } from "next-vibe/core/route/body-limit";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserRepository } from "next-vibe/identity/user/repository";
import {
  markHttpRefusalReported,
  withRouteFailureSource,
} from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { ToolExecutionContext } from "../../../../core/execution-context";
import type { DefaultFolderId } from "../../../../core/execution-context";
import { chatMessages } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import {
  fileExtensionFromName,
  refusedFileKey,
  withHandledFileType,
} from "../../../chat/incognito/file-type-from-name";
import { isAllowedFileType } from "../../../chat/incognito/file-utils";
import { messageMetadataSchema } from "../../../chat/message-schema";
import { storedFilenameFor } from "../../../chat/storage/download-name";
import { createStorageFileId } from "../../../chat/storage/file-id";
import { trackPendingUpload } from "../../../chat/storage/pending-uploads";
import { buildStorageFilePath } from "../../../chat/storage/storage-url";
import { MessagesRepository } from "../../../chat/threads/[threadId]/messages/repository";
import { isEchoOfReply } from "../../../media/speech-to-text/echo";
import { scopedTranslation as sttScopedTranslation } from "../../../media/speech-to-text/i18n";
import type { SttModelSelection } from "../../../media/speech-to-text/models";
import { SpeechToTextRepository } from "../../../media/speech-to-text/repository";
import type { AiStreamPostRequestOutput } from "../../stream/definition";
import type { AiStreamT } from "../../stream/i18n";
import {
  FileAttachmentHandler,
  isDocumentMimeType,
} from "../attachments/attachments";
import { incognitoAttachmentId } from "../context/bridged-attachment";
import { extractDocumentTextCached } from "../context/document-text-cache";
import { attachInlineMedia } from "../context/inline-media";
import {
  type AttachmentUploadOutcome,
  type AttachmentUploadResult,
  chainAttachmentPersist,
  type InlineAttachment,
  type StoredAttachment,
  toStoredAttachments,
} from "./attachment-upload";
import { resolveStoredAttachments } from "./stored-attachments";

/**
 * The assistant reply a voice turn answers: the parent message's text, from
 * the client history for incognito, else from the thread.
 */
async function readParentReplyText(
  data: AiStreamPostRequestOutput,
  logger: EndpointLogger,
): Promise<string | null> {
  const parentId = data.parentMessageId;
  if (!parentId || !data.threadId) {
    return null;
  }
  const fromHistory = data.messageHistory?.find((m) => m.id === parentId);
  if (fromHistory) {
    return fromHistory.role === ChatMessageRole.ASSISTANT
      ? (fromHistory.content ?? null)
      : null;
  }
  try {
    const [parent] = await db
      .select({ role: chatMessages.role, content: chatMessages.content })
      .from(chatMessages)
      .where(
        and(
          eq(chatMessages.id, parentId),
          eq(chatMessages.threadId, data.threadId),
        ),
      )
      .limit(1);
    return parent?.role === ChatMessageRole.ASSISTANT
      ? (parent.content ?? null)
      : null;
  } catch (error) {
    // Only the echo guard needs it: without the reply the turn goes on.
    logger.warn("[Setup] Could not read the reply for the echo guard", {
      error: error instanceof Error ? error.message : String(error),
    });
    return null;
  }
}

/**
 * Log an audio-transcription setup failure at the level matching its class:
 * - 402 (payment required / free-tier step exhausted) at info (the caller
 *   returns 402 to the composer and ai-stream setup handles conversion-wall
 *   logging and actor-appropriate level selection)
 * - 4xx too-short recording at debug (already logged by STT with the same
 *   requestId)
 * - other 4xx at warn
 * - 5xx at error
 */
export function logAudioTranscriptionFailure(params: {
  logger: EndpointLogger;
  errorMessage: string;
  errorCode: number;
  tooShort: boolean;
  operation: AiStreamPostRequestOutput["operation"];
  fileSize: number;
  fileType: string;
}): void {
  const setupMeta = {
    error: params.errorMessage,
    errorType: params.errorCode,
    operation: params.operation,
    fileSize: params.fileSize,
    fileType: params.fileType,
  };
  if (params.errorCode === ErrorResponseTypes.PAYMENT_REQUIRED.errorCode) {
    params.logger.info(
      "[Setup] Audio transcription refused (payment required)",
      setupMeta,
    );
  } else if (params.errorCode < 500 && params.tooShort) {
    // One row per rejected recording: the STT layer's warn ("[STT]
    // Recording empty or too short", same requestId) already holds
    // the sizes and mime types (prod 2026-11-27: 2 rows per tap).
    params.logger.debug(
      "[Setup] Audio transcription refused (reported by STT)",
      setupMeta,
    );
  } else if (params.errorCode >= 500) {
    params.logger.error("[Setup] Audio transcription failed", setupMeta);
  } else {
    params.logger.warn("[Setup] Audio transcription failed", setupMeta);
  }
}

/**
 * Process operation and handle audio transcription if present.
 */
export async function processOperation(params: {
  operation: AiStreamPostRequestOutput["operation"];
  data: AiStreamPostRequestOutput;
  user: JwtPayloadType;
  locale: CountryLanguage;
  logger: EndpointLogger;
  sttModelSelection: SttModelSelection | null;
  /** Fixture thread id of the calling stream — the STT call binds it. */
  toolExecutionContext: ToolExecutionContext;
}): Promise<
  ResponseType<{
    threadId: string;
    parentMessageId: string | null | undefined;
    content: string;
    role: ChatMessageRole;
    voiceTranscription: {
      wasTranscribed: boolean;
      confidence: number | null;
      durationSeconds: number | null;
      creditCost: number | null; // STT credit cost for event emission
    } | null;
  }>
> {
  const {
    operation,
    data,
    user,
    locale,
    logger,
    sttModelSelection,
    toolExecutionContext,
  } = params;

  let voiceTranscription: {
    wasTranscribed: boolean;
    confidence: number | null;
    durationSeconds: number | null;
    creditCost: number | null;
  } | null = null;

  let operationResult: {
    threadId: string;
    parentMessageId: string | null | undefined;
    content: string;
    role: ChatMessageRole;
  };

  switch (operation) {
    case "send":
    case "retry":
    case "edit":
      // Audio input transcription
      if (data.audioInput?.file) {
        logger.debug("[Setup] Audio input detected, transcribing...", {
          operation,
          fileSize: data.audioInput.file.size,
          fileType: data.audioInput.file.type,
        });

        const transcriptionResult =
          await SpeechToTextRepository.transcribeAudio(
            [data.audioInput.file],
            user,
            locale,
            logger,
            sttModelSelection,
            toolExecutionContext,
            data.audioInput.language,
          );

        if (!transcriptionResult.success) {
          const sttErrorCode = transcriptionResult.errorType?.errorCode ?? 500;
          const tooShort =
            sttErrorCode < 500 &&
            sttErrorCode !== ErrorResponseTypes.PAYMENT_REQUIRED.errorCode &&
            (
              await SpeechToTextRepository.assessRecordingLength([
                data.audioInput.file,
              ])
            ).tooShort;
          logAudioTranscriptionFailure({
            logger,
            errorMessage: transcriptionResult.message,
            errorCode: sttErrorCode,
            tooShort,
            operation,
            fileSize: data.audioInput.file.size,
            fileType: data.audioInput.file.type,
          });
          return transcriptionResult;
        }

        const transcribedText = transcriptionResult.data.response.text;

        // Voice replies play through the speakers: a transcript that is the
        // reply itself is the mic hearing it, not the user. No turn from it.
        const spokenReply = data.voiceMode?.enabled
          ? await readParentReplyText(data, logger)
          : null;
        if (spokenReply && isEchoOfReply(transcribedText, spokenReply)) {
          logger.info("[Setup] Voice turn was the spoken reply (echo)", {
            operation,
            textLength: transcribedText.length,
            replyLength: spokenReply.length,
          });
          return fail({
            message: sttScopedTranslation
              .scopedT(locale)
              .t("post.errors.audioEcho"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        const confidence = transcriptionResult.data.response.confidence ?? null;
        const creditCost = transcriptionResult.data.creditCost ?? null;
        logger.debug("[Setup] Audio transcription successful", {
          textLength: transcribedText.length,
          confidence,
          creditCost,
        });

        // Store transcription metadata for VOICE_TRANSCRIBED event and credit emission
        voiceTranscription = {
          wasTranscribed: true,
          confidence,
          durationSeconds: null, // STT response doesn't expose duration here
          creditCost, // Track STT credit cost for CREDITS_DEDUCTED event
        };

        // Use transcribed text as content
        operationResult = {
          threadId: data.threadId,
          parentMessageId: data.parentMessageId,
          content: transcribedText,
          role: data.role,
        };
      } else {
        // No audio - use provided content
        operationResult = {
          threadId: data.threadId,
          parentMessageId: data.parentMessageId,
          content: data.content,
          role: data.role,
        };
      }
      break;

    case "answer-as-ai":
      operationResult = {
        threadId: data.threadId,
        parentMessageId: data.parentMessageId,
        content: data.content,
        role: data.role,
      };
      logger.debug("Answer-as-AI operation", {
        threadId: data.threadId,
        parentMessageId: data.parentMessageId,
      });
      break;

    case "wakeup-resume":
      operationResult = {
        threadId: data.threadId,
        parentMessageId: data.parentMessageId,
        content: data.content,
        role: data.role,
      };
      logger.debug("WakeUp-Resume operation", {
        threadId: data.threadId,
        parentMessageId: data.parentMessageId,
      });
      break;
  }

  return {
    success: true,
    data: {
      threadId: operationResult.threadId,
      parentMessageId: operationResult.parentMessageId,
      content: operationResult.content,
      role: operationResult.role,
      voiceTranscription,
    },
  };
}
/**
 * The row of a message stored before its run started: a queued send, written
 * with its files when it was queued. Its attachments are the current turn's
 * attachments (read back from storage, small files with their bytes), and an
 * empty text is still to be filled by the recording's transcript.
 */
async function readStoredUserRow(params: {
  userMessageId: string;
  threadId: string;
  logger: EndpointLogger;
}): Promise<{
  content: string | null;
  attachments: InlineAttachment[];
} | null> {
  const { userMessageId, threadId, logger } = params;
  const [row] = await db
    .select({ content: chatMessages.content, metadata: chatMessages.metadata })
    .from(chatMessages)
    .where(
      and(
        eq(chatMessages.id, userMessageId),
        eq(chatMessages.threadId, threadId),
      ),
    )
    .limit(1);
  if (!row) {
    return null;
  }
  const stored =
    messageMetadataSchema.safeParse(row.metadata ?? {}).data?.attachments ?? [];
  const { getStorageAdapter } = await import("../../../chat/storage");
  const storage = getStorageAdapter();
  const attachments = await Promise.all(
    stored.map(async (attachment): Promise<InlineAttachment> => {
      const inline: InlineAttachment = {
        id: attachment.id,
        url: attachment.url,
        filename: attachment.filename,
        mimeType: attachment.mimeType,
        size: attachment.size,
        ...(attachment.audioMode && { audioMode: attachment.audioMode }),
      };
      // Large uploads stay in storage: the model gets their link.
      if (attachment.size > MAX_UPLOAD_BYTES) {
        return inline;
      }
      const file = await storage.readFileBytes(attachment.id, threadId);
      if (!file?.bytes.byteLength) {
        logger.error(
          "[File Processing] Stored attachment of a queued send unreadable",
          {
            messageId: userMessageId,
            threadId,
            mimeType: attachment.mimeType,
            size: attachment.size,
          },
        );
        return inline;
      }
      return attachInlineMedia(inline, file.bytes);
    }),
  );
  return { content: row.content, attachments };
}

/**
 * Create user message with optional file attachments.
 */
export async function createUserMessageWithAttachments(params: {
  userMessageId: string | null;
  operation: "send" | "retry" | "edit" | "answer-as-ai" | "wakeup-resume";
  hasToolConfirmations: boolean;
  isIncognito: boolean;
  threadId: string;
  rootFolderId: DefaultFolderId;
  effectiveRole: ChatMessageRole;
  effectiveContent: string;
  effectiveParentMessageId: string | null | undefined;
  userId: string | undefined;
  user: JwtPayloadType;
  attachments?: File[];
  attachmentAudioModes?: AiStreamPostRequestOutput["attachmentAudioModes"];
  /** Files already in this thread's storage (large uploads), by link. */
  storedAttachments?: AiStreamPostRequestOutput["storedAttachments"];
  logger: EndpointLogger;
  t: AiStreamT;
  /** Fixture chain — used to embed the user message at write time. */
  toolExecutionContext?: ToolExecutionContext;
  reportPromptStage?: (stage: string, elapsedMs: number) => void;
}): Promise<
  ResponseType<{
    userMessageId: string | null;
    /**
     * The parentId the user-message ROW actually received (createUserMessage
     * falls back to the last committed message when the requested parent was
     * never committed). Emits and downstream chain logic must use THIS.
     */
    resolvedParentMessageId?: string | null;
    /**
     * true = this request's user-message row exists in chat_messages (the
     * awaited insert returned with it). The run's first write hangs off it,
     * so a later miss on that id means it was deleted mid-run, not that it
     * never landed.
     */
    userMessageAuthor?: { authorId: string | null; authorName: string | null };
    userMessageLanded?: boolean;
    fileUploadPromise?: Promise<AttachmentUploadOutcome>;
    /** Fired user-message embed — awaited by the cortex search, not by callers. */
    userEmbedPromise?: Promise<void>;
    attachmentMetadata?: InlineAttachment[];
  }>
> {
  const {
    userMessageId,
    operation,
    hasToolConfirmations,
    isIncognito,
    threadId,
    rootFolderId,
    effectiveRole,
    effectiveContent,
    effectiveParentMessageId,
    userId,
    attachments,
    logger,
    t,
  } = params;

  // For "answer-as-ai" and "wakeup-resume", we don't create a user message
  if (operation === "answer-as-ai" || operation === "wakeup-resume") {
    logger.debug("[Setup] ✅ SKIPPING user message creation", {
      operation,
      reason: "no user message for this operation",
    });
    return success({ userMessageId: null });
  }

  // For tool confirmations, we don't create a user message
  if (hasToolConfirmations) {
    logger.debug(
      "[Setup] ✅ SKIPPING user message creation for tool confirmations",
      {
        count: hasToolConfirmations,
        operation,
      },
    );
    return success({ userMessageId });
  }

  logger.debug("[Setup] Creating user message", {
    messageId: userMessageId,
    operation,
    threadId,
  });

  // User message should NOT be in messageHistory for incognito - client creates it with loading state
  // Both modes: API processes voice/attachments and emits events to update the loading message

  // At this point, userMessageId should not be null
  if (!userMessageId) {
    logger.error("userMessageId is required for user message creation");
    return fail({
      message: t("route.errors.invalidJson"),
      errorType: ErrorResponseTypes.BAD_REQUEST,
    });
  }

  const normalizedAttachments =
    attachments && (await Promise.all(attachments.map(withHandledFileType)));
  const unsupported = normalizedAttachments?.find(
    (file) => !isAllowedFileType(file.type),
  );
  if (unsupported) {
    const fileExtension = fileExtensionFromName(unsupported.name);
    const displayFileType =
      unsupported.type || (fileExtension ? `.${fileExtension}` : "unknown");
    logger.error("[File Processing] File type not allowed", {
      mimeType: unsupported.type,
      fileCount: normalizedAttachments?.length ?? 0,
      isIncognito,
      refusalDetail: {
        stage: "message-intake",
        operation,
        sizeBytes: unsupported.size,
        declaredTypePresent: unsupported.type.length > 0,
        attachmentIndex: normalizedAttachments?.indexOf(unsupported),
        fileExtension,
      },
    });
    const refusal = withRouteFailureSource(
      fail({
        message: t(refusedFileKey([unsupported.name]), {
          fileType: displayFileType,
        }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      }),
      "handler-result",
      "unsupported-attachment-mime-type",
      { mimeType: unsupported.type, fileExtension },
    );
    // The error log above carries the full refusal evidence on this requestId;
    // avoid emitting a second generic HTTP 400 warning row for the same upload.
    markHttpRefusalReported(refusal);
    return refusal;
  }

  // Large video/audio uploads went to storage before the send: check each
  // link (this thread, caller owns it) and take name/type/size from storage.
  let preStored: StoredAttachment[] = [];
  if (params.storedAttachments && params.storedAttachments.length > 0) {
    const resolved = await resolveStoredAttachments({
      storedAttachments: params.storedAttachments,
      threadId,
      user: params.user,
      logger,
      t,
    });
    if (!resolved.success) {
      return resolved;
    }
    preStored = resolved.data;
  }

  // Read beside the stored row below, the next database read of this turn.
  const publicName = isIncognito
    ? Promise.resolve(null)
    : UserRepository.getUserPublicName(userId, logger);
  publicName.catch(() => undefined);

  let fileUploadPromise: Promise<AttachmentUploadOutcome> | undefined;

  // In-memory copy WITH the bytes: the current AI turn reads it directly.
  // The DB row only ever gets the byte-free placeholders (toStoredAttachments).
  let attachmentMetadata: InlineAttachment[] = [];

  // Upload started BEFORE the insert (parallel), resolved into the row swap
  // only AFTER the insert returned (chainAttachmentPersist).
  let uploadPromise: Promise<AttachmentUploadResult> | undefined;

  // Process attachments (both modes)
  if (normalizedAttachments && normalizedAttachments.length > 0) {
    logger.debug("[File Processing] Processing file attachments", {
      fileCount: normalizedAttachments.length,
      isIncognito,
    });

    attachmentMetadata = await Promise.all(
      normalizedAttachments.map(async (file, index) => {
        const audioMode = file.type.startsWith("audio/")
          ? params.attachmentAudioModes?.[index]
          : undefined;
        // In memory for this turn only, never persisted.
        const inline: InlineAttachment = {
          // The id the file is stored under. The turn needs it before the
          // upload ends: a bridge description is cached under it, and a
          // description without it was made and billed again on the next turn
          // of every message with several images (prod 2026-12-23..26: 310 of
          // 976 descriptions). An incognito file is stored in the browser only.
          id: isIncognito
            ? incognitoAttachmentId(index, file.name)
            : createStorageFileId(undefined),
          url: "", // Named below, once the row holds its placeholder
          filename: file.name,
          mimeType: file.type,
          size: file.size,
          ...(audioMode && { audioMode }),
        };
        const bytes = Buffer.from(await file.arrayBuffer());
        // Deterministic parsing can overlap message setup as soon as the
        // upload arrives. The converter joins this work through the cache.
        if (isDocumentMimeType(file.type)) {
          void extractDocumentTextCached(bytes, file.type, logger).catch(
            (error) => {
              logger.error(
                "[File Processing] Could not prepare uploaded document",
                {
                  mimeType: file.type,
                  size: file.size,
                  error: parseError(error),
                },
              );
            },
          );
        }
        return attachInlineMedia(inline, bytes);
      }),
    );

    // Server mode: Upload to storage in background
    if (!isIncognito) {
      uploadPromise = FileAttachmentHandler.processFileAttachments({
        attachments: normalizedAttachments,
        fileIds: attachmentMetadata.map((attachment) => attachment.id),
        threadId,
        userMessageId,
        userId,
        logger,
        t,
      });
      trackPendingUpload(
        attachmentMetadata.map((attachment) => attachment.id),
        uploadPromise,
      );
    }
  }
  const uploading = isIncognito ? [] : [...attachmentMetadata];

  // The converter reads stored uploads only after checking whether it needs
  // their bytes. Keep the metadata order for the per-attachment audio modes.
  if (preStored.length > 0) {
    attachmentMetadata = [...attachmentMetadata, ...preStored];
    uploadPromise = uploadPromise?.then((result): AttachmentUploadResult =>
      result.success
        ? { success: true, data: [...result.data, ...preStored] }
        : result,
    );
    // Nothing left to upload: the finished upload ends the sender's
    // "uploading" note and swaps its previews for the stored files.
    if (!uploadPromise && !isIncognito) {
      uploadPromise = Promise.resolve({ success: true, data: preStored });
    }
  }

  // A queued send's row exists already, with its files in storage.
  const storedRow =
    !isIncognito && attachmentMetadata.length === 0
      ? await readStoredUserRow({ userMessageId, threadId, logger })
      : null;
  const authorName = await publicName;
  if (storedRow && storedRow.attachments.length > 0) {
    attachmentMetadata = storedRow.attachments;
  }

  // Create user message in DB (server mode only - incognito stores in localStorage)
  let resolvedParentMessageId: string | null = effectiveParentMessageId || null;
  // Fired user-message embed — awaited later by the cortex search, not here.
  let userEmbedPromise: Promise<void> = Promise.resolve();
  let userMessageLanded = false;
  let userMessageAuthor:
    | { authorId: string | null; authorName: string | null }
    | undefined;
  if (!isIncognito) {
    const insertPromise = MessagesRepository.createUserMessage({
      messageId: userMessageId,
      threadId,
      rootFolderId,
      role: effectiveRole,
      content: effectiveContent,
      parentId: effectiveParentMessageId || null,
      userId,
      user: params.user,
      authorName,
      logger,
      toolExecutionContext: params.toolExecutionContext,
      reportPromptStage: params.reportPromptStage,
      attachments:
        attachmentMetadata.length > 0
          ? toStoredAttachments(attachmentMetadata)
          : undefined,
    });
    if (uploadPromise) {
      const placeholders = toStoredAttachments(attachmentMetadata);
      // The turn builds its prompt while the upload runs. Without the path it
      // told the model "this image has no link", and it then made one up for
      // a picture sent with that very message (prod 2026-12-26).
      for (const inline of uploading) {
        inline.url = buildStorageFilePath(
          threadId,
          storedFilenameFor(inline.id, inline.filename, inline.mimeType),
        );
      }
      fileUploadPromise = chainAttachmentPersist({
        uploadPromise,
        rowWritten: insertPromise.then(() => undefined),
        persist: (stored) =>
          FileAttachmentHandler.updateMessageWithAttachments({
            userMessageId,
            threadId,
            attachments: stored,
            logger,
          }),
        userMessageId,
        threadId,
        files: attachmentMetadata,
        logger,
      }).then((result): AttachmentUploadOutcome => {
        if (!result.success) {
          for (const inline of uploading) {
            inline.url = "";
          }
          return { ...result, placeholders };
        }
        result.attachments?.forEach((stored, index) => {
          const inline = attachmentMetadata[index];
          if (inline) {
            inline.url = stored.url;
          }
        });
        return result;
      });
    }
    const { resolvedParentId, landed, embedPromise, author } =
      await insertPromise;
    // A queued recording's row was stored without text: it gets the
    // transcript now (the insert above left the existing row untouched).
    if (storedRow?.content === "" && effectiveContent.trim()) {
      await db
        .update(chatMessages)
        .set({ content: effectiveContent, updatedAt: new Date() })
        .where(
          and(
            eq(chatMessages.id, userMessageId),
            eq(chatMessages.threadId, threadId),
            eq(chatMessages.content, ""),
          ),
        );
    }
    userMessageAuthor = author;
    resolvedParentMessageId = resolvedParentId;
    userMessageLanded = landed;
    userEmbedPromise = embedPromise;
  }

  return success({
    userMessageId,
    resolvedParentMessageId,
    userMessageLanded,
    userMessageAuthor,
    fileUploadPromise,
    userEmbedPromise,
    attachmentMetadata:
      attachmentMetadata.length > 0 ? attachmentMetadata : undefined,
  });
}
