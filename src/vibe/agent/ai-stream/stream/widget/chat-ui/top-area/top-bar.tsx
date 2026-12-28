"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { MessageSquarePlus } from "next-vibe/ui/components/icons/MessageSquarePlus";
import { PanelLeft } from "next-vibe/ui/components/icons/PanelLeft";
import { useSilentHistory } from "next-vibe/ui/hooks/use-navigation";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";
import { useCallback, useSyncExternalStore } from "react";

import { Logo } from "@/vibe/ui/branding/logo";

import { isDefaultFolderId } from "../../../../../chat/config";
import { NEW_MESSAGE_ID } from "../../../../../chat/enum";
import { useChatStore } from "../../../../../chat/hooks/store";
import { useChatNavigationStore } from "../../../../../chat/hooks/use-chat-navigation-store";
import { scopedTranslation } from "../../../../../chat/threads/widget/i18n";
import { useSidebarCollapsed } from "../sidebar/use-sidebar-collapsed";

const noopSubscribe = (): (() => void) => () => undefined;

// false during SSR + hydration, true on the client afterwards
function useIsMounted(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

interface TopBarProps {
  locale: CountryLanguage;
}

export function TopBar({ locale }: TopBarProps): JSX.Element {
  const { pushState } = useSilentHistory();
  const activeThreadId = useChatNavigationStore((s) => s.activeThreadId);
  const currentRootFolderId = useChatNavigationStore(
    (s) => s.currentRootFolderId,
  );
  const currentSubFolderId = useChatNavigationStore(
    (s) => s.currentSubFolderId,
  );
  const setNavigation = useChatNavigationStore((s) => s.setNavigation);
  const folders = useChatStore((s) => s.folders);
  const [sidebarCollapsed, setSidebarCollapsed] = useSidebarCollapsed();

  // Inline handleCreateThread - navigates to new thread in current or specified folder
  const handleCreateThread = useCallback(
    (folderId?: string | null): void => {
      let rootId = currentRootFolderId;
      let subId = currentSubFolderId;

      if (folderId) {
        if (isDefaultFolderId(folderId)) {
          rootId = folderId;
          subId = null;
        } else {
          const folder = folders[folderId];
          if (folder) {
            rootId = folder.rootFolderId;
            subId = folderId;
          }
        }
      }

      setNavigation({
        activeThreadId: "new",
        currentRootFolderId: rootId,
        currentSubFolderId: subId,
      });
      const url = subId
        ? `/${locale}/threads/${rootId}/${subId}/new`
        : `/${locale}/threads/${rootId}/new`;
      pushState(url);
    },
    [
      currentRootFolderId,
      currentSubFolderId,
      folders,
      setNavigation,
      locale,
      pushState,
    ],
  );

  const { t } = scopedTranslation.scopedT(locale);
  const mounted = useIsMounted();

  return (
    <Div className="absolute top-4 left-4 z-[310] flex flex-row items-center gap-1 ">
      {/* Menu Button */}
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
        className="bg-card backdrop-blur-sm shadow-sm hover:bg-accent h-9 w-9"
        title={t("common.toggleSidebar")}
        data-tour="sidebar-toggle"
      >
        <PanelLeft className="h-5 w-5" />
      </Button>

      {mounted && sidebarCollapsed && activeThreadId !== NEW_MESSAGE_ID && (
        <>
          {/* New Chat Button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => handleCreateThread(null)}
            className="bg-card backdrop-blur-sm shadow-sm hover:bg-accent h-9 w-9"
            title={t("common.newChat")}
          >
            <MessageSquarePlus className="h-5 w-5" />
          </Button>
        </>
      )}
      {(!sidebarCollapsed ||
        !activeThreadId ||
        activeThreadId === NEW_MESSAGE_ID) && (
        <Div
          className={cn(
            "flex-1 flex justify-center",
            // The server cannot know a phone's width: its open thread brings
            // its own logo, so this one stays hidden until hydration.
            !mounted &&
              activeThreadId &&
              activeThreadId !== NEW_MESSAGE_ID &&
              "max-[930px]:hidden",
          )}
        >
          <Logo locale={locale} pathName="/story" size="h-8" />
        </Div>
      )}
    </Div>
  );
}
