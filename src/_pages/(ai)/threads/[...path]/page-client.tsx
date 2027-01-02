"use client";

import aiStreamDefinition from "next-vibe/agent/ai-stream/stream/definition";
import { useQueryPrefill } from "next-vibe/agent/ai-stream/stream/hooks/use-query-prefill";
import { ChatBootProvider } from "next-vibe/agent/chat/hooks/chat-boot-provider";
import { ChatNavigationProvider } from "next-vibe/agent/chat/hooks/chat-navigation-provider";
import { setIncognitoAccount } from "next-vibe/agent/chat/incognito/account";
import { useCollectChatPasses } from "next-vibe/agent/chat/incognito/use-collect-chat-passes";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import {
  usePathname,
  useSearchParams,
  useSilentHistory,
} from "next-vibe/ui/hooks/use-navigation";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import type { JSX } from "react";

import type { ThreadsPathPageData } from "./page";

export function ThreadsPageClient({
  locale,
  readAt,
  user,
  platform,
  creditsToUse,
  initialRootFolderId,
  initialSubFolderId,
  initialThreadId,
  sharedLinkThreadId,
  rootFolderPermissions,
  leafMessageId,
  initialFoldersData,
  initialThreadsData,
  initialMessagesData,
  initialPathData,
  initialSettingsData,
  initialSkillData,
  initialPublicFeedData,
  initialPublicConsent,
  initialFolderContentsData,
  initialSubFolderContentsData,
}: ThreadsPathPageData & { user: JwtPayloadType }): JSX.Element {
  const logger = useLogger();
  const history = useSilentHistory();
  const pathname = usePathname();
  const search = useSearchParams();
  // Before any child reads the browser's incognito chats.
  setIncognitoAccount(user);
  useCollectChatPasses(user, logger);
  // ?q=<text>&model=<id> pre-fill the composer / pick the model once
  // (model pages, shared prompt links)
  useQueryPrefill({
    activeThreadId: initialThreadId,
    rootFolderId: initialRootFolderId,
    subFolderId: initialSubFolderId,
    user,
    locale,
    initialSettings: initialSettingsData,
  });

  return (
    <ChatNavigationProvider
      browserHistory={{ ...history, routerLocation: `${pathname}?${search}` }}
      activeThreadId={initialThreadId}
      currentRootFolderId={initialRootFolderId}
      currentSubFolderId={initialSubFolderId}
      leafMessageId={initialPathData?.resolvedLeafMessageId ?? leafMessageId}
    >
      <ChatBootProvider
        readAt={readAt}
        activeThreadId={initialThreadId}
        currentRootFolderId={initialRootFolderId}
        currentSubFolderId={initialSubFolderId}
        sharedLinkThreadId={sharedLinkThreadId}
        initialCredits={creditsToUse}
        rootFolderPermissions={rootFolderPermissions}
        initialFoldersData={initialFoldersData}
        initialThreadsData={initialThreadsData}
        initialMessagesData={initialMessagesData}
        initialPathData={initialPathData}
        initialSettingsData={initialSettingsData}
        initialSkillData={initialSkillData}
        initialPublicFeedData={initialPublicFeedData}
        initialPublicConsent={initialPublicConsent}
        initialFolderContentsData={initialFolderContentsData}
        initialSubFolderContentsData={initialSubFolderContentsData}
        initialSubFolderId={initialSubFolderId}
      >
        <EndpointsPage
          logger={logger}
          endpoint={aiStreamDefinition}
          locale={locale}
          user={user}
          platform={platform}
          className="flex flex-col h-dvh w-full"
        />
      </ChatBootProvider>
    </ChatNavigationProvider>
  );
}
