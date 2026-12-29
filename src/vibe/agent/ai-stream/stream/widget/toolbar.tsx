"use client";

import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import {
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { useChatBootContext } from "../../../chat/hooks/context";
import { useChatNavigationStore } from "../../../chat/hooks/use-chat-navigation-store";
import { useChatSettings } from "../../../chat/settings/hooks";
import { ChatSettingsRepositoryClient } from "../../../chat/settings/repository-client";
import { ViewModeToggle } from "../../../chat/threads/[threadId]/messages/widget/view-mode-toggle";
import { ReportThreadButton } from "../../../chat/threads/[threadId]/report/report-button";
import { ThreadHeaderVote } from "../../../chat/threads/[threadId]/vote/widget";
import { useProviderAvailability } from "../../../availability/env-availability-store";

interface ChatToolbarProps {
  locale: CountryLanguage;
}

/**
 * Toolbar positioned at the top-right of the chat area.
 * Contains view mode toggle and screenshot button.
 * Only visible when there are messages in the thread.
 *
 * z-40: Above input (z-20), below sidebar on mobile (z-50), below top bar (z-50)
 */
export function ChatToolbar({ locale }: ChatToolbarProps): JSX.Element {
  const threadId = useChatNavigationStore((state) => state.activeThreadId);
  const rootFolderId = useChatNavigationStore(
    (state) => state.currentRootFolderId,
  );
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const availability = useProviderAvailability();
  const { initialSettingsData } = useChatBootContext();
  const { settings, setViewMode: onViewModeChange } = useChatSettings(
    user,
    logger,
    initialSettingsData,
  );
  const viewMode =
    settings?.viewMode ??
    ChatSettingsRepositoryClient.getDefaults(user, availability).viewMode;
  return (
    <Div className="absolute right-4 top-4 z-40 flex gap-1">
      {threadId && rootFolderId !== DefaultFolderId.INCOGNITO && (
        <ThreadHeaderVote key={threadId} threadId={threadId} />
      )}
      {/* Thread view mode toggle */}
      <ViewModeToggle
        mode={viewMode}
        onChange={onViewModeChange}
        locale={locale}
      />

      {/* Report (public feed + shared threads only) */}
      <ReportThreadButton />

      {/* Screenshot button */}
      {/* TODO fix screenshot */}
      {/* <ChatScreenshotButton locale={locale} onScreenshot={onScreenshot} /> */}
    </Div>
  );
}
