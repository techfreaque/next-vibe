"use client";

import { buildFolderUrl } from "next-vibe/agent/chat/folders/navigation";
import type { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Link } from "next-vibe/ui/components/link";
import { useSilentHistory } from "next-vibe/ui/hooks/use-navigation";
import type { JSX, ReactNode } from "react";

import {
  useChatNavigationStore,
  useChatNavigationStoreApi,
} from "../../hooks/use-chat-navigation-store";

export function ChatThreadLink({
  locale,
  thread,
  children,
  className,
}: {
  locale: CountryLanguage;
  thread: {
    id: string;
    rootFolderId: DefaultFolderId;
    folderId?: string | null;
  };
  children: ReactNode;
  className?: string;
}): JSX.Element {
  const followsBrowserHistory = useChatNavigationStore(
    (state) => state.followsBrowserHistory,
  );
  const isEmbedded = useChatNavigationStore((state) => state.isEmbedded);
  const navigation = useChatNavigationStoreApi();
  const { pushState } = useSilentHistory();
  const folder = buildFolderUrl(locale, thread.rootFolderId, thread.folderId);
  const href: `${typeof folder}/${string}` = `${folder}/${thread.id}`;

  const onNavigate = isEmbedded
    ? (): void =>
        navigation.getState().setNavigation({
          activeThreadId: thread.id,
          currentRootFolderId: thread.rootFolderId,
          currentSubFolderId: thread.folderId ?? null,
        })
    : followsBrowserHistory
      ? (): void => pushState(href)
      : undefined;

  return (
    <Link href={href} className={className} onNavigate={onNavigate}>
      {children}
    </Link>
  );
}
