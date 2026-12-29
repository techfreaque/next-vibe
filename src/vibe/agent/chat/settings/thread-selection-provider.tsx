"use client";

import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX, ReactNode } from "react";

import { useProviderAvailability } from "../../availability/env-availability-store";
import { NEW_MESSAGE_ID } from "../enum";
import { useChatBootContext } from "../hooks/context";
import { useChatNavigationStore } from "../hooks/use-chat-navigation-store";
import { ComposerSelectionContext, useChatSettings } from "./hooks";
import { ChatSettingsRepositoryClient } from "./repository-client";
import { useThreadSelection } from "./use-thread-selection";

export function ThreadSelectionProvider({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const user = useWidgetUser();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const availability = useProviderAvailability();
  const { initialSettingsData } = useChatBootContext();
  const { settings } = useChatSettings(user, logger, initialSettingsData);
  const threadId = useChatNavigationStore((state) => state.activeThreadId);
  const rootFolderId = useChatNavigationStore(
    (state) => state.currentRootFolderId,
  );
  const account =
    settings ?? ChatSettingsRepositoryClient.getDefaults(user, availability);
  const scope = useThreadSelection({
    threadId: threadId === NEW_MESSAGE_ID ? null : threadId,
    rootFolderId,
    account: { ...account, selectedModel: account.selectedModel ?? null },
    user,
    locale,
    logger,
  });
  return (
    <ComposerSelectionContext.Provider value={scope && { ...scope, account }}>
      {children}
    </ComposerSelectionContext.Provider>
  );
}
