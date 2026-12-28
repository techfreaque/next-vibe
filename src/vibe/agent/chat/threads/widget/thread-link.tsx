"use client";

import { buildFolderUrl } from "next-vibe/agent/chat/folders/navigation";
import type { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Link } from "next-vibe/ui/components/link";
import { useSilentHistory } from "next-vibe/ui/hooks/use-navigation";
import type { JSX, ReactNode } from "react";

import { useChatNavigationStore } from "../../hooks/use-chat-navigation-store";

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
  const { pushState } = useSilentHistory();
  const folder = buildFolderUrl(locale, thread.rootFolderId, thread.folderId);
  const href: `${typeof folder}/${string}` = `${folder}/${thread.id}`;

  return (
    <Link
      href={href}
      className={className}
      onNavigate={followsBrowserHistory ? () => pushState(href) : undefined}
    >
      {children}
    </Link>
  );
}
