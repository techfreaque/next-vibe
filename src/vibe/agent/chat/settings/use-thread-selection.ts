/**
 * Keeps the composer's model/skill selection per thread (see thread-selection.ts).
 * Mounted by the thread view (ChatMessages, which holds the open thread's
 * messages) and the new-chat view (ChatEmptyState), shared by web and native.
 */

"use client";

import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ErrorResponseType } from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { useEffect, useRef } from "react";

import { type ChatModelId, isRetiredChatModel } from "../../ai-stream/models";
import { useChatFavorites } from "../../skills/favorites/hooks/hooks";
import { useChatStore } from "../hooks/store";
import type { ChatSettingsUpdateRequestOutput } from "./definition";
import { useChatSettings } from "./hooks";
import { ChatSettingsRepositoryClient } from "./repository-client";
import {
  type ChatSelection,
  planThreadSelection,
  type SelectionSourceMessage,
  type ThreadSelectionCursor,
  toChatSelection,
} from "./thread-selection";

const isUsableModel = (modelId: ChatModelId): boolean =>
  !isRetiredChatModel(modelId);

async function applySelection(params: {
  selection: ChatSelection;
  updateSettings: (
    updates: Partial<ChatSettingsUpdateRequestOutput>,
  ) => Promise<ErrorResponseType | null>;
  logger: EndpointLogger;
  locale: CountryLanguage;
  user: JwtPayloadType;
}): Promise<void> {
  const { selection, updateSettings, logger, locale, user } = params;
  if (selection.activeFavoriteId) {
    await ChatSettingsRepositoryClient.selectFavorite({
      favoriteId: selection.activeFavoriteId,
      modelId: selection.selectedModel,
      skillId: selection.selectedSkill,
      logger,
      locale,
      user,
    });
    return;
  }
  const error = await updateSettings({
    activeFavoriteId: null,
    selectedSkill: selection.selectedSkill,
    ...(selection.selectedModel && { selectedModel: selection.selectedModel }),
  });
  if (error) {
    logger.error("Thread selection: restoring the skill and model failed", {
      selectedSkill: selection.selectedSkill,
      selectedModel: selection.selectedModel,
      errorMessage: error.message,
    });
  }
}

export function useThreadSelection(params: {
  /** The open thread, null on the new-chat view. */
  threadId: string | null;
  rootFolderId: DefaultFolderId;
  /** The open thread's loaded messages, undefined until they load. */
  messages:
    | readonly (SelectionSourceMessage & { threadId: string })[]
    | undefined;
  user: JwtPayloadType;
  logger: EndpointLogger;
  locale: CountryLanguage;
}): void {
  const { threadId, rootFolderId, messages, user, logger, locale } = params;
  // The live settings cache, never the page-load snapshot: a view mounted
  // later first renders the boot settings, which would read as the default.
  const { settings, updateSettings } = useChatSettings(user, logger);
  const { favorites, endpoint: favoritesEndpoint } = useChatFavorites(logger, {
    activeFavoriteId: settings?.activeFavoriteId ?? null,
  });
  const favoritesLoading = favoritesEndpoint.read?.isLoading ?? false;
  const threadUserId = useChatStore((s) =>
    threadId ? (s.threads[threadId]?.userId ?? null) : null,
  );
  // Another member's thread (public feed, shared link): its skill is theirs,
  // so opening it never changes the viewer's selection.
  const ownThread =
    rootFolderId === DefaultFolderId.PRIVATE ||
    rootFolderId === DefaultFolderId.INCOGNITO ||
    (!user.isPublic && threadUserId === user.id);

  const cursorRef = useRef<ThreadSelectionCursor>({
    restoredFor: null,
    observed: null,
  });

  useEffect(() => {
    if (!settings) {
      return;
    }
    // Wait for this thread's own messages: a key change briefly keeps the
    // previous thread's list on screen.
    const threadMessages =
      messages === undefined ||
      favoritesLoading ||
      messages.some((message) => message.threadId !== threadId)
        ? undefined
        : messages;
    const current = toChatSelection(settings);
    const { cursor, apply } = planThreadSelection({
      cursor: cursorRef.current,
      threadId,
      ownThread,
      messages: threadMessages,
      favorites,
      current,
      isUsableModel,
    });
    cursorRef.current = cursor;
    if (!apply) {
      return;
    }
    logger.debug("Thread selection: restoring", {
      threadId,
      from: current.selectedSkill,
      to: apply.selectedSkill,
      model: apply.selectedModel,
    });
    void applySelection({
      selection: apply,
      updateSettings,
      logger,
      locale,
      user,
    });
  }, [
    threadId,
    ownThread,
    messages,
    favorites,
    favoritesLoading,
    settings,
    updateSettings,
    user,
    logger,
    locale,
  ]);
}
