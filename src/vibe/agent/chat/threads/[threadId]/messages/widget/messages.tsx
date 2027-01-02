"use client";

import { buildMessagePath } from "next-vibe/agent/chat/threads/[threadId]/messages/thread-builder";
import { platform } from "next-vibe/core/env-client";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { success } from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { Platform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import type { DivRefObject } from "next-vibe/ui/components/div";
import { Div } from "next-vibe/ui/components/div";
import { ErrorBoundary } from "next-vibe/ui/components/error-boundary";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import {
  MarkdownFileLinkProvider,
  ServerRenderBudget,
} from "next-vibe/ui/components/markdown";
import { Span } from "next-vibe/ui/components/span";
import { getElementById, querySelector } from "next-vibe/ui/lib/dom";
import { getCurrentUrl, silentReplaceState } from "next-vibe/ui/lib/location";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  useWidgetEndpointMutations,
  useWidgetForm,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetResponse,
  useWidgetSelector,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { executeQuery } from "next-vibe/unified-ui/hooks/query-executor";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import type { JSX } from "react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  chatModelDefinitions,
  isRetiredChatModel,
} from "../../../../../ai-stream/models";
import { useChatInputStore } from "../../../../../ai-stream/stream/hooks/input-store";
import {
  isUnconfirmed,
  useAIStreamStore,
} from "../../../../../ai-stream/stream/hooks/store";
import { useAIStream } from "../../../../../ai-stream/stream/hooks/use-ai-stream";
import { scopedTranslation as aiStreamTranslation } from "../../../../../ai-stream/stream/i18n";
import { useProviderAvailability } from "../../../../../availability/env-availability-store";
import type { TtsModelId } from "../../../../../media/text-to-speech/models";
import characterDefinitions from "../../../../../skills/[id]/definition";
import {
  ModelSelectionType,
  SkillOwnershipType,
} from "../../../../../skills/enum";
import type { FavoriteConfig } from "../../../../../skills/favorites/db";
import { ChatFavoritesRepositoryClient } from "../../../../../skills/favorites/repository-client";
import type { ChatMessage } from "../../../../db";
import {
  ChatMessageRole,
  NEW_MESSAGE_ID,
  ThreadStreamingState,
  ViewMode,
} from "../../../../enum";
import {
  useChatBootContext,
  useReadsByShareLink,
} from "../../../../hooks/context";
import {
  type ChatNavigationState,
  useChatNavigationStore,
  useChatNavigationStoreApi,
} from "../../../../hooks/use-chat-navigation-store";
import { useChatSettings } from "../../../../settings/hooks";
import { ChatSettingsRepositoryClient } from "../../../../settings/repository-client";
import messagesDefinition from "../definition";
import { patchMessage, upsertMessage } from "../hooks/update-messages";
import { useAwaitAnswer } from "../hooks/use-await-answer";
import { useBranchManagement } from "../hooks/use-branch-management";
import { useCollapseState } from "../hooks/use-collapse-state";
import { useIncognitoReplayRecovery } from "../hooks/use-incognito-replay-recovery";
import { useMessageEditorStore } from "../hooks/use-message-editor-store";
import { useMessageOperations } from "../hooks/use-operations";
import { useStartRetry } from "../hooks/use-start-retry";
import { scopedTranslation } from "../i18n";
import pathDefinitions from "../path/definition";
import { AnswerProgress } from "./answer-progress";
import { ChatLogo } from "./chat-logo";
import {
  DetailsDisplayContext,
  useChatFiles,
  withDetailsDisplay,
} from "./details-display";
import { ErrorRetryContext } from "./error-retry-context";
import { FlatMessageView } from "./flat-view/view";
import {
  isGoneThreadResponse,
  leaveGoneThread,
  shouldLeaveThread,
} from "./gone-thread";
import { useInputHeight } from "./input-height";
import { DOM_IDS, LAYOUT } from "./layout";
import { LinearMessageView } from "./linear-view/view";
import { DebugLinearMessageView } from "./linear-view/view-debug";
import { LoadingIndicator } from "./loading-indicator";
import { normalizeMessage } from "./normalize-message";
import { SharePicture } from "./share-picture/action";
import { findOpenApprovalId, getStreamProgressTarget } from "./stream-progress";
import { buildThreadSegments } from "./threaded-view/thread-tree";
import { ThreadedSegment } from "./threaded-view/view";
import { prepareTools } from "./tool-definitions";
import type { ConfirmationSender } from "./use-tool-confirmations";
interface ChatMessagesProps {
  /** Whether to show the branding logo (sticky inside scroll container) */
  showBranding: boolean;
}

/** This close to the end, in pixels, the reader counts as standing at it. */
const BOTTOM_THRESHOLD = 80;

export function ChatMessages({ showBranding }: ChatMessagesProps): JSX.Element {
  const inputHeight = useInputHeight();
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const locale = useWidgetLocale();
  const currentUserId = user?.id;
  const { t: ts } = scopedTranslation.scopedT(locale);

  // Boot context for stable server-origin values
  const {
    initialThreadId: bootInitialThreadId,
    initialSettingsData,
    initialSkillData,
  } = useChatBootContext();

  // Navigation state from Zustand store
  const navigationStore = useChatNavigationStoreApi();
  const activeThreadId = useChatNavigationStore((s) => s.activeThreadId);
  const currentRootFolderId = useChatNavigationStore(
    (s) => s.currentRootFolderId,
  );
  const currentSubFolderId = useChatNavigationStore(
    (s) => s.currentSubFolderId,
  );
  useIncognitoReplayRecovery(
    currentRootFolderId === DefaultFolderId.INCOGNITO &&
      activeThreadId !== NEW_MESSAGE_ID
      ? activeThreadId
      : null,
    user?.isPublic ? user.leadId : user?.id,
    logger,
    locale,
  );

  // Read messages from widget context - data flows from EndpointsPage which owns the
  // useEndpoint instance with initialData. No separate useEndpoint needed here.
  const endpointMutations = useWidgetEndpointMutations();
  const isLoading = endpointMutations?.read?.isLoading ?? false;

  // An incognito chat is read in this browser: a failure is about its storage.
  const listResponse = useWidgetResponse();
  const storedChatFailure =
    currentRootFolderId === DefaultFolderId.INCOGNITO &&
    listResponse?.success === false
      ? listResponse.message
      : null;

  const messagesData = useWidgetSelector<typeof messagesDefinition.GET>()(
    (d) => d,
  );

  useAwaitAnswer(
    activeThreadId === NEW_MESSAGE_ID ? null : activeThreadId,
    currentRootFolderId,
    user?.isPublic ? user.leadId : user?.id,
    messagesData?.streamingState,
    logger,
  );

  const activeThreadMessages: ChatMessage[] = useMemo(() => {
    if (!activeThreadId || activeThreadId === NEW_MESSAGE_ID) {
      return [];
    }
    return (messagesData?.messages ?? []).map(normalizeMessage);
  }, [messagesData, activeThreadId]);
  const displayedMessages = useRef(activeThreadMessages);
  useLayoutEffect(() => {
    displayedMessages.current = activeThreadMessages;
  }, [activeThreadMessages]);

  // Settings - pass SSR initialData so no client fetch on hydration
  const availability = useProviderAvailability();
  const { settings } = useChatSettings(user, logger, initialSettingsData);
  const defaults = ChatSettingsRepositoryClient.getDefaults(user, availability);
  const effectiveSettings = settings ?? defaults;
  const viewMode = effectiveSettings.viewMode;
  const { selectedSkill } = effectiveSettings;
  const selectedModel = effectiveSettings.selectedModel ?? null;

  // Pre-seed character React Query cache from SSR data so useSkill() callers
  // (grouped-assistant-message, threaded-view, flat-message) find it cached on mount.
  // Only seed once (ref guard) to avoid overwriting user-triggered updates.
  const characterSeedDoneRef = useRef(false);
  useEffect(() => {
    if (
      !characterSeedDoneRef.current &&
      initialSkillData &&
      // Built-in skills resolve from the code; their boot data has no prompt
      initialSkillData.skillOwnership !== SkillOwnershipType.SYSTEM &&
      initialSettingsData?.selectedSkill
    ) {
      characterSeedDoneRef.current = true;
      apiClient.updateEndpointData(
        characterDefinitions.GET,
        logger,
        (old) => old ?? success(initialSkillData),
        { urlPathParams: { id: initialSettingsData.selectedSkill } },
      );
    }
  }, [initialSkillData, initialSettingsData, logger]);

  // AI Stream
  const aiStream = useAIStream();

  // Input store
  const setInput = useChatInputStore((s) => s.setInput);
  const chatInput = useChatInputStore((s) => s.input);
  const chatInputRef = useChatInputStore((s) => s.inputRef);

  // leafMessageId - read from nav store (single source of truth, syncs URL)
  // Written by setLeafMessageId which updates both the form field and the nav store.
  const navLeafMessageId = useChatNavigationStore((s) => s.leafMessageId);
  const navSetLeafMessageId = useChatNavigationStore((s) => s.setLeafMessageId);
  const messagesForm = useWidgetForm();
  const leafMessageId = navLeafMessageId;
  const setLeafMessageId = useCallback<ChatNavigationState["setLeafMessageId"]>(
    (id, scroll) => {
      messagesForm?.setValue("leafMessageId", id ?? null);
      navSetLeafMessageId(id, scroll);
    },
    [messagesForm, navSetLeafMessageId],
  );

  // Build FavoriteConfig for public users from localStorage
  const activeFavoriteId = effectiveSettings.activeFavoriteId;
  const [loadedFavoriteConfig, setLoadedFavoriteConfig] =
    useState<FavoriteConfig | null>(null);
  // Only public users with an active favorite use the locally stored config
  const favoriteConfig =
    user.isPublic && activeFavoriteId ? loadedFavoriteConfig : null;
  useEffect(() => {
    if (!user.isPublic || !activeFavoriteId) {
      return;
    }
    void ChatFavoritesRepositoryClient.loadLocalFavorite(
      activeFavoriteId,
      logger,
    ).then((stored) =>
      setLoadedFavoriteConfig(
        stored
          ? ChatFavoritesRepositoryClient.buildLocalFavoriteConfig(stored)
          : null,
      ),
    );
  }, [user.isPublic, activeFavoriteId, logger]);

  // Resolve voiceId from favoriteConfig for TTS playback
  const resolvedVoiceId = useMemo((): TtsModelId | undefined => {
    const sel = favoriteConfig?.voiceModelSelection;
    if (sel?.selectionType === ModelSelectionType.MANUAL && sel.manualModelId) {
      return sel.manualModelId;
    }
    return undefined;
  }, [favoriteConfig?.voiceModelSelection]);

  // Message operations
  const messageOps = useMessageOperations({
    startStream: aiStream.startStream,
    cancelStream: aiStream.cancelStream,
    activeThreadId,
    currentRootFolderId,
    currentSubFolderId,
    leafMessageId,
    settings: {
      selectedModel,
      selectedSkill,
      ttsAutoplay: effectiveSettings.ttsAutoplay,
    },
    favoriteConfig,
  });

  const {
    retryMessage,
    branchMessage,
    answerAsAI,
    sendMessage,
    deleteMessage,
    voteMessage: voteOnMessage,
  } = messageOps;

  const voteMessage = useCallback(
    async (messageId: string, vote: 1 | -1 | 0): Promise<void> => {
      const message = displayedMessages.current.find(
        (row) => row.id === messageId,
      );
      if (message) {
        await voteOnMessage(message, vote);
      }
    },
    [voteOnMessage],
  );

  /** Error bubble "Continue": a short user message under the error row picks
   *  up a reply that broke off (what users typed by hand before). */
  const continueAfterError = useCallback(
    async (
      errorMessageId: string,
      endedAfterTools?: boolean,
    ): Promise<void> => {
      // After completed tools the plain "Continue" made models re-run the
      // whole turn (T-216): tell them the results are saved.
      await sendMessage({
        content: scopedTranslation
          .scopedT(locale)
          .t(
            endedAfterTools
              ? "errorActions.continueAfterToolsPrompt"
              : "errorActions.continuePrompt",
          ),
        parentId: errorMessageId,
        attachments: [],
      });
    },
    [sendMessage, locale],
  );
  const onlyReads = useReadsByShareLink(activeThreadId);
  const errorActions = useMemo(
    () => ({
      retryMessage: onlyReads ? null : retryMessage,
      continueAfterError: onlyReads ? null : continueAfterError,
      threadMessages: activeThreadMessages,
    }),
    [onlyReads, retryMessage, continueAfterError, activeThreadMessages],
  );

  /** Cancel a queued message: delete it and restore its content to the input field */
  const cancelQueuedMessage = useCallback(
    (messageId: string, content: string) => {
      void deleteMessage(messageId);
      setInput(content);
    },
    [deleteMessage, setInput],
  );

  // Loading states for branch/history operations
  const [isLoadingBranch, setIsLoadingBranch] = useState(false);
  const [olderHistoryThread, setOlderHistoryThread] = useState<string | null>(
    null,
  );
  const [newerHistoryThread, setNewerHistoryThread] = useState<string | null>(
    null,
  );
  const isLoadingOlderHistory =
    olderHistoryThread !== null && olderHistoryThread === activeThreadId;
  const isLoadingNewerHistory =
    newerHistoryThread !== null && newerHistoryThread === activeThreadId;

  const messagesContainerRef = useRef<DivRefObject>(null);
  /** The view follows the end of the chat. */
  const stickyBottomRef = useRef(true);
  /** A public chat opened at its first message and nobody has scrolled it yet. */
  const restsAtStartRef = useRef(false);
  /** How far above the end the reader stood before the newest change, in pixels. */
  const distanceFromEndRef = useRef(0);
  /** Where the reader is while an older page is on its way into the list. */
  const readingPlaceRef = useRef<{
    /** The first row of the list once the older page is in it. */
    firstMessageId: string;
    distanceFromEnd: number;
  } | null>(null);

  // Abort controllers for in-flight requests (independent lifecycle per thread)
  const olderHistoryAbortRef = useRef<AbortController | null>(null);
  const newerHistoryAbortRef = useRef<AbortController | null>(null);
  const branchLoadAbortRef = useRef<AbortController | null>(null);

  // Keep a ref to current leafMessageId for async callbacks
  const leafMessageIdRef = useRef<string | null>(leafMessageId);
  useLayoutEffect(() => {
    leafMessageIdRef.current = leafMessageId;
  });

  /**
   * Branch chunk load - fires when activeThreadId changes.
   * Boot thread: skipped - messages are pre-seeded via initialData on EndpointsPage.
   * Navigated threads: fetch via pathDefinitions.GET, upsert into messages cache.
   */
  useEffect(() => {
    if (
      !activeThreadId ||
      activeThreadId === NEW_MESSAGE_ID ||
      activeThreadId === bootInitialThreadId ||
      messagesData !== undefined
    ) {
      return undefined;
    }

    // Also skip if path cache is already pre-seeded (new thread just created client-side).
    const cachedPath = apiClient.getEndpointData(pathDefinitions.GET, logger, {
      urlPathParams: { threadId: activeThreadId },
    });
    if (cachedPath !== undefined) {
      return undefined;
    }

    branchLoadAbortRef.current?.abort();
    const controller = new AbortController();
    branchLoadAbortRef.current = controller;

    const load = async (): Promise<void> => {
      setIsLoadingBranch(true);
      try {
        // Pass the current leafMessageId so the server resolves the correct branch.
        // Without this, navigating away and back after a branch causes the server
        // to resolve to the newest-child chain (possibly the old branch).
        const currentLeafForLoad = leafMessageIdRef.current;
        const response = await executeQuery({
          endpoint: pathDefinitions.GET,
          logger,
          requestData: {
            rootFolderId: currentRootFolderId,
            ...(currentLeafForLoad
              ? { leafMessageId: currentLeafForLoad }
              : {}),
          },
          pathParams: { threadId: activeThreadId },
          locale,
          user,
        });

        if (controller.signal.aborted) {
          return;
        }

        if (response.success) {
          const data = response.data;
          for (const message of data.messages ?? []) {
            upsertMessage(activeThreadId, currentRootFolderId, logger, {
              ...message,
              createdAt: new Date(message.createdAt),
              updatedAt: new Date(message.updatedAt),
            });
          }
          const resolvedLeaf = data.resolvedLeafMessageId;
          const currentLeaf = leafMessageIdRef.current;
          if (
            resolvedLeaf &&
            currentLeaf === currentLeafForLoad &&
            resolvedLeaf !== currentLeaf
          ) {
            const currentHref = getCurrentUrl();
            if (currentHref) {
              const url = new URL(currentHref);
              url.searchParams.set("message", resolvedLeaf);
              silentReplaceState(url.toString());
            }
            setLeafMessageId(resolvedLeaf);
          }
        } else if (shouldLeaveThread(response, !user.isPublic)) {
          // Deleted (tombstoned) on the server, e.g. from another device
          // while this tab slept, or another account's thread: leave it
          // instead of waiting for messages.
          const navigation = navigationStore.getState();
          void leaveGoneThread({
            threadId: activeThreadId,
            rootFolderId: currentRootFolderId,
            subFolderId: navigation.currentSubFolderId,
            locale,
            logger,
            navigation,
            deleted: isGoneThreadResponse(response),
          });
        } else if (!response.success && response.errorType?.errorCode === 404) {
          // Thread not yet persisted (new thread just created) - skip silently.
          // Messages will arrive via WS events as they are created.
          logger.debug("Chat: Branch load skipped - thread not found yet", {
            threadId: activeThreadId,
          });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          logger.error("Chat: Error loading branch chunk", {
            threadId: activeThreadId,
            error: parseError(error).message,
          });
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingBranch(false);
        }
      }
    };

    void load();

    return (): void => {
      controller.abort();
    };
  }, [
    activeThreadId,
    bootInitialThreadId,
    currentRootFolderId,
    locale,
    logger,
    user,
    setLeafMessageId,
    messagesData,
    navigationStore,
  ]);

  // Abort in-flight history requests when thread changes
  useEffect(() => {
    readingPlaceRef.current = null;
    const threadId = activeThreadId;
    return (): void => {
      if (olderHistoryAbortRef.current || newerHistoryAbortRef.current) {
        logger.debug("Chat: Aborting history loads on thread change", {
          threadId,
        });
      }
      olderHistoryAbortRef.current?.abort();
      newerHistoryAbortRef.current?.abort();
    };
  }, [activeThreadId, logger]);

  /**
   * Load older history (triggered by "Show older messages" button).
   */
  const loadOlderHistory = useCallback(
    (oldestMessageId: string): void => {
      if (!activeThreadId || isLoadingOlderHistory) {
        return;
      }
      olderHistoryAbortRef.current?.abort();
      const controller = new AbortController();
      olderHistoryAbortRef.current = controller;
      const threadId = activeThreadId;
      setOlderHistoryThread(threadId);

      const load = async (): Promise<void> => {
        try {
          const response = await executeQuery({
            endpoint: messagesDefinition.GET,
            logger,
            requestData: {
              rootFolderId: currentRootFolderId,
              before: oldestMessageId,
            },
            pathParams: { threadId },
            locale,
            user,
          });

          if (controller.signal.aborted || !response.success) {
            return;
          }

          await prepareTools(response.data.messages, {
            locale,
            user,
            logger,
            platform: Platform.NEXT_PAGE,
          });
          if (controller.signal.aborted) {
            return;
          }

          // Merge one chronological page for every view and branch. Keep
          // cached rows when a live event arrived while the request was open.
          apiClient.updateEndpointData(
            messagesDefinition.GET,
            logger,
            (old) => {
              if (!old?.success) {
                return old;
              }
              const ids = new Set(
                old.data.messages.map((message) => message.id),
              );
              const older = response.data.messages.filter(
                (message) => !ids.has(message.id),
              );
              const container = messagesContainerRef.current;
              if (container && older[0]) {
                // A reader above the end does not follow it, even where the
                // loaded part was too short to scroll.
                stickyBottomRef.current = false;
                restsAtStartRef.current = false;
                readingPlaceRef.current = {
                  firstMessageId: older[0].id,
                  distanceFromEnd: container.scrollHeight - container.scrollTop,
                };
              }
              return {
                ...old,
                data: {
                  ...old.data,
                  messages: [...older, ...old.data.messages],
                  nextBefore: response.data.nextBefore ?? null,
                },
              };
            },
            {
              urlPathParams: { threadId },
              requestData: { rootFolderId: currentRootFolderId },
            },
          );
        } catch (error) {
          if (!controller.signal.aborted) {
            logger.error("Chat: Error loading older history", {
              threadId,
              error: parseError(error).message,
            });
          }
        } finally {
          if (olderHistoryAbortRef.current === controller) {
            olderHistoryAbortRef.current = null;
            setOlderHistoryThread(null);
          }
        }
      };

      void load();
    },
    [
      activeThreadId,
      isLoadingOlderHistory,
      currentRootFolderId,
      locale,
      logger,
      user,
    ],
  );

  /**
   * Load newer history (triggered by "Show newer messages" button).
   */
  const loadNewerHistory = useCallback(
    (anchorId: string): void => {
      if (!activeThreadId || isLoadingNewerHistory) {
        return;
      }
      newerHistoryAbortRef.current?.abort();
      const controller = new AbortController();
      newerHistoryAbortRef.current = controller;
      const threadId = activeThreadId;
      setNewerHistoryThread(threadId);

      const load = async (): Promise<void> => {
        try {
          const response = await executeQuery({
            endpoint: pathDefinitions.GET,
            logger,
            requestData: {
              rootFolderId: currentRootFolderId,
              leafMessageId: anchorId,
            },
            pathParams: { threadId },
            locale,
            user,
          });

          if (controller.signal.aborted) {
            return;
          }

          if (response.success) {
            const data = response.data;

            // Clear hasNewerHistory flag on the message that triggered this load
            const cachedData = apiClient.getEndpointData(
              messagesDefinition.GET,
              logger,
              {
                urlPathParams: { threadId: activeThreadId },
                requestData: { rootFolderId: currentRootFolderId },
              },
            );
            const msgs = cachedData?.success ? cachedData.data.messages : [];
            for (const msg of msgs) {
              const meta = msg.metadata;
              if (meta?.newerAnchorId === anchorId) {
                patchMessage(threadId, currentRootFolderId, logger, msg.id, {
                  metadata: {
                    ...meta,
                    hasNewerHistory: false,
                    newerAnchorId: null,
                  },
                });
                break;
              }
            }

            for (const message of data.messages ?? []) {
              upsertMessage(threadId, currentRootFolderId, logger, {
                ...message,
                createdAt: new Date(message.createdAt),
                updatedAt: new Date(message.updatedAt),
              });
            }

            const resolvedLeaf = data.resolvedLeafMessageId;
            if (resolvedLeaf) {
              const url = new URL(getCurrentUrl());
              url.searchParams.set("message", resolvedLeaf);
              silentReplaceState(url.toString());
              setLeafMessageId(resolvedLeaf);
            }
          }
        } catch (error) {
          if (!controller.signal.aborted) {
            logger.error("Chat: Error loading newer history", {
              threadId,
              error: parseError(error).message,
            });
          }
        } finally {
          if (newerHistoryAbortRef.current === controller) {
            newerHistoryAbortRef.current = null;
            setNewerHistoryThread(null);
          }
        }
      };

      void load();
    },
    [
      activeThreadId,
      isLoadingNewerHistory,
      currentRootFolderId,
      locale,
      logger,
      user,
      setLeafMessageId,
    ],
  );

  // Branch management - derives branchIndices from leafMessageId + loaded messages
  const { branchIndices, handleSwitchBranch } = useBranchManagement({
    activeThreadMessages,
    leafMessageId,
    setLeafMessageId,
    threadId: activeThreadId || "",
    logger,
  });

  // Editor state from Zustand store (decoupled from context)
  const editingMessageId = useMessageEditorStore((s) => s.editingMessageId);
  const retryingMessageId = useMessageEditorStore((s) => s.retryingMessageId);
  const answeringMessageId = useMessageEditorStore((s) => s.answeringMessageId);
  const answerContent = useMessageEditorStore((s) => s.answerContent);
  const editorAttachments = useMessageEditorStore((s) => s.editorAttachments);
  const startEdit = useMessageEditorStore((s) => s.startEdit);
  const startAnswer = useMessageEditorStore((s) => s.startAnswer);
  const cancelEditorAction = useMessageEditorStore((s) => s.cancelAction);
  const setAnswerContent = useMessageEditorStore((s) => s.setAnswerContent);

  const startRetry = useStartRetry(logger, locale);
  // Memoized callback: scroll to message when reference is clicked (flat view)
  const handleFlatMessageClick = useCallback((messageId: string): void => {
    const element = querySelector(
      `#${CSS.escape(`${DOM_IDS.MESSAGE_PREFIX}${messageId}`)}`,
    );
    element?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }, []);

  // Memoized callback: insert quote character (flat view)
  const handleInsertQuote = useCallback(() => {
    setInput(`${chatInput}>`);
    chatInputRef.current?.focus();
  }, [setInput, chatInput, chatInputRef]);

  const collapseState = useCollapseState();
  // Linear view only: the "thinking and tool calls" setting replaces the
  // automatic open/fold default (manual toggles still win).
  const detailsDisplay = effectiveSettings.detailsDisplay;
  const linearCollapseState = useMemo(
    () => withDetailsDisplay(collapseState, detailsDisplay),
    [collapseState, detailsDisplay],
  );
  const messagesEndRef = useRef<DivRefObject>(null);
  const initialScrollDoneRef = useRef<Set<string>>(new Set());
  const scrollViewportRef = useRef<{
    threadId: string | null;
    scrollHeight: number;
    clientHeight: number;
    scrollTop: number;
    touchActive: boolean;
    resizeDuringTouch: boolean;
  } | null>(null);
  // Whether to show the scroll-to-bottom button (user has scrolled up)
  const [showScrollButton, setShowScrollButton] = useState(false);
  const scrollButtonShownRef = useRef(false);
  // Runs on every streamed word. Setting the state it already has still makes
  // React schedule another render, which streaming phones never got to
  // (prod React #185, 2026-12-24).
  const updateScrollButton = useCallback((shown: boolean): void => {
    if (scrollButtonShownRef.current !== shown) {
      scrollButtonShownRef.current = shown;
      setShowScrollButton(shown);
    }
  }, []);

  const scrollToBottom = useCallback((): void => {
    const container = messagesContainerRef.current;
    if (container) {
      // The scroll listener resumes following once the smooth scroll arrives.
      stickyBottomRef.current = false;
      container.scrollTo({ top: container.scrollHeight, behavior: "smooth" });
    }
  }, []);

  // All messages from cache are real messages - no merge or sentinel filtering needed.
  const realMessages = activeThreadMessages;
  const { path: realPath, branchInfo } = useMemo(
    () => buildMessagePath(realMessages, branchIndices, leafMessageId),
    [realMessages, branchIndices, leafMessageId],
  );
  // Where a pinned view rests. That is the end of the chat, unless a tool call
  // waits for the user: then the head of its card, which names the tool and
  // holds both buttons, has to stay in view and clear of the bars that float
  // over the messages.
  const waitingMessageId = findOpenApprovalId(realPath);
  const showLinearBranding = showBranding && viewMode === ViewMode.LINEAR;
  const floatingBarsHeight = showLinearBranding ? 128 : 68;
  const restingScrollTop = useCallback(
    (container: DivRefObject): number => {
      const end = container.scrollHeight - container.clientHeight;
      const card = waitingMessageId
        ? getElementById(`${DOM_IDS.APPROVAL_PREFIX}${waitingMessageId}`)
        : null;
      if (!card) {
        return end;
      }
      const cardTop =
        container.scrollTop +
        card.getBoundingClientRect().top -
        container.getBoundingClientRect().top;
      return Math.max(0, Math.min(end, cardTop - floatingBarsHeight));
    },
    [floatingBarsHeight, waitingMessageId],
  );

  const lastReplyModel = realPath.findLast(
    (message) => message.role === ChatMessageRole.ASSISTANT && message.model,
  )?.model;
  const retiredModelNotice =
    lastReplyModel &&
    isRetiredChatModel(lastReplyModel) &&
    (!selectedModel ||
      (currentRootFolderId === DefaultFolderId.SHARED &&
        selectedModel !== lastReplyModel))
      ? aiStreamTranslation.scopedT(locale).t("errors.modelRetired", {
          model: chatModelDefinitions[lastReplyModel].name,
        })
      : null;

  // Code highlighting budget for the whole list (server render + hydration).
  const budgetMessages = useMemo(
    () =>
      realMessages.map((message) => ({
        id: message.id,
        content: message.content,
      })),
    [realMessages],
  );

  // Flat view: sorted messages by timestamp (memoized)
  const flatSortedMessages = useMemo(
    () =>
      realMessages.toSorted(
        (a, b) => a.createdAt.getTime() - b.createdAt.getTime(),
      ),
    [realMessages],
  );
  // Until the server has the message, no AI works on it: say so instead.
  const unconfirmedSend = useAIStreamStore((state) =>
    activeThreadId ? state.unconfirmedSends.get(activeThreadId) : undefined,
  );
  const messageNotArrived =
    unconfirmedSend?.notArrived === true &&
    (unconfirmedSend.messageId === null ||
      isUnconfirmed(unconfirmedSend, realMessages));
  // A page back online reads the thread anew, and the server does not know a
  // message still on its way: it stays in view until it is confirmed.
  useLayoutEffect(() => {
    if (!activeThreadId || !isUnconfirmed(unconfirmedSend, realMessages)) {
      return;
    }
    const shown = new Set(realMessages.map((message) => message.id));
    for (const row of unconfirmedSend?.rows ?? []) {
      if (!shown.has(row.id)) {
        upsertMessage(activeThreadId, currentRootFolderId, logger, row);
      }
    }
  }, [
    activeThreadId,
    currentRootFolderId,
    logger,
    realMessages,
    unconfirmedSend,
  ]);
  const streamProgress =
    !messageNotArrived && activeThreadId && activeThreadId !== NEW_MESSAGE_ID
      ? getStreamProgressTarget(
          viewMode === ViewMode.FLAT || viewMode === ViewMode.THREADED
            ? flatSortedMessages
            : realPath,
          messagesData?.streamingState,
        )
      : null;
  const streamProgressMessageId =
    streamProgress?.location === "message"
      ? streamProgress.messageId
      : undefined;

  // Threaded view: the whole conversation as linear runs with forks at branch points
  const threadedSegments = useMemo(
    () => buildThreadSegments(realMessages),
    [realMessages],
  );

  // Memoized callback: onStartRetry wrapper for linear view (looks up message by ID)
  const handleLinearStartRetry = useCallback(
    (messageId: string): void => {
      const msg = displayedMessages.current.find((m) => m.id === messageId);
      if (msg) {
        void startRetry(msg);
      }
    },
    [startRetry],
  );
  // Same function on every render: a new one would render every message of the
  // thread again for each piece of a streaming answer.
  const answerConfirmation = useCallback<ConfirmationSender>(
    (params) => sendMessage(params),
    [sendMessage],
  );

  // Whether the view follows the end, decided when a chat opens and with every
  // new message. A public chat opens at its first message, so files of its old
  // answers that finish loading below must not pull the reader down. The next
  // message does, unless the reader has scrolled to a place of their own.
  const newestMessageId = activeThreadMessages.at(-1)?.id;
  const answerIsRunning =
    messagesData?.streamingState !== undefined &&
    messagesData.streamingState !== ThreadStreamingState.IDLE;
  const opensAtStart =
    currentRootFolderId === DefaultFolderId.PUBLIC && !answerIsRunning;
  const newestSeenRef = useRef<{
    threadId: string | null;
    messageId: string | undefined;
  } | null>(null);
  useLayoutEffect(() => {
    const threadId = activeThreadId ?? null;
    const seen = newestSeenRef.current;
    if (seen?.threadId === threadId && seen.messageId === newestMessageId) {
      return;
    }
    newestSeenRef.current = { threadId, messageId: newestMessageId };
    if (seen?.threadId !== threadId || seen.messageId === undefined) {
      stickyBottomRef.current = !opensAtStart;
      restsAtStartRef.current = opensAtStart;
    } else if (
      restsAtStartRef.current ||
      distanceFromEndRef.current < BOTTOM_THRESHOLD
    ) {
      stickyBottomRef.current = true;
      restsAtStartRef.current = false;
    }
  }, [activeThreadId, newestMessageId, opensAtStart]);

  const hasAnyMessages = activeThreadMessages.length > 0;
  useLayoutEffect(() => {
    const container = messagesContainerRef.current;
    const content = getElementById(DOM_IDS.MESSAGES_CONTENT);
    const scroller = content?.parentElement;
    if (!container || !content || scroller !== container) {
      return undefined;
    }

    const BUTTON_THRESHOLD = 800;
    const threadId = activeThreadId ?? null;
    const previousViewport = scrollViewportRef.current;
    const changedThread =
      !previousViewport || previousViewport.threadId !== threadId;
    const viewport = changedThread
      ? {
          threadId,
          scrollHeight: container.scrollHeight,
          clientHeight: container.clientHeight,
          scrollTop: container.scrollTop,
          touchActive: false,
          resizeDuringTouch: false,
        }
      : previousViewport;
    scrollViewportRef.current = viewport;

    const updateButton = (): void => {
      const distance =
        container.scrollHeight - container.clientHeight - container.scrollTop;
      distanceFromEndRef.current = distance;
      updateScrollButton(hasAnyMessages && distance > BUTTON_THRESHOLD);
    };

    const reconcileLayout = (retarget = false): void => {
      const { scrollHeight, clientHeight } = container;
      const resized =
        scrollHeight !== viewport.scrollHeight ||
        clientHeight !== viewport.clientHeight;
      viewport.scrollHeight = scrollHeight;
      viewport.clientHeight = clientHeight;
      if ((resized || retarget) && stickyBottomRef.current) {
        if (viewport.touchActive) {
          viewport.resizeDuringTouch = true;
        } else {
          container.scrollTop = restingScrollTop(container);
        }
      }
      if (resized || retarget) {
        viewport.scrollTop = container.scrollTop;
      }
      updateButton();
    };

    const handleScroll = (): void => {
      // A resize can clamp the offset and emit scroll before ResizeObserver runs.
      if (
        container.scrollHeight !== viewport.scrollHeight ||
        container.clientHeight !== viewport.clientHeight
      ) {
        reconcileLayout();
        return;
      }
      const top = container.scrollTop;
      if (top !== viewport.scrollTop) {
        const distance = container.scrollHeight - container.clientHeight - top;
        stickyBottomRef.current = distance < BOTTOM_THRESHOLD;
        restsAtStartRef.current = false;
        viewport.scrollTop = top;
      }
      updateButton();
    };

    const handleTouchStart = (): void => {
      viewport.touchActive = true;
    };
    const handleTouchEnd = (): void => {
      viewport.touchActive = false;
      const resized = viewport.resizeDuringTouch;
      viewport.resizeDuringTouch = false;
      if (resized) {
        reconcileLayout(true);
      }
    };

    const initialScroll =
      threadId !== null &&
      hasAnyMessages &&
      currentRootFolderId !== DefaultFolderId.PUBLIC &&
      !initialScrollDoneRef.current.has(threadId);
    if (initialScroll) {
      initialScrollDoneRef.current.add(threadId);
    }
    // A changed approval card can move the resting position at the same height.
    reconcileLayout(initialScroll || (!changedThread && hasAnyMessages));

    const observer = new ResizeObserver(() => reconcileLayout());
    observer.observe(scroller);
    observer.observe(content);
    container.addEventListener("scroll", handleScroll, { passive: true });
    container.addEventListener("touchstart", handleTouchStart, {
      passive: true,
    });
    container.addEventListener("touchend", handleTouchEnd, { passive: true });
    container.addEventListener("touchcancel", handleTouchEnd, {
      passive: true,
    });

    return (): void => {
      observer.disconnect();
      container.removeEventListener("scroll", handleScroll);
      container.removeEventListener("touchstart", handleTouchStart);
      container.removeEventListener("touchend", handleTouchEnd);
      container.removeEventListener("touchcancel", handleTouchEnd);
    };
  }, [
    activeThreadId,
    currentRootFolderId,
    hasAnyMessages,
    restingScrollTop,
    updateScrollButton,
  ]);

  // Older messages came in above the reader: keep the same distance to the end.
  // The cache tells the list a tick later, so other renders come first. They
  // may change the height too, and only the one with the older rows is it.
  useLayoutEffect(() => {
    const place = readingPlaceRef.current;
    const container = messagesContainerRef.current;
    if (!place || !container) {
      return;
    }
    if (activeThreadMessages[0]?.id !== place.firstMessageId) {
      place.distanceFromEnd = container.scrollHeight - container.scrollTop;
      return;
    }
    readingPlaceRef.current = null;
    container.scrollTop = container.scrollHeight - place.distanceFromEnd;
  });

  // A path response can seed the display when the initial message list is
  // unavailable. Once the list provides a cursor, it owns all older paging.
  const oldestLoadedId =
    messagesData?.nextBefore === undefined
      ? (realPath.find((message) => message.metadata?.hasOlderHistory)?.id ??
        null)
      : messagesData.nextBefore;
  const showOlderMessages = (): void => {
    if (!oldestLoadedId) {
      return;
    }
    if (!leafMessageId) {
      const currentLeaf = realPath.at(-1);
      if (currentLeaf) {
        setLeafMessageId(currentLeaf.id, "preserve");
      }
    }
    loadOlderHistory(oldestLoadedId);
  };
  const newerAnchorId = realPath.find(
    ({ metadata }) => metadata?.hasNewerHistory,
  )?.metadata?.newerAnchorId;
  // On md+ a right-aligned user message sits on the same line as the logo.
  // Any other first message (e.g. an AI message opening a public thread) is
  // left-aligned and would hide behind the logo, so it starts below it.
  const firstMessageBesideLogo = realPath[0]?.role === ChatMessageRole.USER;
  const chatFiles = useChatFiles(realPath);
  // A reader of a public chat cannot open the files of whoever wrote there.
  const othersMessageIds = useMemo(
    () =>
      currentRootFolderId === DefaultFolderId.PUBLIC
        ? new Set(
            activeThreadMessages
              .filter(
                (message) =>
                  !user || user.isPublic || message.authorId !== user.id,
              )
              .map((message) => message.id),
          )
        : undefined,
    [activeThreadMessages, currentRootFolderId, user],
  );

  return (
    <ErrorRetryContext.Provider value={errorActions}>
      <ServerRenderBudget messages={budgetMessages}>
        <MarkdownFileLinkProvider
          files={chatFiles}
          othersMessageIds={othersMessageIds}
        >
          <Div className="flex flex-col flex-1 min-h-0 relative">
            <Div
              ref={messagesContainerRef}
              id={DOM_IDS.MESSAGES_CONTAINER}
              className={cn(
                "flex-1 min-h-0 overflow-y-auto",
                "scrollbar-thin scrollbar-track-transparent scrollbar-thumb-blue-400/30 hover:scrollbar-thumb-blue-500/50 scrollbar-thumb-rounded-full",
              )}
            >
              {/* Sticky logo - inside scroll container for proper sticky behavior */}
              {/* Uses h-0 overflow-visible so it doesn't push content down on md+ (same line layout) */}
              {/* Below md: content has pt-20 to position below logo (separate line) */}
              {/* z-[1] so message editors (z-10+) appear above the logo */}
              {showLinearBranding && (
                <Div className="sticky top-0 z-1 h-0 overflow-visible pointer-events-none">
                  <Div className="max-w-3xl mx-auto px-4 sm:px-8 md:px-10 pt-15">
                    <ChatLogo locale={locale} />
                  </Div>
                </Div>
              )}

              {/* Inner container with consistent padding and dynamic bottom padding */}
              {/* On native: no bottom padding needed since input is in normal flow */}
              <Div
                id={DOM_IDS.MESSAGES_CONTENT}
                style={
                  platform.isReactNative
                    ? { paddingBottom: LAYOUT.MESSAGES_BOTTOM_PADDING }
                    : {
                        paddingBottom: `${inputHeight + LAYOUT.MESSAGES_BOTTOM_PADDING}px`,
                      }
                }
              >
                {/*
          Responsive top padding:
          - With branding (LINEAR view):
            - Below md: pt-35 (logo on separate line above)
            - md+: pt-15 when a user message comes first (it sits right of the logo),
              pt-35 when an AI message comes first (below the logo, no overlap)
          - Without branding (FLAT/THREADED/DEBUG views):
            - pt-15 to clear the top toolbar
        */}
                <Div
                  className={cn(
                    "max-w-3xl mx-auto px-4 sm:px-8 md:px-10 flex flex-col gap-5",
                    showLinearBranding
                      ? firstMessageBesideLogo || realPath.length === 0
                        ? "pt-35 md:pt-15"
                        : "pt-35"
                      : "pt-15",
                  )}
                >
                  {/* Loading spinner for older history - shown while request is in-flight */}
                  {isLoadingOlderHistory && (
                    <Div className="flex justify-center py-2">
                      <Div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Div className="h-4 w-4 animate-spin rounded-full border-2 border-muted-foreground border-t-transparent" />
                        <Span className="text-xs text-muted-foreground">
                          {ts("loadingOlderMessages")}
                        </Span>
                      </Div>
                    </Div>
                  )}
                  {oldestLoadedId && !isLoadingOlderHistory && (
                    <Div className="flex justify-center py-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                        onClick={showOlderMessages}
                      >
                        {ts("showOlderMessages")}
                      </Button>
                    </Div>
                  )}
                  {realMessages.length === 0 &&
                  !isLoading &&
                  !isLoadingBranch ? (
                    <Div
                      style={{
                        minHeight: `${LAYOUT.SUGGESTIONS_MIN_HEIGHT}vh`,
                      }}
                    >
                      <Div className="flex items-center justify-center h-full">
                        {/* Empty state - no messages and not loading */}
                        {storedChatFailure && (
                          <Div className="max-w-md px-4 pt-20 text-center text-sm text-muted-foreground">
                            {storedChatFailure}
                          </Div>
                        )}
                      </Div>
                    </Div>
                  ) : realMessages.length === 0 &&
                    (isLoading || isLoadingBranch) ? (
                    <Div
                      style={{
                        minHeight: `${LAYOUT.SUGGESTIONS_MIN_HEIGHT}vh`,
                      }}
                    >
                      <Div className="flex items-center justify-center h-full">
                        <Div className="h-6 w-6 animate-spin rounded-full border-2 border-muted-foreground border-t-transparent" />
                      </Div>
                    </Div>
                  ) : viewMode === ViewMode.FLAT ? (
                    // Flat view (4chan style) - ALL messages in chronological order
                    <FlatMessageView
                      messages={flatSortedMessages}
                      streamProgressMessageId={streamProgressMessageId}
                      locale={locale}
                      logger={logger}
                      onMessageClick={handleFlatMessageClick}
                      onInsertQuote={handleInsertQuote}
                      currentUserId={currentUserId}
                      user={user}
                      onBranchMessage={branchMessage}
                      onRetryMessage={retryMessage}
                      onAnswerAsModel={answerAsAI}
                      onReplyMessage={async (
                        parentMessageId,
                        content,
                        attachments,
                      ) => {
                        await sendMessage({
                          content,
                          parentId: parentMessageId,
                          attachments,
                        });
                      }}
                      onVoteMessage={onlyReads ? undefined : voteMessage}
                      sendMessage={answerConfirmation}
                    />
                  ) : viewMode === ViewMode.THREADED ? (
                    // Threaded view (Reddit style) - Show ALL messages, not just current path
                    threadedSegments.map((segment) => (
                      <ErrorBoundary
                        key={segment.groups[0]?.primary.id}
                        locale={locale}
                      >
                        <ThreadedSegment
                          segment={segment}
                          allMessages={realMessages}
                          streamProgressMessageId={streamProgressMessageId}
                          depth={0}
                          locale={locale}
                          logger={logger}
                          collapseState={collapseState}
                          currentUserId={currentUserId}
                          onBranchMessage={branchMessage}
                          onRetryMessage={retryMessage}
                          onAnswerAsModel={answerAsAI}
                          onReplyMessage={async (
                            parentMessageId,
                            content,
                            attachments,
                          ) => {
                            await sendMessage({
                              content,
                              parentId: parentMessageId,
                              attachments,
                            });
                          }}
                          onVoteMessage={onlyReads ? undefined : voteMessage}
                          sendMessage={answerConfirmation}
                          user={user}
                          ttsAutoplay={effectiveSettings.ttsAutoplay}
                          voiceId={resolvedVoiceId}
                        />
                      </ErrorBoundary>
                    ))
                  ) : (
                    // Linear view (ChatGPT style) - Build path through message tree
                    <ErrorBoundary locale={locale}>
                      {viewMode === ViewMode.DEBUG ? (
                        <DebugLinearMessageView
                          messages={realPath}
                          streamProgressMessageId={streamProgressMessageId}
                          branchInfo={branchInfo}
                          locale={locale}
                          logger={logger}
                          currentUserId={currentUserId ?? null}
                          user={user}
                          collapseState={collapseState}
                          rootFolderId={currentRootFolderId}
                          subFolderId={currentSubFolderId}
                          onRetryMessage={retryMessage}
                          onSwitchBranch={handleSwitchBranch}
                          onBranchMessage={branchMessage}
                          onStartEdit={startEdit}
                          onStartRetry={handleLinearStartRetry}
                          onStartAnswer={startAnswer}
                          answerAsAI={answerAsAI}
                          onCancelAction={cancelEditorAction}
                          editingMessageId={editingMessageId}
                          retryingMessageId={retryingMessageId}
                          answeringMessageId={answeringMessageId}
                          answerContent={answerContent}
                          onSetAnswerContent={setAnswerContent}
                          editorAttachments={editorAttachments}
                          selectedSkill={selectedSkill}
                          selectedModel={selectedModel ?? null}
                          sendMessage={answerConfirmation}
                          onLoadNewerHistory={loadNewerHistory}
                          isLoadingNewerHistory={isLoadingNewerHistory}
                          onCancelQueued={
                            onlyReads ? null : cancelQueuedMessage
                          }
                          onVoteMessage={onlyReads ? null : voteMessage}
                          ttsAutoplay={effectiveSettings.ttsAutoplay}
                          voiceId={resolvedVoiceId}
                          threadId={activeThreadId}
                        />
                      ) : (
                        <DetailsDisplayContext.Provider value={detailsDisplay}>
                          <LinearMessageView
                            messages={realPath}
                            streamProgressMessageId={streamProgressMessageId}
                            branchInfo={branchInfo}
                            locale={locale}
                            logger={logger}
                            currentUserId={currentUserId ?? null}
                            user={user}
                            collapseState={linearCollapseState}
                            rootFolderId={currentRootFolderId}
                            subFolderId={currentSubFolderId}
                            onRetryMessage={retryMessage}
                            onSwitchBranch={handleSwitchBranch}
                            onBranchMessage={branchMessage}
                            onStartEdit={startEdit}
                            onStartRetry={handleLinearStartRetry}
                            onStartAnswer={startAnswer}
                            answerAsAI={answerAsAI}
                            onCancelAction={cancelEditorAction}
                            editingMessageId={editingMessageId}
                            retryingMessageId={retryingMessageId}
                            answeringMessageId={answeringMessageId}
                            answerContent={answerContent}
                            onSetAnswerContent={setAnswerContent}
                            editorAttachments={editorAttachments}
                            selectedSkill={selectedSkill}
                            selectedModel={selectedModel ?? null}
                            sendMessage={answerConfirmation}
                            onLoadNewerHistory={loadNewerHistory}
                            isLoadingNewerHistory={isLoadingNewerHistory}
                            onCancelQueued={
                              onlyReads ? null : cancelQueuedMessage
                            }
                            onVoteMessage={onlyReads ? null : voteMessage}
                            ttsAutoplay={effectiveSettings.ttsAutoplay}
                            voiceId={resolvedVoiceId}
                            threadId={activeThreadId}
                          />
                        </DetailsDisplayContext.Provider>
                      )}
                    </ErrorBoundary>
                  )}

                  {/* Loading spinner for newer history - shown while request is in-flight */}
                  {isLoadingNewerHistory && (
                    <Div className="flex justify-center py-2">
                      <Div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Div className="h-4 w-4 animate-spin rounded-full border-2 border-muted-foreground border-t-transparent" />
                        <Span className="text-xs text-muted-foreground">
                          {ts("loadingNewerMessages")}
                        </Span>
                      </Div>
                    </Div>
                  )}

                  {retiredModelNotice && (
                    <Div
                      aria-live="polite"
                      className="mx-auto max-w-3xl px-4 py-3 text-sm text-muted-foreground sm:px-8 md:px-10"
                    >
                      {retiredModelNotice}
                    </Div>
                  )}
                  {messageNotArrived && (
                    <Div className="flex flex-wrap items-center gap-2">
                      <LoadingIndicator
                        label={ts("generationProgress.notArrived")}
                      />
                      {unconfirmedSend?.sendAgain && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={unconfirmedSend.sendAgain}
                        >
                          {ts("errorActions.retry")}
                        </Button>
                      )}
                    </Div>
                  )}
                  {streamProgress?.location === "thread" && (
                    <AnswerProgress
                      threadId={activeThreadId ?? ""}
                      locale={locale}
                    />
                  )}
                  <Div ref={messagesEndRef} />
                </Div>
              </Div>
            </Div>

            {activeThreadId && hasAnyMessages && (
              <DetailsDisplayContext.Provider value={detailsDisplay}>
                <SharePicture
                  threadId={activeThreadId}
                  rootFolderId={currentRootFolderId}
                  locale={locale}
                  messages={realMessages}
                  path={realPath}
                  isRunning={answerIsRunning}
                  collapseState={linearCollapseState}
                  loadOlder={oldestLoadedId ? showOlderMessages : null}
                  loadNewer={
                    newerAnchorId
                      ? (): void => loadNewerHistory(newerAnchorId)
                      : null
                  }
                  isLoadingOlder={isLoadingOlderHistory}
                  isLoadingNewer={isLoadingNewerHistory}
                />
              </DetailsDisplayContext.Provider>
            )}

            {/* Scroll-to-bottom button: absolute overlay, outside the scroll container */}
            {showScrollButton && !platform.isReactNative && (
              <Div
                style={{
                  position: "absolute" as const,
                  left: 0,
                  right: 0,
                  bottom: `${inputHeight + LAYOUT.MESSAGES_BOTTOM_PADDING + 12}px`,
                  display: "flex",
                  justifyContent: "center",
                  pointerEvents: "none",
                }}
              >
                <Button
                  variant="secondary"
                  size="icon"
                  className="pointer-events-auto rounded-full shadow-lg border border-border/50 bg-background/90 backdrop-blur h-10 w-10 [&_svg]:size-6"
                  onClick={scrollToBottom}
                >
                  <ChevronDown />
                </Button>
              </Div>
            )}
          </Div>
        </MarkdownFileLinkProvider>
      </ServerRenderBudget>
    </ErrorRetryContext.Provider>
  );
}
