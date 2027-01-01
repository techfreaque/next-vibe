"use client";

/**
 * Chat Input Component
 * Main input area for sending messages with voice support
 */
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { MAX_UPLOAD_BYTES } from "next-vibe/core/route/body-limit";
import type {
  AllowanceRefusal,
  InferenceAccessRefusal,
} from "next-vibe/core/route/response.schema";
import { endpoints as cronIdEndpoints } from "next-vibe/tasks/cron/[id]/definition";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Form } from "next-vibe/ui/components/form/form";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Mic } from "next-vibe/ui/components/icons/Mic";
import { Phone } from "next-vibe/ui/components/icons/Phone";
import { Send } from "next-vibe/ui/components/icons/Send";
import { Square } from "next-vibe/ui/components/icons/Square";
import { X } from "next-vibe/ui/components/icons/X";
import { Kbd } from "next-vibe/ui/components/kbd";
import { Link } from "next-vibe/ui/components/link";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import { Textarea } from "next-vibe/ui/components/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "next-vibe/ui/components/tooltip";
import { P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { useCachedEndpointValue } from "next-vibe/unified-ui/hooks/use-cached-endpoint-value";
import type { JSX } from "react";
import { useCallback, useLayoutEffect, useMemo, useState } from "react";

import { FreeTierPrompt } from "@/credits/public-cap/funnel/widget";
import { listedSpendable } from "@/credits/spendable";

import { isIncognitoFolder } from "../../../chat/config";
import { getAgentMessageMaxLength } from "../../../chat/constants";
import { NEW_MESSAGE_ID, ThreadStreamingState } from "../../../chat/enum";
import foldersDefinition from "../../../chat/folders/[rootFolderId]/definition";
import rootPermissionsDefinition from "../../../chat/folders/[rootFolderId]/root-permissions/definition";
import { useChatBootContext } from "../../../chat/hooks/context";
import { useChatStore } from "../../../chat/hooks/store";
import { useChatNavigationStore } from "../../../chat/hooks/use-chat-navigation-store";
import { useModelSelectorState } from "../../../chat/hooks/model-selector-state";
import { useChatSettings } from "../../../chat/settings/hooks";
import { ChatSettingsRepositoryClient } from "../../../chat/settings/repository-client";
import { endsWithCreditCard } from "../../../chat/threads/[threadId]/messages/credit-refusal";
import messagesDefinition from "../../../chat/threads/[threadId]/messages/definition";
import {
  type MessageOperationsDeps,
  useMessageOperations,
} from "../../../chat/threads/[threadId]/messages/hooks/use-operations";
import { CortexButton } from "../../../cortex/widget/cortex-button";
import { useProviderAvailability } from "../../../availability/env-availability-store";
import {
  DEFAULT_IMAGE_GEN_MODEL_SELECTION,
  IMAGE_GEN_ALIAS,
} from "../../../media/image-generation/constants";
import { getBestImageGenModel } from "../../../media/image-generation/models";
import {
  DEFAULT_INPUT_TOKENS,
  DEFAULT_OUTPUT_TOKENS,
} from "../../../models/constants";
import { calculateCreditCost } from "../../../models/models";
import { checkUncensoredConsentBeforeSend } from "../../../models/uncensored-consent/hooks";
import { UncensoredConsentGate } from "../../../models/uncensored-consent/widget/consent-gate";
import type { FavoriteConfig } from "../../../skills/favorites/db";
import { ChatFavoritesRepositoryClient } from "../../../skills/favorites/repository-client";
import {
  DEFAULT_VIDEO_VISION_MODEL_SELECTION,
  getDefaultImageVisionModel,
} from "../../constants";
import { endedChatModelRoute } from "../../../models/selection/model-retirement";
import { useFreeUseNotice } from "../../free-use-notice/use-notice";
import {
  getChatModelForUser,
  getChatModelInputsForUser,
  isRetiredChatModel,
} from "../../models";
import {
  getBestImageVisionModel,
  getBestVideoVisionModel,
} from "../../vision-models";
import { CallModeIndicator } from "../hooks/call-mode-indicator";
import { FileUploadButton } from "../hooks/file-upload-button";
import {
  ImageQuality,
  ImageSize,
  MusicDuration,
  useChatInputStore,
} from "../hooks/input-store";
import { RecordingInputArea } from "../hooks/recording-input-area";
import { useAIStreamStore } from "../hooks/store";
import {
  type ChatAttachmentRefusal,
  getChatAttachmentRefusal,
  getChatAttachmentRefusalMessage,
} from "../hooks/upload-limit";
import { useAIStream } from "../hooks/use-ai-stream";
import { useRestoreUnsentMessages } from "../hooks/unsent-message";
import { getDraftKey } from "../hooks/use-input-autosave";
import { useVoiceRecording } from "../hooks/use-voice-recording";
import { useVoiceRuntimeState } from "../hooks/voice-mode/store";
import { scopedTranslation as aiStreamScopedTranslation } from "../i18n";
import { AudioAttachmentChoices } from "./audio-attachment/choice";
import { useAudioAttachments } from "./audio-attachment/use-audio-attachments";
import { TOUR_DATA_ATTRS } from "./chat-ui/data-attrs";
import { GuestTermsNotice } from "./guest-terms-notice";
import { InferenceAccessCard } from "./inference-access-card";
import { assessMediaRequest, recommendMediaModel } from "./media-compatibility";
import { ModelRetirementNotice } from "./model-retirement-notice";
import { OutOfCreditsCard, SignInToPostCard } from "./out-of-credits-card";
import { Selector } from "./selector";
import { TapToPlayButton } from "./tap-to-play-button";
import { ToolsButton } from "./tools-button";
import { useInputHandlers } from "./use-input-handlers";

interface ChatInputProps {
  className?: string;
}

export function ChatInput({ className }: ChatInputProps): JSX.Element {
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const locale = useWidgetLocale();
  const availability = useProviderAvailability();

  // Boot context
  const bootContext = useChatBootContext();
  const { initialSettingsData, initialSkillData } = bootContext;
  // Input store
  const input = useChatInputStore((s) => s.input);
  const setInput = useChatInputStore((s) => s.setInput);
  const attachments = useChatInputStore((s) => s.attachments);
  const rawSetAttachments = useChatInputStore((s) => s.setAttachments);
  const inputRef = useChatInputStore((s) => s.inputRef);
  const openDraft = useChatInputStore((s) => s.openDraft);

  // Navigation state
  const activeThreadId = useChatNavigationStore((s) => s.activeThreadId);
  const currentRootFolderId = useChatNavigationStore(
    (s) => s.currentRootFolderId,
  );
  const currentSubFolderId = useChatNavigationStore(
    (s) => s.currentSubFolderId,
  );

  // Chat store
  const threads = useChatStore((s) => s.threads);
  const folders = useChatStore((s) => s.folders);
  const activeThread = activeThreadId
    ? (threads[activeThreadId] ?? null)
    : null;

  // Settings - pass SSR initialData so no client fetch on hydration
  const { settings, setTTSAutoplay, updateSettings } = useChatSettings(
    user,
    logger,
    initialSettingsData,
  );
  const defaults = ChatSettingsRepositoryClient.getDefaults(user, availability);
  const effectiveSettings = settings ?? defaults;
  const ttsAutoplay = effectiveSettings.ttsAutoplay;
  const selectedSkill = effectiveSettings.selectedSkill;
  const selectedModel = effectiveSettings.selectedModel;
  const ended = selectedModel
    ? endedChatModelRoute(selectedModel, availability, user)
    : undefined;
  const retiredModel =
    selectedModel && (isRetiredChatModel(selectedModel) || ended)
      ? selectedModel
      : null;
  // Draft key - unique per thread/folder context
  const draftKey = getDraftKey(
    activeThreadId,
    currentRootFolderId,
    currentSubFolderId,
  );

  useLayoutEffect(() => {
    openDraft(draftKey, logger);
  }, [draftKey, logger, openDraft]);
  useRestoreUnsentMessages({ draftKey, user, locale, logger });

  const [attachmentRefusal, setAttachmentRefusal] = useState<{
    draftKey: string;
    refusal: ChatAttachmentRefusal;
  } | null>(null);
  const setAttachments = useCallback(
    (newAttachments: File[] | ((prev: File[]) => File[])) => {
      const composer = useChatInputStore.getState();
      if (composer.draftKey !== draftKey) {
        return false;
      }
      const previous = composer.attachments;
      const updated =
        typeof newAttachments === "function"
          ? newAttachments(previous)
          : newAttachments;
      const refusal =
        updated.length > previous.length
          ? getChatAttachmentRefusal(updated)
          : null;
      if (refusal !== null) {
        setAttachmentRefusal({ draftKey, refusal });
        logger.info("Draft attachment selection exceeded the upload limit", {
          rootFolderId: currentRootFolderId,
          attachmentBytes: refusal.uploadBytes,
          uploadLimitBytes: refusal.limitBytes,
          inlineUploadLimitBytes: MAX_UPLOAD_BYTES,
          refusalKind: refusal.kind,
        });
        return false;
      }
      setAttachmentRefusal(null);
      rawSetAttachments(updated);
      return true;
    },
    [rawSetAttachments, draftKey, logger, currentRootFolderId],
  );

  // AI stream - destructure callbacks directly so they are stable useCallback refs
  const { startStream: aiStartStream, cancelStream: aiCancelStream } =
    useAIStream();

  // leafMessageId from nav store (set by messages widget on branch switch, syncs URL)
  const leafMessageId = useChatNavigationStore((s) => s.leafMessageId);

  // Memoize settings object to avoid new reference on every render
  const messageOpSettings: MessageOperationsDeps["settings"] = useMemo(
    () =>
      ({
        selectedModel: effectiveSettings.selectedModel ?? null,
        selectedSkill: effectiveSettings.selectedSkill,
        ttsAutoplay: effectiveSettings.ttsAutoplay,
      }) satisfies MessageOperationsDeps["settings"],
    [
      effectiveSettings.selectedModel,
      effectiveSettings.selectedSkill,
      effectiveSettings.ttsAutoplay,
    ],
  );

  // Build FavoriteConfig for public users from localStorage
  // Signed-in users: server loads from DB via activeFavoriteId, so send null
  const favoriteConfig = useMemo((): FavoriteConfig | null => {
    if (!user.isPublic) {
      return null;
    }
    const activeFavId = effectiveSettings.activeFavoriteId;
    if (!activeFavId) {
      return null;
    }
    const stored = ChatFavoritesRepositoryClient.loadLocalFavoriteSync(
      activeFavId,
      logger,
    );
    if (!stored) {
      return null;
    }
    return ChatFavoritesRepositoryClient.buildLocalFavoriteConfig(stored);
  }, [user.isPublic, effectiveSettings.activeFavoriteId, logger]);

  const messageOpsDeps = useMemo(() => {
    return {
      startStream: aiStartStream,
      cancelStream: aiCancelStream,
      activeThreadId,
      currentRootFolderId,
      currentSubFolderId,
      leafMessageId,
      settings: messageOpSettings,
      favoriteConfig,
    } satisfies MessageOperationsDeps;
  }, [
    aiStartStream,
    aiCancelStream,
    activeThreadId,
    currentRootFolderId,
    currentSubFolderId,
    leafMessageId,
    messageOpSettings,
    favoriteConfig,
  ]);

  // Message operations
  const messageOps = useMessageOperations(messageOpsDeps);

  const [firstSendRefusal, setFirstSendRefusal] = useState<{
    draftKey: string;
    refusal: InferenceAccessRefusal;
  } | null>(null);
  const { sendMessage } = messageOps;
  const sendMessageWithStreamNotify = useCallback<typeof sendMessage>(
    async (params, onThreadCreated) => {
      setFirstSendRefusal((current) =>
        current?.draftKey === draftKey ? null : current,
      );
      const result = await sendMessage(params, onThreadCreated);
      if (result.createdThreadId && result.failure?.inferenceAccess) {
        // A refused first send rolls back its provisional thread. Keep the
        // same card in the original composer where the draft is restored.
        setFirstSendRefusal({
          draftKey,
          refusal: result.failure.inferenceAccess,
        });
      }
      return result;
    },
    [draftKey, sendMessage],
  );

  const stopGeneration = messageOps.stopGeneration;

  // Permissions
  // Boot permissions belong to the root folder the page was last rendered for.
  // The page re-renders when visiting e.g. Public, while switching back to
  // another root is client-only - so any other root fetches its own.
  const bootRootMatches =
    bootContext.initialRootFolderId === currentRootFolderId;
  const rootPermissionsQuery = useApiQuery({
    endpoint: rootPermissionsDefinition.GET,
    urlPathParams: { rootFolderId: currentRootFolderId },
    logger,
    user,
    options: {
      enabled: !bootRootMatches && !isIncognitoFolder(currentRootFolderId),
      staleTime: Infinity,
    },
  });
  // Switching roots client-side: permissions are unknown until the query
  // lands - keep posting blocked, but don't flash "no permission" meanwhile.
  const rootPermissionsPending =
    !bootRootMatches &&
    !isIncognitoFolder(currentRootFolderId) &&
    rootPermissionsQuery.data === undefined;
  const rootFolderPermissions = useMemo(() => {
    if (bootRootMatches) {
      return bootContext.rootFolderPermissions;
    }
    // Incognito is local-only: everyone can always post
    if (isIncognitoFolder(currentRootFolderId)) {
      return { canCreateThread: true, canCreateFolder: true };
    }
    return (
      rootPermissionsQuery.data ?? {
        canCreateThread: false,
        canCreateFolder: false,
      }
    );
  }, [
    bootRootMatches,
    bootContext.rootFolderPermissions,
    currentRootFolderId,
    rootPermissionsQuery.data,
  ]);
  // Sub-folder permissions (e.g. guests may post in Public but not in its
  // Announcements sub-folder). The chat store's `folders` map is not fed by the
  // sidebar, so read the folder list query (same cache as the sidebar) - and
  // deny until it has landed: falling back to the ROOT permission meanwhile let
  // a guest type into a sub-folder they cannot post in.
  const needsSubFolderPermissions =
    !activeThread &&
    !!currentSubFolderId &&
    !folders[currentSubFolderId] &&
    !isIncognitoFolder(currentRootFolderId);
  const subFoldersQuery = useApiQuery({
    endpoint: foldersDefinition.GET,
    urlPathParams: { rootFolderId: currentRootFolderId },
    logger,
    user,
    options: {
      enabled: needsSubFolderPermissions,
      staleTime: 60 * 1000,
      refetchOnWindowFocus: false,
    },
  });
  const subFolderList =
    subFoldersQuery.data?.folders ??
    (bootRootMatches ? bootContext.initialFoldersData?.folders : undefined);
  const subFolderPermissionsPending =
    needsSubFolderPermissions && subFolderList === undefined;
  const canPost = useMemo(() => {
    if (activeThread) {
      // canPost is null when the thread inherits from its folder (treat as allowed).
      // canPost is undefined when the thread came from a WS event that omitted it
      // (e.g. thread-created partial payload). In that case fall back to the root
      // folder permission so public users can't post in folders they can't post in.
      if (activeThread.canPost === null) {
        return true;
      }
      if (activeThread.canPost === undefined) {
        return rootFolderPermissions.canCreateThread;
      }
      return activeThread.canPost;
    }
    if (currentSubFolderId) {
      const currentFolder = folders[currentSubFolderId];
      if (currentFolder) {
        // Same logic: undefined means the folder came from a partial WS payload.
        return (
          currentFolder.canCreateThread ?? rootFolderPermissions.canCreateThread
        );
      }
      if (isIncognitoFolder(currentRootFolderId)) {
        return rootFolderPermissions.canCreateThread;
      }
      // Not loaded yet → deny; loaded but absent (not visible to this user) → deny.
      const listedFolder = subFolderList?.find(
        (folder) => folder.id === currentSubFolderId,
      );
      return listedFolder?.canCreateThread ?? false;
    }
    return rootFolderPermissions.canCreateThread;
  }, [
    activeThread,
    currentSubFolderId,
    currentRootFolderId,
    folders,
    rootFolderPermissions,
    subFolderList,
  ]);
  const noPermissionReason = undefined; // Simplified - full logic can be restored later

  const { t } = aiStreamScopedTranslation.scopedT(locale);
  const voiceRuntime = useVoiceRuntimeState();
  const voiceUnconfigured = !availability.voice;

  const currentModel = selectedModel
    ? getChatModelForUser(selectedModel, user, availability)
    : null;
  const modelSupportsTools = currentModel?.supportsTools ?? false;
  const inputMaxLength = getAgentMessageMaxLength(currentModel?.contextWindow);
  // Estimate the minimum credit cost for one turn with the selected model.
  // If the user's balance is below this, block sending before the request even reaches the server.
  const modelCost =
    currentModel && !retiredModel
      ? calculateCreditCost(
          currentModel,
          DEFAULT_INPUT_TOKENS,
          DEFAULT_OUTPUT_TOKENS,
        )
      : 0;
  // Allow typing during streaming - queued messages can be sent while AI is active
  const noCredits = modelCost > 0 && messageOps.creditsTotal <= 0;
  const insufficientCredits =
    !noCredits &&
    modelCost > 0 &&
    listedSpendable(
      {
        free: messageOps.creditsFree,
        paid: messageOps.creditsTotal - messageOps.creditsFree,
      },
      currentModel?.apiProvider,
    ) < modelCost;
  const isInputDisabled = !canPost || noCredits || insufficientCredits;
  const outOfCredits = canPost && (noCredits || insufficientCredits);
  const [dismissedWalletNotice, setDismissedWalletNotice] = useState<string>();
  const walletNoticeKey = `${draftKey}:${selectedModel}:${messageOps.creditsTotal}`;
  // Guest in Public: reading is open, posting needs an account. The sign-up
  // card replaces the textarea instead of a bare "no permission" line.
  const guestNeedsAccount =
    !canPost &&
    user.isPublic &&
    currentRootFolderId === DefaultFolderId.PUBLIC &&
    !rootPermissionsPending &&
    !subFolderPermissionsPending;

  // Model-type-aware UI
  // Chat stream pipeline only handles chat models; image/audio go through separate endpoints.
  // Use outputs[] capability flags instead of the removed modelRole field.
  const isImageModel =
    currentModel?.outputs?.includes("image") === true &&
    !currentModel?.outputs?.includes("text");
  // Audio-gen models never reach the chat stream pipeline - always false here.
  const isAudioModel = false;
  // isGenerativeModel: pure generator - no streaming conversation, hides voice/call mode
  const isGenerativeModel = isImageModel || isAudioModel;
  // Show image size/quality settings only for image-only output models
  const hasImageOutputSettings =
    currentModel?.outputs?.includes("image") === true &&
    !currentModel?.outputs?.includes("text");
  // Determine which file types can be uploaded based on model capability OR bridge model availability.
  // If the current model natively accepts the modality, allow upload directly.
  // Otherwise, check if a bridge model (vision/STT) is available to convert the upload.
  const canAcceptImages =
    currentModel?.inputs?.includes("image") === true ||
    !!(favoriteConfig?.imageVisionModelSelection
      ? getBestImageVisionModel(
          favoriteConfig.imageVisionModelSelection,
          user,
          availability,
        )
      : getDefaultImageVisionModel(user, availability));
  const canAcceptVideo =
    currentModel?.inputs?.includes("video") === true ||
    !!getBestVideoVisionModel(
      favoriteConfig?.videoVisionModelSelection ??
        DEFAULT_VIDEO_VISION_MODEL_SELECTION,
      user,
      availability,
    );
  const modelInputs = currentModel
    ? getChatModelInputsForUser(currentModel, user, availability)
    : [];
  const audio = useAudioAttachments({
    hearsAudio: currentModel ? modelInputs.includes("audio") : null,
    files: attachments,
    selectedSkill,
    activeFavoriteId: effectiveSettings.activeFavoriteId,
    guestFavorite: favoriteConfig,
  });

  const acceptedMedia = {
    image: canAcceptImages,
    audio: audio.canAccept,
    video: canAcceptVideo,
  };
  const imageToolEnabled =
    effectiveSettings.toolPreferences?.aiEnabled?.[IMAGE_GEN_ALIAS] !== false;
  const imageGenSelection =
    favoriteConfig?.imageGenModelSelection ?? DEFAULT_IMAGE_GEN_MODEL_SELECTION;
  const canUseImageTool =
    !!currentModel?.supportsTools &&
    imageToolEnabled &&
    !!getBestImageGenModel(imageGenSelection, user, availability);
  const checkMedia = (
    content: string,
    files: readonly File[],
  ): ReturnType<typeof assessMediaRequest> =>
    assessMediaRequest({
      model: currentModel,
      modelInputs,
      content,
      attachments: files,
      acceptedMedia,
      canUseImageTool,
    });
  const {
    attachedMedia,
    needsAttachmentSupport,
    canBridgeAttachments,
    needsImageOutput,
    canSend: canSendDraft,
  } = checkMedia(input, attachments);
  const onlyAudioChoice =
    audio.choice !== null &&
    canBridgeAttachments &&
    attachedMedia.every(
      (media) => media === "audio" || modelInputs.includes(media),
    );
  const mediaMessage = currentModel
    ? needsAttachmentSupport && !onlyAudioChoice
      ? t(
          canBridgeAttachments
            ? "mediaCompatibility.attachmentBridge"
            : "mediaCompatibility.attachmentUnsupported",
          { model: currentModel.name },
        )
      : needsImageOutput
        ? t(
            canUseImageTool
              ? "mediaCompatibility.imageTool"
              : "mediaCompatibility.imageUnsupported",
            { model: currentModel.name },
          )
        : null
    : null;
  const mediaModel =
    mediaMessage && currentModel
      ? recommendMediaModel({
          model: currentModel,
          media: attachedMedia,
          imageOutput: needsImageOutput,
          user,
          availability,
        })
      : null;

  const storedRefusal = useAIStreamStore((s) => s.creditRefusal);
  const refusedAllowance = useAIStreamStore((s) => s.creditRefusalAllowance);
  const refusedModel = useAIStreamStore((s) => s.creditRefusalModel);
  const setCreditRefusal = useAIStreamStore((s) => s.setCreditRefusal);
  // Paid credits and a model the pause leaves room for are not held up by it.
  const pausedAllowance =
    refusedAllowance &&
    !(messageOps.creditsTotal > messageOps.creditsFree) &&
    (selectedModel === refusedModel || modelCost > refusedAllowance.remaining)
      ? refusedAllowance
      : undefined;
  const { notice: pause } = useFreeUseNotice(pausedAllowance, locale);
  const sendingPaused = pause !== null && !pause.mayAskAgain;
  // A closed notice comes back when the person tries to send again.
  const [closedPause, setClosedPause] = useState<AllowanceRefusal>();
  const creditRefusal =
    storedRefusal &&
    (refusedAllowance === undefined ||
      (pausedAllowance !== undefined && pausedAllowance !== closedPause));
  // The message chosen to go out by itself. Any change to it takes the choice back.
  const [heldMessage, setHeldMessage] = useState<string | null>(null);
  if (heldMessage !== null && !storedRefusal) {
    setHeldMessage(null);
  }
  const messageToHold = `${draftKey}:${attachments.length}:${input}`;

  // Input handlers
  const inputHandlers = useInputHandlers({
    sendMessage: (params, onThreadCreated) => {
      audio.settleModes(params.attachments);
      return sendMessageWithStreamNotify(params, onThreadCreated);
    },
    user,
    locale,
    logger,
    draftKey,
    canSend: (resendOnAgree) => {
      if (retiredModel) {
        return Promise.resolve(false);
      }
      if (sendingPaused) {
        setClosedPause(undefined);
        return Promise.resolve(false);
      }
      return checkUncensoredConsentBeforeSend(
        selectedModel,
        user,
        logger,
        locale,
        resendOnAgree,
      );
    },
    canSendMedia: (content, files): boolean =>
      checkMedia(content, files).canSend,
  });
  const {
    canSubmitAudio,
    handleSubmit,
    submitWithContent,
    submitWithAudio,
    handleKeyDown,
  } = inputHandlers;

  // Build dynamic accept string: always include documents, conditionally include media
  const acceptParts = useMemo(() => {
    const parts: string[] = [];
    if (canAcceptImages) {
      parts.push("image/*");
    }
    if (canAcceptVideo) {
      parts.push("video/*");
    }
    if (audio.canAccept) {
      parts.push("audio/*");
    }
    // Documents are always accepted (text modality)
    parts.push("application/pdf", "text/*", ".doc", ".docx", ".xls", ".xlsx");
    return parts.join(",");
  }, [canAcceptImages, canAcceptVideo, audio.canAccept]);

  const showFileUpload =
    !isGenerativeModel || currentModel?.inputs?.includes("image") === true;

  // Generation settings from store
  const imageSize = useChatInputStore((s) => s.imageSize);
  const imageQuality = useChatInputStore((s) => s.imageQuality);
  const musicDuration = useChatInputStore((s) => s.musicDuration);
  const setImageSize = useChatInputStore((s) => s.setImageSize);
  const setImageQuality = useChatInputStore((s) => s.setImageQuality);
  const setMusicDuration = useChatInputStore((s) => s.setMusicDuration);

  // Aborting state - user clicked cancel but STREAM_FINISHED hasn't arrived yet
  const isAborting = useAIStreamStore((s) =>
    activeThreadId ? s.isAborting(activeThreadId) : false,
  );
  // Submitting state - send clicked but stream hasn't confirmed start yet
  const isSubmitting = useChatInputStore((s) =>
    s.pendingSubmissions.has(draftKey),
  );

  // Background tasks for this thread (wakeUp tasks still pending/running)
  // Only these two fields: the input must not render for every piece of a
  // streaming answer. The messages view reads the thread itself.
  const cachedMessages = {
    endpoint: messagesDefinition.GET,
    urlPathParams: { threadId: activeThreadId ?? "" },
    requestData: { rootFolderId: currentRootFolderId },
    logger,
  };
  const cachedBackgroundTasks = useCachedEndpointValue({
    ...cachedMessages,
    select: (data) => data.backgroundTasks,
  });
  const cachedStreamingState = useCachedEndpointValue({
    ...cachedMessages,
    select: (data) => data.streamingState,
  });
  // The refusal in the chat already offers the plans.
  const creditCardInChat = useCachedEndpointValue({
    ...cachedMessages,
    select: (data) =>
      outOfCredits &&
      endsWithCreditCard(
        data.messages,
        leafMessageId,
        currentRootFolderId,
        user,
      ),
  });
  const backgroundTasks =
    activeThreadId && activeThreadId !== NEW_MESSAGE_ID
      ? (cachedBackgroundTasks ?? [])
      : [];

  const deleteTaskMutation = useApiMutation(
    cronIdEndpoints.DELETE,
    logger,
    user,
  );
  const handleCancelBackgroundTask = useCallback(
    (taskId: string) => {
      void deleteTaskMutation
        .mutateAsync({ urlPathParams: { id: taskId } })
        .then((result) => {
          if (!result.success || !activeThreadId) {
            return undefined;
          }
          apiClient.updateEndpointData(
            messagesDefinition.GET,
            logger,
            (old) => {
              if (!old?.success) {
                return old;
              }
              return {
                ...old,
                data: {
                  ...old.data,
                  backgroundTasks: old.data.backgroundTasks.filter(
                    (task) => task.id !== taskId,
                  ),
                },
              };
            },
            {
              urlPathParams: { threadId: activeThreadId },
              requestData: { rootFolderId: currentRootFolderId },
            },
          );
          return undefined;
        });
    },
    [deleteTaskMutation, activeThreadId, currentRootFolderId, logger],
  );

  // Show stop button when streaming OR when TTS is playing OR when aborting OR when waiting.
  // streamingState from messages cache is the authoritative signal (driven by WS events).
  // "waiting" = stream ended but a background task is still in flight (set by streaming-state-changed WS event).
  const cacheStreamingState =
    activeThreadId && activeThreadId !== NEW_MESSAGE_ID
      ? cachedStreamingState
      : undefined;
  const isActivelyStreaming =
    cacheStreamingState === ThreadStreamingState.STREAMING;
  const isWaiting = cacheStreamingState === ThreadStreamingState.WAITING;
  const showStopButton =
    isActivelyStreaming ||
    isAborting ||
    isWaiting ||
    isSubmitting ||
    voiceRuntime.isSpeaking;

  // Voice recording state
  const voice = useVoiceRecording({
    offersCreditRecovery: true,
    user,
    currentValue: input,
    onValueChange: setInput,
    onSubmitText: submitWithContent,
    canSubmitAudio,
    onSubmitAudio: async (file): Promise<void> => {
      await submitWithAudio(file);
    },
    logger,
    locale,
  });

  // Stable callbacks for child components
  const handleRemoveFile = useCallback(
    (index: number) => {
      setAttachments((prev) => {
        const updated = [...prev];
        updated.splice(index, 1);
        return updated;
      });
    },
    [setAttachments],
  );

  const handleSendVoice = useCallback(
    () => void voice.submitAudioDirectly(),
    [voice],
  );

  // Smart send: in STT mode uses voice.submitVoice(), otherwise normal submit
  const handleSmartSend = useCallback(() => {
    if (voice.isRecording || voice.isProcessing) {
      void voice.submitVoice();
    } else {
      void handleSubmit();
    }
  }, [voice, handleSubmit]);

  const handleToggleCallMode = useCallback(
    () => !voiceUnconfigured && setTTSAutoplay(!ttsAutoplay),
    [voiceUnconfigured, setTTSAutoplay, ttsAutoplay],
  );

  const handleStartRecording = useCallback(
    () => !voiceUnconfigured && void voice.startRecording(),
    [voiceUnconfigured, voice],
  );

  // UI state
  const showMicButton =
    !voice.isRecording && !voice.isProcessing && !showStopButton;
  const showTextarea =
    !voice.isRecording && !voice.isProcessing && !guestNeedsAccount;

  // An incognito chat exists only after a first message from this browser.
  const guestHasSent =
    currentRootFolderId === DefaultFolderId.INCOGNITO &&
    activeThreadId !== null &&
    activeThreadId !== NEW_MESSAGE_ID;
  const showGuestTerms =
    user.isPublic && !outOfCredits && !guestHasSent && attachments.length === 0;

  return (
    <Form
      onSubmit={handleSubmit}
      className={cn(
        "@container",
        "p-2 @sm:p-3 backdrop-blur",
        "border rounded-t-2xl shadow-[0_-4px_24px_-12px_rgb(0_0_0/0.12)]",
        ttsAutoplay
          ? "bg-success/10 border-success/30"
          : "bg-card/95 border-border",
        className,
      )}
    >
      {/* Call mode indicator */}
      <CallModeIndicator show={ttsAutoplay} locale={locale} />

      {firstSendRefusal?.draftKey === draftKey && (
        <InferenceAccessCard
          locale={locale}
          refusal={firstSendRefusal.refusal}
        />
      )}

      {/* Next free tier (sign up, newsletter, plan): own progress or busy hour */}
      {!creditRefusal && !sendingPaused && !outOfCredits && (
        <FreeTierPrompt
          locale={locale}
          user={user}
          logger={logger}
          className="mb-2 @sm:mb-3"
        />
      )}

      {/* Send refused for lack of credits (402): the way forward, not an error */}
      {!retiredModel &&
        (creditRefusal ||
          (outOfCredits &&
            !creditCardInChat &&
            dismissedWalletNotice !== walletNoticeKey)) && (
          <OutOfCreditsCard
            locale={locale}
            isGuest={user.isPublic}
            reason={
              typeof creditRefusal === "string" ? creditRefusal : undefined
            }
            variant="composer"
            allowance={creditRefusal ? pausedAllowance : undefined}
            balance={messageOps.creditsTotal}
            currentModelId={selectedModel ?? undefined}
            lighterModel={attachments.length > 0 ? null : undefined}
            onPickModel={(model): void => {
              void updateSettings({
                activeFavoriteId: null,
                selectedModel: model,
              });
            }}
            onDismiss={(): void => {
              if (outOfCredits) {
                setDismissedWalletNotice(walletNoticeKey);
              }
              setHeldMessage(null);
              if (refusedAllowance) {
                setClosedPause(refusedAllowance);
              } else {
                setCreditRefusal(false);
              }
            }}
            autoSend={{
              chosen: heldMessage === messageToHold,
              onChange: (chosen): void =>
                setHeldMessage(chosen ? messageToHold : null),
            }}
            onRetry={
              !outOfCredits && input.trim()
                ? (): void => {
                    void handleSubmit();
                  }
                : undefined
            }
            className="mb-2 @sm:mb-3"
          />
        )}

      {guestNeedsAccount && (
        <SignInToPostCard locale={locale} className="mb-2 @sm:mb-3" />
      )}

      {retiredModel && (
        <ModelRetirementNotice
          modelId={retiredModel}
          ended={ended}
          onSelect={(id): void => {
            void updateSettings({ activeFavoriteId: null, selectedModel: id });
          }}
        />
      )}

      {/* One-time 18+ consent for uncensored models (selection or held send) */}
      <UncensoredConsentGate
        modelId={selectedModel}
        locale={locale}
        onResend={(): void => {
          void handleSubmit();
        }}
        onPickAnother={(): void => {
          useModelSelectorState.getState().setModelSelectorOpen(true);
        }}
      />

      {/* Recording modal */}
      <RecordingInputArea
        isRecording={voice.isRecording}
        isPaused={voice.isPaused}
        isProcessing={voice.isProcessing}
        analyser={voice.analyser}
        hasExistingInput={voice.hasExistingInput}
        existingInputText={input}
        error={voice.error}
        creditRecovery={voice.creditRecovery}
        creditAllowance={voice.creditAllowance}
        hasSavedAudio={voice.hasSavedAudio}
        onCancel={voice.cancelRecording}
        onTogglePause={voice.togglePause}
        onTranscribeToInput={voice.transcribeToInput}
        onSendVoice={handleSendVoice}
        onRetry={() => void voice.retryTranscription()}
        onDownloadAudio={voice.downloadSavedAudio}
        locale={locale}
      />

      {showTextarea && audio.choice && (
        <AudioAttachmentChoices
          files={attachments}
          choice={audio.choice}
          locale={locale}
          disabled={isInputDisabled}
          onRemove={handleRemoveFile}
        />
      )}

      {/* Input area */}
      {showTextarea && (
        <Div
          className="relative mb-2 @sm:mb-3"
          data-tour={TOUR_DATA_ATTRS.CHAT_INPUT}
        >
          <Textarea
            ref={inputRef}
            name="prompt"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            onPaste={(e) => {
              // Handle image paste from clipboard
              const items = e.clipboardData?.items;
              if (!items) {
                return;
              }

              for (const item of items) {
                if (item.type.startsWith("image/")) {
                  e.preventDefault();
                  const file = item.getAsFile();
                  if (file) {
                    setAttachments((prev) => [...prev, file]);
                    logger.debug("Image pasted from clipboard", {
                      filename: file.name,
                      type: file.type,
                      size: file.size,
                    });
                  }
                  break;
                }
              }
            }}
            disabled={!canPost}
            placeholder=""
            className="px-0 text-base pl-3"
            variant="ghost"
            rows={2}
            maxLength={inputMaxLength}
            title={canPost ? undefined : noPermissionReason}
          />

          {/* Hint overlay */}
          {!input && canPost && (
            <Div className="absolute inset-0 pl-3 pr-3 pointer-events-none flex flex-col justify-between pb-1">
              <Div className="text-base text-muted-foreground pt-2 @sm:text-sm">
                {isImageModel
                  ? t("input.imagePlaceholder")
                  : isAudioModel
                    ? t("input.audioPlaceholder")
                    : t("input.placeholder")}
              </Div>
              {!isGenerativeModel && (
                <Div className="hidden @md:flex items-center gap-2 text-[11px] text-muted-foreground/80">
                  <Span>
                    <Kbd className="px-1 py-px rounded text-[10px] font-medium font-sans">
                      {t("input.keyboardShortcuts.enter")}
                    </Kbd>{" "}
                    {t("input.keyboardShortcuts.toSend")}
                  </Span>
                  <Span className="opacity-40">{"/"}</Span>
                  <Span>
                    <Kbd className="px-1 py-px rounded text-[10px] font-medium font-sans">
                      {t("input.keyboardShortcuts.shiftEnter")}
                    </Kbd>{" "}
                    {t("input.keyboardShortcuts.forNewLine")}
                  </Span>
                  <Span
                    className={cn(
                      "opacity-40",
                      showGuestTerms && "hidden @2xl:inline",
                    )}
                  >
                    {"/"}
                  </Span>
                  <Span
                    className={cn(showGuestTerms && "hidden @2xl:inline")}
                  >
                    <Kbd className="px-1 py-px rounded text-[10px] font-medium font-sans">
                      {t("input.keyboardShortcuts.ctrlV")}
                    </Kbd>{" "}
                    {t("input.keyboardShortcuts.orPasteFiles")}
                  </Span>
                  {showGuestTerms && (
                    <>
                      <Span className="opacity-40">{"/"}</Span>
                      <GuestTermsNotice locale={locale} />
                    </>
                  )}
                </Div>
              )}
              {showGuestTerms && (
                <Div
                  className={cn("flex", !isGenerativeModel && "@md:hidden")}
                >
                  <GuestTermsNotice locale={locale} />
                </Div>
              )}
            </Div>
          )}

          {/* No permission message */}
          {!canPost &&
            !rootPermissionsPending &&
            !subFolderPermissionsPending && (
              <Div className="absolute pl-3 top-2 left-0 pointer-events-none text-sm text-destructive">
                {noPermissionReason || t("input.noPermission")}
              </Div>
            )}

          {/* Balance failed to load: say so and offer a retry - never "0" */}
          {canPost && messageOps.creditsLoadFailed && (
            <Div className="absolute right-2 top-1.5 z-10 flex items-center gap-2 rounded-md border border-destructive/30 bg-background/95 px-2 py-0.5 text-xs">
              <Span className="text-destructive">
                {t("input.creditsLoadFailed.title")}
              </Span>
              <Button
                type="button"
                variant="link"
                size="unset"
                className="h-auto p-0 text-xs"
                onClick={messageOps.retryCredits}
              >
                {t("input.creditsLoadFailed.retry")}
              </Button>
            </Div>
          )}
        </Div>
      )}

      {/* Generation settings row - only for models that accept size/quality params */}
      {hasImageOutputSettings && (
        <Div className="flex items-center gap-2 mb-2 flex-wrap">
          <Select value={imageSize} onValueChange={setImageSize}>
            <SelectTrigger className="h-7 text-xs w-auto min-w-[9rem]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ImageSize.SQUARE_1024}>
                {t("imageGen.sizeSquare")}
              </SelectItem>
              <SelectItem value={ImageSize.LANDSCAPE_1792}>
                {t("imageGen.sizeLandscape")}
              </SelectItem>
              <SelectItem value={ImageSize.PORTRAIT_1792}>
                {t("imageGen.sizePortrait")}
              </SelectItem>
            </SelectContent>
          </Select>
          <Select value={imageQuality} onValueChange={setImageQuality}>
            <SelectTrigger className="h-7 text-xs w-auto min-w-[7rem]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ImageQuality.STANDARD}>
                {t("imageGen.qualityStandard")}
              </SelectItem>
              <SelectItem value={ImageQuality.HD}>
                {t("imageGen.qualityHD")}
              </SelectItem>
            </SelectContent>
          </Select>
        </Div>
      )}
      {isAudioModel && (
        <Div className="flex items-center gap-2 mb-2">
          <Select value={musicDuration} onValueChange={setMusicDuration}>
            <SelectTrigger className="h-7 text-xs w-auto min-w-[7rem]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={MusicDuration.SHORT}>
                {t("audioGen.durationShort")}
              </SelectItem>
              <SelectItem value={MusicDuration.MEDIUM}>
                {t("audioGen.durationMedium")}
              </SelectItem>
              <SelectItem value={MusicDuration.LONG}>
                {t("audioGen.durationLong")}
              </SelectItem>
            </SelectContent>
          </Select>
        </Div>
      )}

      {/* Background tasks banner */}
      {backgroundTasks.length > 0 && (
        <Div className="flex flex-col gap-1 mb-2">
          {backgroundTasks.map(
            (task: {
              id: string;
              displayName: string;
              toolCallId: string | null;
            }) => (
              <Div
                key={task.id}
                className="flex items-center justify-between gap-2 px-2 py-1 rounded text-xs bg-violet-500/10 text-violet-600 dark:text-violet-400"
              >
                <Div className="flex items-center gap-1.5 min-w-0">
                  <Loader2 className="h-3 w-3 animate-spin shrink-0" />
                  <Span className="truncate">{task.displayName}</Span>
                </Div>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="h-5 w-5 p-0 shrink-0 text-violet-600 dark:text-violet-400 hover:text-destructive"
                  title={t("input.stopTask", { name: task.displayName })}
                  onClick={() => handleCancelBackgroundTask(task.id)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </Div>
            ),
          )}
        </Div>
      )}

      {showTextarea && attachmentRefusal?.draftKey === draftKey && (
        <P
          role="alert"
          accessibilityRole="alert"
          className="mb-2 px-3 text-xs text-destructive"
        >
          {getChatAttachmentRefusalMessage(attachmentRefusal.refusal, locale)}
        </P>
      )}

      {showTextarea && mediaMessage && (
        <Div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-border bg-muted/40 px-3 py-2">
          <P
            role={canSendDraft ? undefined : "alert"}
            accessibilityRole={canSendDraft ? undefined : "alert"}
            className="min-w-0 flex-1 basis-56 text-xs"
          >
            {mediaMessage}
          </P>
          {mediaModel ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={(): void => {
                void updateSettings({
                  activeFavoriteId: null,
                  selectedModel: mediaModel.id,
                });
              }}
            >
              {t("mediaCompatibility.switchModel", { model: mediaModel.name })}
            </Button>
          ) : needsImageOutput ? (
            <Link
              href={`/${locale}/media-studio/image`}
              className="text-sm font-medium underline"
            >
              {t("mediaCompatibility.openImageGenerator")}
            </Link>
          ) : null}
        </Div>
      )}

      {/* Controls */}
      {/* Controls - narrow: selector gets its own row so you always see who you're talking to */}
      <Div className="flex flex-row flex-wrap items-center gap-x-1 gap-y-1.5 @lg:flex-nowrap @lg:gap-1.5">
        <Div className="flex min-w-0 basis-full @lg:basis-auto @lg:max-w-[45%]">
          <Selector
            skillId={selectedSkill}
            modelId={selectedModel}
            locale={locale}
            buttonClassName="h-9 min-h-9"
            initialSkillData={initialSkillData}
          />
        </Div>
        {/* Left: Tools + Cortex + File Upload */}
        <Div className="flex flex-row items-center gap-0.5 @sm:gap-1 flex-1 min-w-0">
          <ToolsButton disabled={!modelSupportsTools} locale={locale} />

          <CortexButton
            disabled={isInputDisabled}
            locale={locale}
            folderId={currentRootFolderId}
          />

          {showFileUpload && (
            <FileUploadButton
              disabled={!canPost}
              locale={locale}
              attachments={attachments}
              onFilesSelected={setAttachments}
              onRemoveFile={handleRemoveFile}
              shouldPreviewSelection={(files): boolean =>
                !checkMedia("", files).needsAttachmentSupport
              }
              accept={acceptParts}
            />
          )}
        </Div>

        {/* Right: Call Mode + Mic + Send/Stop */}
        <Div className="flex flex-row items-center gap-0.5 shrink-0">
          {/* Call mode toggle - hidden for image/audio models */}
          {!isGenerativeModel && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    size="icon"
                    variant={
                      ttsAutoplay && !voiceUnconfigured ? "default" : "ghost"
                    }
                    onClick={handleToggleCallMode}
                    disabled={sendingPaused}
                    className={cn(
                      "h-8 w-8 @sm:h-9 @sm:w-9",
                      !voiceUnconfigured &&
                        ttsAutoplay &&
                        "bg-success hover:bg-success/90",
                      voiceUnconfigured && "opacity-50 cursor-not-allowed",
                    )}
                    aria-label={t("voiceMode.callMode")}
                    data-tour={TOUR_DATA_ATTRS.CALL_MODE_BUTTON}
                  >
                    <Phone className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent
                  className={voiceUnconfigured ? "max-w-xs text-xs" : undefined}
                >
                  {voiceUnconfigured ? (
                    <>
                      <P className="font-semibold mb-1">
                        {t("voiceMode.unconfiguredTitle")}
                      </P>
                      <P>{t("voiceMode.unconfiguredDescription")}</P>
                      <P className="mt-1 font-mono text-[10px] opacity-80">
                        EDEN_AI_API_KEY
                      </P>
                    </>
                  ) : ttsAutoplay ? (
                    t("voiceMode.callModeDescription")
                  ) : (
                    t("voiceMode.callMode")
                  )}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}

          {/* Mic button */}
          {showMicButton && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    disabled={!canPost || voiceUnconfigured || sendingPaused}
                    onClick={handleStartRecording}
                    className={cn(
                      "h-8 w-8 @sm:h-9 @sm:w-9",
                      voiceUnconfigured && "opacity-50 cursor-not-allowed",
                    )}
                    aria-label={t("voiceMode.tapToRecord")}
                    data-tour={TOUR_DATA_ATTRS.SPEECH_INPUT}
                  >
                    <Mic className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent
                  className={voiceUnconfigured ? "max-w-xs text-xs" : undefined}
                >
                  {voiceUnconfigured ? (
                    <>
                      <P className="font-semibold mb-1">
                        {t("voiceMode.unconfiguredTitle")}
                      </P>
                      <P>{t("voiceMode.unconfiguredDescription")}</P>
                      <P className="mt-1 font-mono text-[10px] opacity-80">
                        EDEN_AI_API_KEY
                      </P>
                    </>
                  ) : (
                    t("voiceMode.tapToRecord")
                  )}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}

          {/* Browser refused autoplay of the spoken answer: tap to start it */}
          <TapToPlayButton label={t("voiceMode.tapToPlay")} logger={logger} />

          {/* Stop button (visible when streaming) */}
          {showStopButton && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    size="icon"
                    variant={isAborting ? "outline" : "destructive"}
                    onClick={isAborting ? undefined : stopGeneration}
                    disabled={isAborting}
                    className="h-8 w-8 @sm:h-9 @sm:w-9"
                    aria-label={
                      isAborting
                        ? t("actions.cancellingGeneration")
                        : t("actions.stopGeneration")
                    }
                  >
                    {isAborting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Square className="h-3.5 w-3.5 fill-current" />
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {isAborting
                    ? t("actions.cancellingGeneration")
                    : t("actions.stopGeneration")}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}

          {/* Send button (always visible when input has content) */}
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  size="icon"
                  variant="default"
                  disabled={
                    !canPost ||
                    retiredModel !== null ||
                    // With the notice closed, a tap on Send explains it again.
                    (sendingPaused && creditRefusal) ||
                    ((!input.trim() || !canSendDraft) &&
                      !voice.isRecording &&
                      !voice.isProcessing)
                  }
                  onClick={handleSmartSend}
                  className="h-8 w-8 @sm:h-9 @sm:w-9"
                  aria-label={t("actions.sendMessage")}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>{t("actions.sendMessage")}</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </Div>
      </Div>
    </Form>
  );
}
