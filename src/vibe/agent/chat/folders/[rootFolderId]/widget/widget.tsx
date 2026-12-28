/**
 * Custom Widget for Folders List - Shell Only
 * Owns: root-folder tabs, new-chat/folder buttons, search input.
 * Content area is rendered via EndpointsPage (folder-contents endpoint).
 */

"use client";
import { buildFolderUrl } from "next-vibe/agent/chat/folders/navigation";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { Button } from "next-vibe/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "next-vibe/ui/components/dialog";
import { Div } from "next-vibe/ui/components/div";
import { FolderPlus } from "next-vibe/ui/components/icons/FolderPlus";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { MessageSquarePlus } from "next-vibe/ui/components/icons/MessageSquarePlus";
import { Search } from "next-vibe/ui/components/icons/Search";
import { X } from "next-vibe/ui/components/icons/X";
import { Input, type InputRefObject } from "next-vibe/ui/components/input";
import { ScrollArea } from "next-vibe/ui/components/scroll-area";
import { Span } from "next-vibe/ui/components/span";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "next-vibe/ui/components/tooltip";
import { useSilentHistory } from "next-vibe/ui/hooks/use-navigation";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  useWidgetContext,
  useWidgetPlatform,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { TOUR_DATA_ATTRS } from "../../../../ai-stream/stream/widget/chat-ui/data-attrs";
import {
  SegmentSpaces,
  SidebarSpacesContext,
} from "../../../../ai-stream/stream/widget/chat-ui/sidebar/spaces/navigation";
import {
  SIDEBAR_CONTROL_GAP,
  SIDEBAR_FOCUS,
  SIDEBAR_GUTTER,
  SIDEBAR_TILE,
  spaceTone,
} from "../../../../ai-stream/stream/widget/chat-ui/sidebar/spaces/palette";
import cortexSearchDefinitions from "../../../../cortex/search/definition";
import {
  refreshPublicFolderConsent,
  usePublicFolderAdmission,
} from "../../../../models/uncensored-consent/hooks";
import { NEW_MESSAGE_ID } from "../../../enum";
import folderContentsDefinition from "../../../folder-contents/[rootFolderId]/definition";
import { folderIdToChannelKind } from "../../../folder-contents/[rootFolderId]/subscription";
import { useBootSeed, useChatBootContext } from "../../../hooks/context";
import { useChatNavigationStore } from "../../../hooks/use-chat-navigation-store";
import { getThreadsForRoot } from "../../../incognito/storage";
import { ThreadsList } from "../../../threads/widget/widget";
import createFolderDefinition from "../create/definition";
import { scopedTranslation as createFolderTranslation } from "../create/i18n";
import definition from "../definition";
import { scopedTranslation } from "../i18n";

const SIDEBAR_ICON_CELL = "aspect-square h-full w-auto shrink-0";
const SIDEBAR_ICON_ACTION = cn(
  SIDEBAR_TILE,
  SIDEBAR_FOCUS,
  SIDEBAR_ICON_CELL,
  "bg-background text-muted-foreground",
);

const UUID_REGEX =
  /([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i;

// ---------------------------------------------------------------------------
// FoldersListContainer - shell widget
// ---------------------------------------------------------------------------

export function FoldersListContainer(): React.JSX.Element {
  const field = useWidgetValue<typeof definition.GET>();
  const { user, locale, logger } = useWidgetContext();
  const platform = useWidgetPlatform();
  const hasSidebarSpaces = useContext(SidebarSpacesContext);
  const { initialFolderContentsData, initialRootFolderId } =
    useChatBootContext();
  const { t } = scopedTranslation.scopedT(locale);

  const getNewChatLabel = (rootFolderId: DefaultFolderId): string => {
    switch (rootFolderId) {
      case DefaultFolderId.PRIVATE:
        return t("widget.common.newPrivateChat");
      case DefaultFolderId.SHARED:
        return t("widget.common.newSharedChat");
      case DefaultFolderId.PUBLIC:
        return t("widget.common.newPublicChat");
      case DefaultFolderId.INCOGNITO:
        return t("widget.common.newIncognitoChat");
      default:
        return t("widget.common.newChat");
    }
  };

  const getNewFolderLabel = (rootFolderId: DefaultFolderId): string => {
    switch (rootFolderId) {
      case DefaultFolderId.PRIVATE:
        return t("widget.common.newPrivateFolder");
      case DefaultFolderId.SHARED:
        return t("widget.common.newSharedFolder");
      case DefaultFolderId.PUBLIC:
        return t("widget.common.newPublicFolder");
      case DefaultFolderId.INCOGNITO:
        return t("widget.common.newIncognitoFolder");
      default:
        return t("widget.common.newFolder");
    }
  };

  // Search query persisted in Zustand store (survives sidebar unmount/remount)
  const searchQuery = useChatNavigationStore((s) =>
    s.sidebarSearchRootId === s.currentRootFolderId ? s.sidebarSearchQuery : "",
  );
  const setSearchQuery = useChatNavigationStore((s) => s.setSidebarSearchQuery);
  const trimmedSearchQuery = searchQuery.trim();
  const [rawDebouncedQuery, setDebouncedQuery] = useState(trimmedSearchQuery);
  const debouncedQuery = trimmedSearchQuery ? rawDebouncedQuery : "";
  const [newFolderDialogOpen, setNewFolderDialogOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const focusSearchInput = useRef(false);
  const restoreSearchFocus = useRef(false);
  const attachSearchInput = useCallback((input: InputRefObject | null) => {
    if (input && focusSearchInput.current) {
      focusSearchInput.current = false;
      input.focus();
    }
  }, []);
  const attachSearchButton = useCallback(
    (button: { focus: () => void } | null) => {
      if (button && restoreSearchFocus.current) {
        restoreSearchFocus.current = false;
        button.focus();
      }
    },
    [],
  );

  const rootFolderPermissions = field?.rootFolderPermissions;

  const isAuthenticated = useMemo(
    () => user !== undefined && !user.isPublic,
    [user],
  );

  const activeRootFolderId = useChatNavigationStore(
    (s) => s.currentRootFolderId,
  );
  const isIncognito = activeRootFolderId === DefaultFolderId.INCOGNITO;
  const canSearchThreads = isAuthenticated;
  const subscribeToFolderEvents =
    folderIdToChannelKind(user, activeRootFolderId) !== "deny";
  const activeFolderId = useChatNavigationStore((s) => s.currentSubFolderId);
  const activeThreadId = useChatNavigationStore((s) => s.activeThreadId);
  const setNavigation = useChatNavigationStore((s) => s.setNavigation);
  const { pushState } = useSilentHistory();

  // --- Cortex vector search for threads ---
  const searchEndpoint = useEndpoint(
    cortexSearchDefinitions,
    useMemo(
      () => ({
        read: {
          queryOptions: {
            enabled: false,
            refetchOnWindowFocus: false,
            staleTime: 60 * 1000,
          },
          formOptions: {
            autoSubmit: false,
            persistForm: false,
          },
        },
      }),
      [],
    ),
    logger,
    user,
  );

  useEffect(() => {
    if (!trimmedSearchQuery) {
      return undefined;
    }
    const timer = setTimeout(() => setDebouncedQuery(trimmedSearchQuery), 300);
    return (): void => clearTimeout(timer);
  }, [trimmedSearchQuery]);

  // Trigger cortex search when debounced query changes or on mount with persisted query
  const searchSubmittedRef = useRef("");
  useEffect(() => {
    if (
      !canSearchThreads ||
      isIncognito ||
      !debouncedQuery ||
      !searchEndpoint?.read
    ) {
      searchSubmittedRef.current = "";
      return;
    }
    const searchKey = `${debouncedQuery}::${activeRootFolderId}`;
    if (searchSubmittedRef.current === searchKey) {
      return;
    }
    searchSubmittedRef.current = searchKey;
    const form = searchEndpoint.read.form;
    form.setValue("query", debouncedQuery);
    form.setValue("path", `/threads/${activeRootFolderId}`);
    form.setValue("maxResults", 20);
    void searchEndpoint.read.submitForm();
  }, [
    debouncedQuery,
    activeRootFolderId,
    searchEndpoint,
    canSearchThreads,
    isIncognito,
  ]);

  const [localSearch, setLocalSearch] = useState<{
    query: string;
    threadIds: string[];
  } | null>(null);
  useEffect(() => {
    if (!canSearchThreads || !isIncognito || !debouncedQuery) {
      return undefined;
    }

    let current = true;
    const query = debouncedQuery.toLocaleLowerCase(locale);
    void getThreadsForRoot(DefaultFolderId.INCOGNITO, logger).then(
      (threads) => {
        if (current) {
          setLocalSearch({
            query: debouncedQuery,
            threadIds: threads
              .filter((thread) =>
                thread.title.toLocaleLowerCase(locale).includes(query),
              )
              .map((thread) => thread.id),
          });
        }
        return undefined;
      },
    );
    return (): void => {
      current = false;
    };
  }, [canSearchThreads, isIncognito, debouncedQuery, locale, logger]);

  // Extract thread IDs from cortex search results
  const searchResponse = searchEndpoint?.read?.response;
  const indexedThreadIds = useMemo(() => {
    if (!searchResponse?.success) {
      return [];
    }
    const results = searchResponse.data?.results ?? [];
    const ids: string[] = [];
    for (const result of results) {
      const match = result.resultPath.match(UUID_REGEX);
      if (match?.[1]) {
        ids.push(match[1]);
      }
    }
    return ids;
  }, [searchResponse]);

  const isSearchActive = canSearchThreads && Boolean(trimmedSearchQuery);
  const localSearchReady = localSearch?.query === debouncedQuery;
  const searchThreadIds = isIncognito
    ? (localSearch?.threadIds ?? [])
    : indexedThreadIds;
  const hasSearchError = !isIncognito && Boolean(searchEndpoint.error);
  const isSearching =
    isSearchActive &&
    (trimmedSearchQuery !== debouncedQuery ||
      (isIncognito
        ? !localSearchReady
        : searchEndpoint.isLoading || (!searchResponse && !hasSearchError)));
  // Page-load snapshot seeds the root list once; a later remount fetches
  // fresh so threads deleted since page load never come back.
  const rootListSeed = useBootSeed(
    !isSearchActive && activeRootFolderId === initialRootFolderId
      ? initialFolderContentsData
      : null,
  );

  const isPublicRoot = activeRootFolderId === DefaultFolderId.PUBLIC;
  const canListPublicFolders =
    usePublicFolderAdmission(activeRootFolderId, user, logger) === true &&
    isPublicRoot;
  const publicFolders = useEndpoint(
    definition,
    {
      read: {
        urlPathParams: { rootFolderId: DefaultFolderId.PUBLIC },
        queryOptions: {
          enabled: canListPublicFolders,
          staleTime: 60_000,
          refetchOnWindowFocus: false,
        },
      },
    },
    logger,
    user,
  ).read?.response;
  const publicFolder =
    canListPublicFolders && publicFolders?.success
      ? (publicFolders.data.folders.find(
          (folder) => folder.id === activeFolderId && folder.canCreateThread,
        ) ??
        publicFolders.data.folders.find(
          (folder) => folder.parentId === null && folder.canCreateThread,
        ))
      : undefined;
  const newThreadFolderId = isPublicRoot ? (publicFolder?.id ?? null) : null;

  const closeSearch = (restoreFocus: boolean): void => {
    restoreSearchFocus.current = restoreFocus;
    setSearchOpen(false);
    setSearchQuery("");
    setDebouncedQuery("");
  };

  const handleCreateThread = (): void => {
    if (isPublicRoot && !newThreadFolderId) {
      return;
    }
    setNavigation({
      activeThreadId: NEW_MESSAGE_ID,
      currentRootFolderId: activeRootFolderId,
      currentSubFolderId: newThreadFolderId,
    });
    pushState(
      `${buildFolderUrl(locale, activeRootFolderId, newThreadFolderId)}/${NEW_MESSAGE_ID}`,
    );
  };

  const isOnNewThreadPage =
    activeThreadId === NEW_MESSAGE_ID && activeFolderId === newThreadFolderId;

  const canCreateThread = isPublicRoot
    ? newThreadFolderId !== null
    : !field || (rootFolderPermissions?.canCreateThread ?? false);
  // Incognito folders live in browser storage (client route), so guests may
  // create them too; server roots need an account.
  const canCreateFolder =
    isIncognito ||
    (isAuthenticated && rootFolderPermissions?.canCreateFolder === true);

  return (
    <Div className={cn("flex h-full flex-col bg-background", SIDEBAR_GUTTER)}>
      {!hasSidebarSpaces && (
        <Div className="shrink-0 pb-2">
          <SegmentSpaces locale={locale} user={user} />
        </Div>
      )}

      {(canCreateThread || canCreateFolder || canSearchThreads) && (
        <Div className="pb-2">
          <Div
            className={cn(
              "flex h-10 flex-row items-center justify-end sm:h-9 pointer-coarse:h-11",
              SIDEBAR_CONTROL_GAP,
            )}
            data-tour={TOUR_DATA_ATTRS.SIDEBAR_ACTIONS}
          >
            {canSearchThreads && (searchOpen || isSearchActive) ? (
              <Div
                className={cn(
                  SIDEBAR_TILE,
                  "flex h-full min-w-0 flex-1 items-center border-0 bg-background text-muted-foreground ring-1 ring-inset ring-border/60 focus-within:ring-muted-foreground",
                )}
                onFocusLeave={() => {
                  if (!isSearchActive) {
                    closeSearch(false);
                  }
                }}
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    event.preventDefault();
                    event.stopPropagation();
                    closeSearch(true);
                  }
                }}
              >
                <Div
                  className={cn(
                    "flex items-center justify-center",
                    SIDEBAR_ICON_CELL,
                  )}
                >
                  <Search className="size-4" />
                </Div>
                <Input
                  ref={attachSearchInput}
                  type="text"
                  name="threadSearch"
                  aria-label={t("widget.common.searchThreads")}
                  placeholder={t("widget.common.searchPlaceholder")}
                  value={searchQuery}
                  onFocus={() => setSearchOpen(true)}
                  onChange={(event) => {
                    setSearchQuery(event.target.value);
                    if (event.target.value.trim().length === 0) {
                      setDebouncedQuery("");
                    }
                  }}
                  className="h-full min-w-0 flex-1 rounded-none border-0 bg-transparent px-0 text-base shadow-none focus-visible:ring-0 sm:text-sm pointer-coarse:text-base"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className={cn(
                    "relative rounded-lg text-muted-foreground hover:bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 before:pointer-events-none before:absolute before:inset-px before:rounded-md hover:before:bg-accent focus-visible:before:bg-accent focus-visible:before:ring-1 focus-visible:before:ring-inset focus-visible:before:ring-muted-foreground",
                    SIDEBAR_ICON_CELL,
                  )}
                  aria-label={t("widget.common.closeSearch")}
                  onClick={() => closeSearch(true)}
                >
                  <X className="relative" />
                </Button>
              </Div>
            ) : (
              <TooltipProvider delayDuration={300}>
                {canCreateThread && (
                  <Button
                    onClick={handleCreateThread}
                    disabled={isOnNewThreadPage}
                    className={cn(
                      "h-10 min-w-0 flex-1 px-3 sm:h-9",
                      spaceTone(activeRootFolderId).threadButton,
                    )}
                    data-tour={TOUR_DATA_ATTRS.NEW_CHAT_BUTTON}
                  >
                    <MessageSquarePlus className="h-4 w-4 mr-2" />
                    <Span className="min-w-0 truncate">
                      {getNewChatLabel(activeRootFolderId)}
                    </Span>
                  </Button>
                )}
                {canSearchThreads && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        ref={attachSearchButton}
                        variant="ghost"
                        size="icon"
                        className={SIDEBAR_ICON_ACTION}
                        aria-label={t("widget.common.searchThreads")}
                        onClick={() => {
                          focusSearchInput.current = true;
                          setSearchOpen(true);
                        }}
                      >
                        <Search />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="bottom">
                      {t("widget.common.searchThreads")}
                    </TooltipContent>
                  </Tooltip>
                )}
                {canCreateFolder && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className={SIDEBAR_ICON_ACTION}
                        aria-label={getNewFolderLabel(activeRootFolderId)}
                        onClick={() => setNewFolderDialogOpen(true)}
                      >
                        <FolderPlus className="h-5 w-5" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="bottom">
                      {getNewFolderLabel(activeRootFolderId)}
                    </TooltipContent>
                  </Tooltip>
                )}
              </TooltipProvider>
            )}
          </Div>
        </Div>
      )}

      <Div className="min-h-0 flex-1 overflow-hidden">
        <ScrollArea className="h-full">
          {isSearching ? (
            <Div className="flex items-center justify-center py-8">
              <Loader2 className="size-5 animate-spin text-muted-foreground" />
            </Div>
          ) : isSearchActive && searchThreadIds.length === 0 ? (
            <Div className="flex items-center justify-center py-8">
              <Span className="text-sm text-muted-foreground">
                {t("widget.common.noResults")}
              </Span>
            </Div>
          ) : (
            <Div className="py-1">
              <EndpointsPage
                logger={logger}
                key={isSearchActive ? searchThreadIds.join(",") : undefined}
                endpoint={folderContentsDefinition}
                locale={locale}
                user={user}
                platform={platform}
                endpointOptions={{
                  read: {
                    urlPathParams: { rootFolderId: activeRootFolderId },
                    initialState: {
                      subFolderId: null,
                      threadIds: isSearchActive ? searchThreadIds : null,
                    },
                    initialData: rootListSeed,
                    queryOptions: {
                      refetchOnWindowFocus:
                        activeRootFolderId === DefaultFolderId.PUBLIC,
                      staleTime: 30 * 1000,
                      onError: ({ error }) => {
                        if (
                          error.errorType.errorKey ===
                          ErrorResponseTypes.PUBLIC_RULES_CONSENT_REQUIRED
                            .errorKey
                        ) {
                          refreshPublicFolderConsent(logger);
                        }
                      },
                    },
                  },
                  subscribeToEvents: subscribeToFolderEvents,
                }}
              />
            </Div>
          )}
        </ScrollArea>
      </Div>

      <Dialog
        open={canCreateFolder && newFolderDialogOpen}
        onOpenChange={setNewFolderDialogOpen}
      >
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>{t("widget.newFolder.title")}</DialogTitle>
            <DialogDescription className="sr-only">
              {createFolderTranslation.scopedT(locale).t("description")}
            </DialogDescription>
          </DialogHeader>
          <EndpointsPage
            logger={logger}
            endpoint={{ POST: createFolderDefinition.POST }}
            locale={locale}
            user={user}
            platform={platform}
            endpointOptions={{
              create: {
                urlPathParams: { rootFolderId: activeRootFolderId },
                initialState: {
                  parentId: activeFolderId ?? undefined,
                },
                formOptions: { persistForm: false },
                mutationOptions: {
                  onSuccess: () => {
                    setNewFolderDialogOpen(false);
                  },
                },
              },
            }}
          />
        </DialogContent>
      </Dialog>
    </Div>
  );
}

// Keep ThreadsList export for backward compatibility
// Keep ThreadsList export for backward compatibility
export { ThreadsList };
