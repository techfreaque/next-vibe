/**
 * Chat Navigation Store (Context-wrapped Zustand)
 *
 * Provider-based store so nested renders (e.g. AI-run embedded messages)
 * can supply their own navigation context without leaking into the
 * outer page store.
 *
 * The page provider seeds this store from the server and projects browser
 * history into it. Embedded chat and a pending first send can use local state.
 */

"use client";

import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { usePathname } from "next-vibe/ui/hooks/use-navigation";
import { getCurrentUrl, silentPushState } from "next-vibe/ui/lib/location";
import { type Context, createContext, useContext } from "react";
import type { StoreApi } from "zustand";
import { createStore, useStore } from "zustand";

type LeafScroll = "anchor" | "preserve";
type WriteLeafToUrl = (url: string, scroll: LeafScroll) => void;

/**
 * Navigation state shape
 */
export interface ChatNavigationState {
  /** Active thread ID (null = no thread, "new" = new thread) */
  activeThreadId: string | null;
  /** Current root folder (private, shared, public, incognito, cron) */
  currentRootFolderId: DefaultFolderId;
  /** Current subfolder ID (null = root level) */
  currentSubFolderId: string | null;
  /** Active leaf message ID for branch navigation (?message= param) */
  leafMessageId: string | null;
  /** Whether this store is for an embedded/nested context (e.g. AI run) */
  isEmbedded: boolean;
  followsBrowserHistory: boolean;
  /** Sidebar search query - persisted across sidebar mount/unmount cycles */
  sidebarSearchQuery: string;
  sidebarSearchRootId: DefaultFolderId | null;
  // --- Actions ---
  /** Set active thread ID */
  setActiveThreadId: (threadId: string | null) => void;
  /** Set root folder ID */
  setCurrentRootFolderId: (rootFolderId: DefaultFolderId) => void;
  /** Set subfolder ID */
  setCurrentSubFolderId: (subFolderId: string | null) => void;
  /** Set leaf message ID - updates store and pushes ?message= to URL */
  setLeafMessageId: (leafMessageId: string | null, scroll?: LeafScroll) => void;
  /** Set sidebar search query */
  setSidebarSearchQuery: (query: string) => void;
  /** Batch update all navigation state at once (avoids multiple re-renders) */
  setNavigation: (state: {
    activeThreadId?: string | null;
    currentRootFolderId?: DefaultFolderId;
    currentSubFolderId?: string | null;
  }) => void;
  /** Apply the browser location without writing another history entry. */
  initNavigation: (
    activeThreadId: string | null,
    currentRootFolderId: DefaultFolderId,
    currentSubFolderId: string | null,
    leafMessageId: string | null,
  ) => void;
}

type ChatNavigationStore = StoreApi<ChatNavigationState>;

function updateLeafInUrl(
  leafMessageId: string | null,
  scroll: LeafScroll,
  writeLeafToUrl?: WriteLeafToUrl,
): void {
  const currentUrl = getCurrentUrl();
  if (!currentUrl) {
    return;
  }
  const url = new URL(currentUrl);
  // Next.js also updates its router state for same-URL history writes.
  if (url.searchParams.get("message") === leafMessageId) {
    return;
  }
  if (leafMessageId === null) {
    url.searchParams.delete("message");
  } else {
    url.searchParams.set("message", leafMessageId);
  }
  if (writeLeafToUrl) {
    writeLeafToUrl(url.toString(), scroll);
  } else {
    silentPushState(url.toString());
  }
}

/**
 * Factory: creates a new store instance.
 */
export function createChatNavigationStore(opts?: {
  activeThreadId: string | null;
  currentRootFolderId: DefaultFolderId;
  currentSubFolderId: string | null;
  leafMessageId: string | null;
  isEmbedded: boolean;
  writeLeafToUrl?: WriteLeafToUrl;
}): ChatNavigationStore {
  return createStore<ChatNavigationState>((set, get) => ({
    activeThreadId: opts?.activeThreadId ?? null,
    currentRootFolderId: opts?.currentRootFolderId ?? DefaultFolderId.PRIVATE,
    currentSubFolderId: opts?.currentSubFolderId ?? null,
    leafMessageId: opts?.leafMessageId ?? null,
    isEmbedded: opts?.isEmbedded ?? false,
    followsBrowserHistory: opts?.writeLeafToUrl !== undefined,
    sidebarSearchQuery: "",
    sidebarSearchRootId: null,

    setActiveThreadId: (threadId): void => set({ activeThreadId: threadId }),
    setCurrentRootFolderId: (rootFolderId): void =>
      set({ currentRootFolderId: rootFolderId }),
    setCurrentSubFolderId: (subFolderId): void =>
      set({ currentSubFolderId: subFolderId }),
    setSidebarSearchQuery: (query): void =>
      set({
        sidebarSearchQuery: query,
        sidebarSearchRootId: get().currentRootFolderId,
      }),
    setLeafMessageId: (leafMessageId, scroll = "anchor"): void => {
      set({ leafMessageId });
      if (!opts?.isEmbedded) {
        updateLeafInUrl(leafMessageId || null, scroll, opts?.writeLeafToUrl);
      }
    },
    setNavigation: (state): void => {
      // When navigating to a different thread, clear leafMessageId so the
      // new thread resolves its own latest branch rather than using the
      // stale leaf from the previous thread.
      const current = get();
      const threadChanged =
        state.activeThreadId !== undefined &&
        state.activeThreadId !== current.activeThreadId;
      set(threadChanged ? { ...state, leafMessageId: null } : state);
    },
    initNavigation: (
      activeThreadId,
      currentRootFolderId,
      currentSubFolderId,
      leafMessageId,
    ): void =>
      set((current) =>
        current.activeThreadId === activeThreadId &&
        current.currentRootFolderId === currentRootFolderId &&
        current.currentSubFolderId === currentSubFolderId &&
        current.leafMessageId === leafMessageId
          ? current
          : {
              activeThreadId,
              currentRootFolderId,
              currentSubFolderId,
              leafMessageId,
            },
      ),
  }));
}

// ─── Context ─────────────────────────────────────────────────────────────────

declare global {
  var __vibeChatNavigationContext:
    | Context<ChatNavigationStore | null>
    | undefined;
}

/**
 * One context per page, also after a hot update runs this module again. With a
 * second one, readers no longer find the page's store: the open chat turned
 * into an empty new one, and the next message started another thread.
 */
export const ChatNavigationContext = (globalThis.__vibeChatNavigationContext ??=
  createContext<ChatNavigationStore | null>(null));

// ─── Fallback store (outside provider) ───────────────────────────────────────

const NULL_NAVIGATION_STORE = createChatNavigationStore();

// ─── Hook ────────────────────────────────────────────────────────────────────

/**
 * Read from the nearest ChatNavigationProvider.
 * Returns null-safe defaults when used outside a provider.
 */
export function useChatNavigationStoreApi(): ChatNavigationStore {
  return useContext(ChatNavigationContext) ?? NULL_NAVIGATION_STORE;
}

export function useChatNavigationStore<T>(
  selector: (state: ChatNavigationState) => T,
): T {
  return useStore(useChatNavigationStoreApi(), selector);
}

/** The current chat may have changed without a router navigation. */
export function useChatReturnPath(locale: CountryLanguage): string {
  const pathname = usePathname();
  return useChatNavigationStore((state) => {
    const { activeThreadId, currentRootFolderId, currentSubFolderId } = state;
    if (!activeThreadId || !pathname.startsWith(`/${locale}/threads/`)) {
      return pathname;
    }
    const rootPath = `/${locale}/threads/${currentRootFolderId}`;
    return currentSubFolderId
      ? `${rootPath}/${currentSubFolderId}/${activeThreadId}`
      : `${rootPath}/${activeThreadId}`;
  });
}
