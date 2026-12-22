/**
 * Shared logic for send/retry/branch operations
 * ALL three operations work identically - they create a new user message and stream AI response
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";
import { toast } from "next-vibe/ui/hooks/use-toast";
import { apiClient } from "next-vibe/unified-ui/hooks/store";

import meEndpoints from "@/user/private/me/definition";

import { DefaultFolderId } from "../../../../core/execution-context";
import type { ChatMessage } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import chatSettingsDefinition from "../../../chat/settings/definition";
import {
  addErrorMessageToChat,
  patchMessage,
  upsertMessage,
} from "../../../chat/threads/[threadId]/messages/hooks/update-messages";
import { uploadLargeChatFile } from "../../../chat/uploads/client";
import { splitPreUploadedAttachments } from "../../../chat/uploads/constants";
import { scopedTranslation as uploadsTranslation } from "../../../chat/uploads/i18n";
import { ModelSelectionType } from "../../../skills/enum";
import type { FavoriteConfig } from "../../../skills/favorites/db";
import { DEFAULT_TTS_VOICE_ID } from "../../../text-to-speech/constants";
import type { ChatModelId } from "../../models";
import { scopedTranslation } from "../i18n";
import { isBackingFileGone } from "./attachment-readability";
import {
  attachmentAudioModes,
  getFileAudioMode,
} from "./audio-attachment-preferences";
import {
  bindCallSpeech,
  isCallSpeech,
  isInterruptedCallSpeech,
} from "./call-mode/captions";
import { forgetRefusedIncognitoSend } from "./incognito-refused-send";
import type { StreamFailure, UseAIStreamReturn } from "./use-ai-stream";

export type StartStreamFn = UseAIStreamReturn["startStream"];

export interface CreateMessageParams {
  content: string;
  parentMessageId: string | null; // Caller must determine correct parent based on operation
  threadId: string;
  audioInput?: { file: File };
  attachments?: File[];
  operation: "send" | "retry" | "edit";
  // Optional: for send operation with tool confirmations or explicit params
  messageHistory?: ChatMessage[] | null;
  toolConfirmations?: Array<{
    messageId: string;
    confirmed: boolean;
    updatedArgs?: Record<string, string | number | boolean | null>;
  }>;
  /** Image generation settings (used when selectedModel.modelRole === "image-gen") */
  imageSize?: string;
  imageQuality?: string;
  /** Music generation settings (used when selectedModel.modelRole === "audio-gen") */
  musicDuration?: string;
}

export interface MessageOperationDeps {
  logger: EndpointLogger;
  startStream: StartStreamFn;
  currentRootFolderId: DefaultFolderId;
  currentSubFolderId: string | null;
  user: JwtPayloadType;
  settings: {
    selectedModel: ChatModelId;
    selectedSkill: string;
    ttsAutoplay: boolean;
  };
  /** Active favorite config - sent to server for model/tool/context resolution */
  favoriteConfig: FavoriteConfig | null;
  /** Called immediately after the optimistic user message is added - switches the visible branch */
  setLeafMessageId?: (messageId: string) => void;
  locale: CountryLanguage;
  /**
   * Why the send stopped before or around the stream request, for the
   * caller's rollback row: without it the rollback reads as an unexplained
   * "Stream failed" (prod bi-ux8oFff0uamDP, D79cjQ-1NSaaFPkm 12-19: an
   * attachment whose backing file was gone, already counted as
   * CHAT_ATTACHMENT_FILE_GONE).
   */
  onStopped?: (failure: StreamFailure) => void;
}

/**
 * User-message sends whose stream POST has not settled yet, per thread.
 *
 * The server stores a user message under the parent the client names, and
 * the optimistic row of an earlier send is that parent while its POST is
 * still out (slow upload, a resend after a hidden-tab transport failure).
 * A second send that overtakes it names an id the server does not have yet:
 * the server re-parents it to the newest committed row ("parent not
 * committed") and the earlier message lands later as a queued turn, out of
 * order. Sends in one thread therefore go out one after another.
 */
const userSendsInFlight = new Map<
  string,
  { messageId: string; parentId: string | null; settled: Promise<boolean> }
>();
const settledAlready: (started: boolean) => void = () => undefined;

/**
 * Create and send a new user message
 * Used by send, retry, and branch - all work identically
 */
export async function createAndSendUserMessage(
  params: CreateMessageParams,
  deps: MessageOperationDeps,
): Promise<boolean> {
  const {
    logger,
    startStream,
    currentRootFolderId,
    currentSubFolderId,
    settings,
    favoriteConfig,
    setLeafMessageId,
  } = deps;

  const {
    content,
    parentMessageId,
    threadId,
    audioInput,
    attachments,
    operation,
  } = params;

  // Large video/audio files and heavy server-thread attachment batches go to
  // chat storage in parts before the send (chat/uploads); the stream request
  // then carries only small inline files and/or stored links.
  const { preUpload: largeAttachments, inline: inlineAttachments } =
    splitPreUploadedAttachments(attachments ?? [], {
      isIncognito: currentRootFolderId === DefaultFolderId.INCOGNITO,
      hasCustomAudioMode: (file) => getFileAudioMode(file) !== undefined,
    });

  logger.debug(`${operation} operation`, {
    hasAudioInput: !!audioInput,
    hasAttachments: !!attachments,
    attachmentCount: attachments?.length || 0,
  });

  let phase = "prepare-message";
  // Settles this send's userSendsInFlight entry exactly once, on every exit.
  let settleOwnSend = settledAlready;
  try {
    // For tool confirmations, we don't create a new user message
    // We're just confirming existing tool calls
    const hasToolConfirmations =
      params.toolConfirmations && params.toolConfirmations.length > 0;
    const newMessageId = hasToolConfirmations ? null : crypto.randomUUID();

    // Build message history (incognito only - server fetches from DB for server threads)
    // Use provided messageHistory if available (e.g., pre-filtered from send operation)
    let messageHistory: ChatMessage[] | null = params.messageHistory ?? null;
    if (
      !messageHistory &&
      currentRootFolderId === DefaultFolderId.INCOGNITO &&
      parentMessageId
    ) {
      // Load incognito thread messages and walk up parent chain
      const { getMessagesForThread } =
        await import("../../../chat/incognito/storage");
      const threadMessages = await getMessagesForThread(threadId, logger);

      // Walk up parent chain to get only messages in this branch
      messageHistory = [];
      const messageMap = new Map(threadMessages.map((m) => [m.id, m]));
      let currentId: string | null = parentMessageId;
      // A corrupt parentId cycle must end the walk instead of looping forever.
      const visited = new Set<string>();

      while (currentId && !visited.has(currentId)) {
        visited.add(currentId);
        const msg = messageMap.get(currentId);
        if (!msg) {
          break;
        }
        messageHistory.push(msg);
        currentId = msg.parentId;
      }

      // Reverse to get chronological order (oldest first)
      messageHistory.reverse();
    }

    // Incognito threads live only in localStorage - send their current
    // title/description so the server-side thread-rename prompt fragment can
    // see them (server threads read this from their DB row instead).
    let incognitoThreadTitle: string | null = null;
    let incognitoThreadDescription: string | null = null;
    if (currentRootFolderId === DefaultFolderId.INCOGNITO && threadId) {
      const { getIncognitoThread } =
        await import("../../../chat/incognito/storage");
      const incognitoThread = await getIncognitoThread(threadId, logger);
      incognitoThreadTitle = incognitoThread?.title ?? null;
      incognitoThreadDescription = incognitoThread?.description ?? null;
    }

    // A hang-up or barge-in while the thread was loading wins over the
    // pending upload. No provisional bubble or request for the old turn.
    if (audioInput && isInterruptedCallSpeech(audioInput.file)) {
      return false;
    }

    // Incognito user message whose save waits for large uploads.
    let incognitoUnsaved: ChatMessage | null = null;

    // Optimistically add user message to store for immediate UI feedback.
    // The server will emit USER MESSAGE_CREATED with the correct parentId/depth,
    // which will update (replace) this optimistic entry in the store.
    if (!hasToolConfirmations) {
      let messageMetadata: ChatMessage["metadata"] = {};
      if (attachments && attachments.length > 0) {
        if (currentRootFolderId === DefaultFolderId.INCOGNITO) {
          // In incognito mode files are never uploaded to server - convert to base64
          // immediately so the attachment data survives localStorage persistence.
          phase = "load-incognito-attachment-reader";
          const { convertFilesToIncognitoAttachments } =
            await import("../../../chat/incognito/file-utils");
          phase = "read-incognito-attachment";
          const incognitoAttachments = await convertFilesToIncognitoAttachments(
            inlineAttachments,
            getFileAudioMode,
          );
          phase = "prepare-message";
          messageMetadata = {
            isUploadingAttachments: largeAttachments.length > 0,
            attachments: [
              ...incognitoAttachments,
              // Previews until the parted upload stores them (see below).
              ...largeAttachments.map((file) => ({
                id: crypto.randomUUID(),
                url: URL.createObjectURL(file),
                filename: file.name,
                mimeType: file.type,
                size: file.size,
              })),
            ],
          };
        } else {
          // Build optimistic attachment previews with local blob URLs so the UI
          // renders file thumbnails immediately, before the server upload completes.
          const optimisticAttachments = attachments.map((file) => ({
            id: crypto.randomUUID(),
            url: URL.createObjectURL(file),
            filename: file.name,
            mimeType: file.type,
            size: file.size,
            audioMode: getFileAudioMode(file),
          }));
          messageMetadata = {
            isUploadingAttachments: true,
            attachments: optimisticAttachments,
          };
        }
      }
      // A recording sent with files shows both: the files and the
      // transcribing state until its transcript arrives.
      if (audioInput) {
        messageMetadata = { ...messageMetadata, isTranscribing: true };
      }

      const { user } = deps;
      const profile =
        !user.isPublic &&
        (currentRootFolderId === DefaultFolderId.PUBLIC ||
          currentRootFolderId === DefaultFolderId.SHARED)
          ? apiClient.getEndpointData(meEndpoints.GET, logger)
          : undefined;
      const authorName =
        profile?.success && profile.data.id === user.id
          ? profile.data.publicName || null
          : null;
      const optimisticUserMessage: ChatMessage = {
        id: newMessageId!,
        threadId,
        role: ChatMessageRole.USER,
        content: audioInput
          ? (bindCallSpeech(audioInput.file, threadId, newMessageId!) ?? "")
          : content,
        parentId: parentMessageId,
        sequenceId: null,
        authorId:
          currentRootFolderId === DefaultFolderId.INCOGNITO
            ? "incognito"
            : (user.id ?? null),
        authorName,
        isAI: false,
        model: settings.selectedModel,
        skill: settings.selectedSkill,
        errorType: null,
        errorMessage: null,
        errorCode: null,
        metadata: messageMetadata,
        upvotes: 0,
        downvotes: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      upsertMessage(
        threadId,
        currentRootFolderId,
        logger,
        optimisticUserMessage,
      );

      // Incognito lives only in this browser: save the user message now rather
      // than relying on the server's USER MESSAGE_CREATED echo. That echo is the
      // stream's first event, so a page still subscribing to a new thread could
      // miss it - the reply then persisted without its prompt, gone on reload.
      // The echo still overwrites this row (same id). Voice input waits for its
      // transcription, which arrives through the echo.
      // With large files the save waits for their stored links, so no
      // browser-only preview URL ever lands in IndexedDB.
      if (
        currentRootFolderId === DefaultFolderId.INCOGNITO &&
        !audioInput &&
        largeAttachments.length === 0
      ) {
        const { saveMessage } = await import("../../../chat/incognito/storage");
        await saveMessage(optimisticUserMessage, logger);
      } else if (
        currentRootFolderId === DefaultFolderId.INCOGNITO &&
        !audioInput
      ) {
        incognitoUnsaved = optimisticUserMessage;
      }

      // Immediately switch the visible branch to the new message.
      // The auto-switch in useBranchManagement only fires when parentId === currentLeaf,
      // which doesn't hold for retry/branch (they use the grandparent as parentId).
      setLeafMessageId?.(newMessageId!);

      // Add an optimistic assistant placeholder so the group header + loading
      // indicator appear immediately, before the server emits MESSAGE_CREATED.
      // If the server detects the thread is already streaming, the WS event
      // for the user message will carry isQueued: true metadata, and the
      // message-created handler will clean up this optimistic placeholder.
      const optimisticAssistantId = crypto.randomUUID();
      const optimisticAssistantMessage: ChatMessage = {
        id: optimisticAssistantId,
        threadId,
        role: ChatMessageRole.ASSISTANT,
        content: "",
        parentId: newMessageId!,
        sequenceId: null,
        authorId: null,
        authorName: null,
        isAI: true,
        model: settings.selectedModel,
        skill: settings.selectedSkill,
        errorType: null,
        errorMessage: null,
        errorCode: null,
        metadata: { isStreaming: true, isOptimistic: true },
        upvotes: 0,
        downvotes: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      upsertMessage(
        threadId,
        currentRootFolderId,
        logger,
        optimisticAssistantMessage,
      );
    } else {
      logger.debug("Skipping user message creation for tool confirmations", {
        count: params.toolConfirmations?.length ?? 0,
      });
    }

    // Voice mode - resolve voice from favoriteConfig cascade, fall back to default
    const voiceSel = favoriteConfig?.voiceModelSelection;
    const resolvedVoice =
      voiceSel?.selectionType === ModelSelectionType.MANUAL &&
      "manualModelId" in voiceSel &&
      voiceSel.manualModelId
        ? voiceSel.manualModelId
        : DEFAULT_TTS_VOICE_ID;
    const cachedSettings = apiClient.getEndpointData(
      chatSettingsDefinition.GET,
      logger,
    );
    const languageSettings = cachedSettings?.success
      ? cachedSettings.data
      : undefined;
    const effectiveVoiceMode = {
      language: languageSettings?.ttsLanguage,
      enabled:
        settings.ttsAutoplay || (!!audioInput && isCallSpeech(audioInput.file)),
      voice: resolvedVoice,
    };

    // Get user's timezone from browser
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

    // Wait for an earlier send in this thread so the server commits it
    // before this message names it as parent (see userSendsInFlight).
    let effectiveParentId = parentMessageId;
    if (newMessageId) {
      const earlierSend = userSendsInFlight.get(threadId);
      const ownMessageId = newMessageId;
      let resolveOwn = settledAlready;
      const settled = new Promise<boolean>((resolve) => {
        resolveOwn = resolve;
      });
      userSendsInFlight.set(threadId, {
        messageId: ownMessageId,
        parentId: parentMessageId,
        settled,
      });
      settleOwnSend = (started): void => {
        settleOwnSend = settledAlready;
        if (userSendsInFlight.get(threadId)?.messageId === ownMessageId) {
          userSendsInFlight.delete(threadId);
        }
        resolveOwn(started);
      };
      if (earlierSend) {
        phase = "wait-earlier-send";
        const waitStartedAt = Date.now();
        const earlierStarted = await earlierSend.settled;
        // The earlier message never reached the server (its failure bubble
        // replaced it): hang this one under that message's own parent.
        if (!earlierStarted && parentMessageId === earlierSend.messageId) {
          effectiveParentId = earlierSend.parentId;
          patchMessage(threadId, currentRootFolderId, logger, newMessageId, {
            parentId: effectiveParentId,
          });
        }
        logger.debug("Send waited for an earlier send in the same thread", {
          threadId,
          earlierMessageId: earlierSend.messageId,
          earlierStarted,
          waitedMs: Date.now() - waitStartedAt,
          reparented: effectiveParentId !== parentMessageId,
        });
      }
    }

    // Start AI stream (all model types go through ai-stream, including image/audio)
    // POST is fire-and-forget - WS events handled by useMessagesSubscription
    // If the thread is already streaming, the server auto-queues the message.
    // favoriteConfig carries the full cascade config (models, tools, context).
    // Server uses it directly - no re-query needed.
    const storedAttachments: Array<{ url: string }> = [];
    if (largeAttachments.length > 0 && newMessageId) {
      phase = "upload-large-attachment";
      const stored: NonNullable<
        NonNullable<ChatMessage["metadata"]>["attachments"]
      > = [];
      for (const file of largeAttachments) {
        const uploaded = await uploadLargeChatFile({
          file,
          threadId,
          rootFolderId: currentRootFolderId,
          user: deps.user,
          logger,
          locale: deps.locale,
        });
        if (!uploaded.success) {
          settleOwnSend(false);
          const message = uploadsTranslation
            .scopedT(deps.locale)
            .t("errors.uploadInterrupted");
          addErrorMessageToChat(
            threadId,
            currentRootFolderId,
            message,
            "HTTP_ERROR",
            null,
            null,
            logger,
            undefined,
            newMessageId,
          );
          toast({ description: message, variant: "destructive" });
          logger.info("Send stopped: large attachment upload failed", {
            rootFolderId: currentRootFolderId,
            fileBytes: file.size,
            mimeType: file.type,
            largeAttachmentCount: largeAttachments.length,
          });
          deps.onStopped?.({
            stage: "upload-interrupted",
            errorKey: uploaded.errorType.errorKey,
            errorCode: uploaded.errorType.errorCode,
          });
          return false;
        }
        storedAttachments.push({ url: uploaded.data.fileUrl });
        stored.push({
          id: uploaded.data.fileId,
          url: uploaded.data.fileUrl,
          filename: uploaded.data.filename,
          mimeType: uploaded.data.mimeType,
          size: uploaded.data.size,
        });
      }
      if (incognitoUnsaved) {
        const inlineStored = (
          incognitoUnsaved.metadata?.attachments ?? []
        ).filter((attachment) => !attachment.url.startsWith("blob:"));
        const savedMessage: ChatMessage = {
          ...incognitoUnsaved,
          metadata: {
            ...incognitoUnsaved.metadata,
            isUploadingAttachments: false,
            attachments: [...inlineStored, ...stored],
          },
        };
        patchMessage(threadId, currentRootFolderId, logger, newMessageId, {
          metadata: savedMessage.metadata,
        });
        const { saveMessage } = await import("../../../chat/incognito/storage");
        await saveMessage(savedMessage, logger);
      }
    }

    phase = "submit-stream";
    let refusal: StreamFailure | undefined;
    const streamStarted = await startStream(
      {
        operation,
        rootFolderId: currentRootFolderId,
        subFolderId: currentSubFolderId ?? null,
        threadId: threadId ?? null,
        userMessageId: newMessageId,
        parentMessageId: effectiveParentId ?? null,
        content,
        role: ChatMessageRole.USER,
        model: settings.selectedModel,
        skill: settings.selectedSkill ?? null,
        favoriteConfig,
        toolConfirmations: params.toolConfirmations ?? null,
        messageHistory: messageHistory ?? [],
        incognitoThreadTitle,
        incognitoThreadDescription,
        attachments: inlineAttachments.length > 0 ? inlineAttachments : null,
        storedAttachments:
          storedAttachments.length > 0 ? storedAttachments : null,
        attachmentAudioModes: attachmentAudioModes(inlineAttachments),
        voiceMode: effectiveVoiceMode,
        audioInput: audioInput
          ? { ...audioInput, language: languageSettings?.sttLanguage }
          : { file: null },
        timezone,
        imageSize: params.imageSize,
        imageQuality: params.imageQuality,
        musicDuration: params.musicDuration,
        executionContext: { mode: "local" as const },
      },
      (failure) => {
        refusal = failure;
      },
    );

    settleOwnSend(streamStarted);

    if (!streamStarted) {
      // addErrorMessageToChat (called inside startStream on failure) already
      // reverts the optimistic user message and adds an error message in its place.
      // Incognito saved that user message before the request: a send the
      // server refused leaves local storage too (incognito-refused-send.ts).
      if (
        currentRootFolderId === DefaultFolderId.INCOGNITO &&
        newMessageId &&
        refusal?.stage === "server-rejection"
      ) {
        await forgetRefusedIncognitoSend(threadId, newMessageId, logger);
      }
      return false;
    }

    // Input is cleared when the server-emitted USER MESSAGE_CREATED event arrives
    // (handled in event-handlers.ts). This ensures input is only cleared once the
    // message is confirmed persisted (or saved to incognito localStorage).
    return true;
  } catch (error) {
    settleOwnSend(false);
    const cause = parseError(error);
    // The picked file itself is gone (deleted, moved, Android content
    // permission lapsed) between the pre-send check and this full read
    // (prod 0msL4rkjSbkMSeUo: NotReadableError on a 62 KB incognito
    // attachment). The user gets the toast and keeps the draft; counted
    // like the same case before send (CHAT_ATTACHMENT_FILE_GONE).
    const backingFileGone =
      phase === "read-incognito-attachment" && isBackingFileGone(cause.name);
    if (backingFileGone) {
      const { t } = scopedTranslation.scopedT(deps.locale);
      toast({
        description: t("input.attachments.unreadable"),
        variant: "destructive",
      });
    }
    const failureContext = {
      phase,
      rootFolderId: currentRootFolderId,
      refusalDetail: {
        threadId,
        attachmentCount: attachments?.length ?? 0,
        attachmentBytes:
          attachments?.reduce((bytes, file) => bytes + file.size, 0) ?? 0,
        hasAudioInput: audioInput !== undefined,
      },
    };
    if (backingFileGone) {
      logger.info(OperationalOutcome.CHAT_ATTACHMENT_FILE_GONE, {
        ...failureContext,
        errorName: cause.name,
      });
      deps.onStopped?.({ stage: "attachment-unreadable" });
      return false;
    }
    logger.error(`Failed to ${operation} message`, cause, failureContext);
    deps.onStopped?.({ stage: "client-error" });
    return false;
  }
}
