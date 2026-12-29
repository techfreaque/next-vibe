"use client";

import { parseChatUrl } from "next-vibe/agent/chat/threads/url-parser";
import type { DefaultFolderId } from "next-vibe/core/execution-context";
import type { useSilentHistory } from "next-vibe/ui/hooks/use-navigation";
import {
  getCurrentUrl,
  subscribeToBrowserHistory,
} from "next-vibe/ui/lib/location";
import type { JSX, ReactNode } from "react";
import { useLayoutEffect, useState } from "react";

import { isDefaultFolderId } from "../config";
import { createChatHistoryScroll } from "./chat-history-scroll";
import {
  ChatNavigationContext,
  createChatNavigationStore,
} from "./use-chat-navigation-store";

/**
 * Provider that creates a scoped store instance.
 * ChatProvider uses this for the main page store.
 * AI run (or any nested embed) uses this with isEmbedded=true.
 */
export function ChatNavigationProvider({
  children,
  activeThreadId,
  currentRootFolderId,
  currentSubFolderId,
  leafMessageId,
  isEmbedded = false,
  browserHistory,
}: {
  children: ReactNode;
  activeThreadId: string | null;
  currentRootFolderId: DefaultFolderId;
  currentSubFolderId: string | null;
  leafMessageId: string | null;
  isEmbedded?: boolean;
  browserHistory?: ReturnType<typeof useSilentHistory> & {
    routerLocation: string;
  };
}): JSX.Element {
  const replaceState = browserHistory?.replaceState;
  const routerLocation = browserHistory?.routerLocation;
  const [scroll] = useState(createChatHistoryScroll);
  const [store] = useState(() =>
    createChatNavigationStore({
      activeThreadId,
      currentRootFolderId,
      currentSubFolderId,
      leafMessageId,
      isEmbedded,
      writeLeafToUrl: browserHistory
        ? (url, behavior): void => {
            if (behavior === "preserve") {
              scroll.preserveLeaf(new URL(url).searchParams.get("message"));
            }
            browserHistory.pushState(url);
          }
        : undefined,
    }),
  );
  useLayoutEffect(() => {
    if (!replaceState || routerLocation === undefined) {
      return undefined;
    }

    const readLocation = (returning: boolean): void => {
      const url = new URL(getCurrentUrl());
      const [, locale, section, ...path] = url.pathname.split("/");
      if (!locale || section !== "threads") {
        return;
      }
      const route = parseChatUrl(path.filter(Boolean));
      const messageId = url.searchParams.get("message");
      scroll.restore({ threadId: route.initialThreadId, messageId }, returning);
      store
        .getState()
        .initNavigation(
          route.initialThreadId,
          route.initialRootFolderId,
          route.initialSubFolderId,
          messageId,
        );
    };

    const stop = subscribeToBrowserHistory((change) => {
      readLocation(change === "traverse");
    });
    // Older links use the same path for a thread and a folder. The server
    // resolves that ambiguity once. Give the folder its own URL for traversal.
    const url = new URL(getCurrentUrl());
    const [, locale, section, root, resource, tail] = url.pathname.split("/");
    if (
      locale &&
      section === "threads" &&
      root &&
      isDefaultFolderId(root) &&
      root === currentRootFolderId &&
      resource === currentSubFolderId &&
      !activeThreadId &&
      !tail
    ) {
      url.pathname = `/${locale}/threads/${root}/${resource}/folder`;
      replaceState(url.href);
    } else {
      readLocation(false);
    }
    return stop;
  }, [
    activeThreadId,
    currentRootFolderId,
    currentSubFolderId,
    replaceState,
    routerLocation,
    scroll,
    store,
  ]);
  useLayoutEffect(() => scroll.cancel, [scroll]);
  return (
    <ChatNavigationContext.Provider value={store}>
      {children}
    </ChatNavigationContext.Provider>
  );
}
