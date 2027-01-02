"use client";

import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ErrorResponseType } from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { useToast } from "next-vibe/ui/hooks/use-toast";
import { storage } from "next-vibe/ui/lib/storage";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { useCallback, useEffect, useRef, useState } from "react";
import { create } from "zustand";

import type { ChatModelId } from "../../ai-stream/models";
import { getClientAvailability } from "../../availability/env-availability-state";
import { useChatFavorites } from "../../skills/favorites/hooks/hooks";
import { useChatStore } from "../hooks/store";
import { getIncognitoThread } from "../incognito/storage";
import threadById, {
  type ThreadGetResponseOutput,
} from "../threads/[threadId]/definition";
import messagesByThread from "../threads/[threadId]/messages/definition";
import { ChatThreadByIdRepositoryClient } from "../threads/[threadId]/repository-client";
import { ChatSettingsRepositoryClient } from "./repository-client";
import {
  type ChatSelection,
  composerSelectionSchema,
  ownsComposerSelection,
  resolveComposerSelection,
  shouldVerifyIncognitoThreadBeforePatch,
  usesBrowserComposerSelection,
} from "./thread-selection";

interface PendingSelection {
  selection: ChatSelection;
  save: Promise<ErrorResponseType | null>;
}

// The composer and inline message editors share picks and their pending saves.
const useComposerSelections = create<{
  local: Record<string, ChatSelection | null | undefined>;
  pending: Record<string, PendingSelection | undefined>;
}>(() => ({ local: {}, pending: {} }));

export interface ComposerSelectionScope {
  selection: ChatSelection;
  ready: boolean;
  pendingSave: Promise<ErrorResponseType | null> | undefined;
  /**
   * Resolves once the thread's own choice is read. Until then `selection`
   * holds no model, which does not mean that none was picked.
   */
  whenKnown: () => Promise<void>;
  select: (selection: ChatSelection) => Promise<ErrorResponseType | null>;
  selectFavorite: (favorite: {
    id: string;
    skillId: string;
    modelId: ChatModelId | null;
  }) => Promise<ErrorResponseType | null>;
}

export function useThreadSelection(params: {
  threadId: string | null;
  rootFolderId: DefaultFolderId;
  account: ChatSelection;
  user: JwtPayloadType;
  logger: EndpointLogger;
  locale: CountryLanguage;
}): ComposerSelectionScope | null {
  const { threadId, rootFolderId, account, user, logger, locale } = params;
  const { toast } = useToast();
  const urlPathParams = { threadId: threadId ?? "" };
  const requestData = { rootFolderId };
  const incognito = rootFolderId === DefaultFolderId.INCOGNITO;
  const identity = user.isPublic ? user.leadId : user.id;
  const scopeKey = threadId ? `chat-composer:${identity}:${threadId}` : null;
  const provisional = useChatStore(
    (state) => threadId !== null && state.pendingNewThreadIds.has(threadId),
  );
  // A thread this tab already knows was deleted (locally or via a `gone` 404)
  // must not fire `threadById.GET` again (prod b0W3c1W776mVdpyM).
  const isDeleted = useChatStore(
    (state) => threadId !== null && state.deletedThreadIds.has(threadId),
  );
  // Use the browser snapshot itself so a delete or account change between an
  // existence check and a second read cannot turn it into a false start.
  const [incognitoLookup, setIncognitoLookup] = useState<{
    scopeKey: string;
    thread: ThreadGetResponseOutput | null;
  } | null>(null);
  useEffect(() => {
    if (!incognito || !threadId || !scopeKey || provisional || isDeleted) {
      return undefined;
    }
    let current = true;
    void ChatThreadByIdRepositoryClient.getThread(
      threadId,
      logger,
      locale,
    ).then((stored) => {
      if (current) {
        setIncognitoLookup({
          scopeKey,
          thread: stored.success ? stored.data : null,
        });
      }
      return undefined;
    });
    return (): void => {
      current = false;
    };
  }, [incognito, isDeleted, locale, logger, provisional, scopeKey, threadId]);
  const localThread =
    incognitoLookup?.scopeKey === scopeKey ? incognitoLookup.thread : undefined;
  const thread = useEndpoint(
    threadById,
    {
      read: {
        urlPathParams: incognito ? { threadId: "" } : urlPathParams,
        initialState: requestData,
        queryOptions: {
          enabled: !!threadId && !provisional && !isDeleted && !incognito,
          refetchOnWindowFocus: true,
          onError: ({ error }) => {
            if (threadId && error.gone === true) {
              useChatStore.getState().markThreadDeleted(threadId);
            }
          },
        },
      },
    },
    logger,
    user,
  ).read;
  const details = incognito
    ? provisional || isDeleted
      ? undefined
      : (localThread ?? undefined)
    : thread?.isLoadingFresh
      ? undefined
      : thread?.data;
  const openRead = incognito ? undefined : details;
  useEffect(() => {
    if (threadId && openRead) {
      useChatStore.getState().applyThreadRead(threadId, openRead);
    }
  }, [threadId, openRead]);
  const owned =
    details !== undefined &&
    (incognito || ownsComposerSelection(user, details));
  const localKey =
    owned && usesBrowserComposerSelection(details.rootFolderId)
      ? scopeKey
      : null;
  const legacy =
    owned && details.defaultModel === null && details.defaultSkill === null;
  const messages = useEndpoint(
    messagesByThread,
    {
      read: {
        // Only an old thread without a saved choice reads its messages. Named
        // by its id, a switched-off read still follows the thread's cache and
        // rendered the composer for every piece of a streaming answer.
        urlPathParams: legacy ? urlPathParams : { threadId: "" },
        initialState: requestData,
        queryOptions: { enabled: legacy, staleTime: Infinity },
      },
    },
    logger,
    user,
  ).read;
  const { favorites, endpoint: favoritesEndpoint } = useChatFavorites(logger, {
    activeFavoriteId: account.activeFavoriteId,
  });

  const local = useComposerSelections((choices) =>
    scopeKey ? choices.local[scopeKey] : undefined,
  );
  const pending = useComposerSelections((choices) =>
    scopeKey ? choices.pending[scopeKey] : undefined,
  );

  useEffect(() => {
    if (!localKey || local !== undefined) {
      return undefined;
    }
    let current = true;
    void storage.getItem(localKey, logger).then((value) => {
      if (!current) {
        return undefined;
      }
      let selection: ChatSelection | null = null;
      if (value) {
        try {
          selection =
            composerSelectionSchema.safeParse(JSON.parse(value)).data ?? null;
        } catch (error) {
          logger.error(
            "Could not read the saved thread selection",
            parseError(error),
          );
        }
      }
      useComposerSelections.setState((choices) =>
        choices.local[localKey] === undefined
          ? { local: { ...choices.local, [localKey]: selection } }
          : choices,
      );
      return undefined;
    });
    return (): void => {
      current = false;
    };
  }, [localKey, local, logger]);

  const threadReadFailed = incognito
    ? localThread === null
    : thread?.response?.success === false;
  const waiting =
    (!provisional &&
      !isDeleted &&
      !threadReadFailed &&
      details === undefined) ||
    (legacy &&
      (!messages?.response ||
        messages.isLoadingFresh ||
        favoritesEndpoint.read?.isLoadingFresh)) ||
    (!!localKey && local === undefined);
  const isWaiting = useRef(waiting);
  const onKnown = useRef<(() => void)[]>([]);
  useEffect(() => {
    isWaiting.current = waiting;
    if (!waiting) {
      for (const resolve of onKnown.current.splice(0)) {
        resolve();
      }
    }
  }, [waiting]);
  const whenKnown = useCallback(
    (): Promise<void> =>
      new Promise((resolve) => {
        if (isWaiting.current) {
          onKnown.current.push(resolve);
        } else {
          resolve();
        }
      }),
    [],
  );
  const unreadLegacy = legacy && messages?.response?.success === false;
  const selection =
    pending?.selection ??
    (!owned || localKey ? local : null) ??
    (waiting || unreadLegacy
      ? { ...account, selectedModel: null }
      : owned
        ? resolveComposerSelection({
            thread: details,
            account,
            messages:
              messages?.data?.messages.filter(
                (message) => message.threadId === threadId,
              ) ?? [],
            favorites,
          })
        : account);

  const writeRoot = owned ? details.rootFolderId : null;
  const select = useCallback<ComposerSelectionScope["select"]>(
    async (chosen) => {
      if (!threadId || !scopeKey) {
        return null;
      }
      if (!writeRoot) {
        // Viewers can choose what they send without changing the owner or their account.
        useComposerSelections.setState((choices) => ({
          local: { ...choices.local, [scopeKey]: chosen },
        }));
        return null;
      }
      const earlier = useComposerSelections.getState().pending[scopeKey]?.save;
      const save = async (): Promise<ErrorResponseType | null> => {
        await earlier;
        if (localKey) {
          await storage.setItem(localKey, JSON.stringify(chosen), logger);
          useComposerSelections.setState((choices) => ({
            local: { ...choices.local, [localKey]: chosen },
          }));
          return null;
        }
        const defaults = {
          defaultModel: chosen.selectedModel,
          defaultSkill: chosen.selectedSkill,
          defaultFavoriteId: chosen.activeFavoriteId,
        };
        if (useChatStore.getState().deletedThreadIds.has(threadId)) {
          return null;
        }
        if (
          shouldVerifyIncognitoThreadBeforePatch(writeRoot) &&
          !(await getIncognitoThread(threadId, logger))
        ) {
          useChatStore.getState().markThreadDeleted(threadId);
          return null;
        }
        const result = await apiClient.mutate(
          threadById.PATCH,
          logger,
          user,
          { rootFolderId: writeRoot, ...defaults },
          { threadId },
          locale,
        );
        if (!result.success) {
          toast({ title: result.message, variant: "destructive" });
          return result;
        }
        if (incognito) {
          setIncognitoLookup((current) =>
            current?.scopeKey === scopeKey && current.thread
              ? { scopeKey, thread: { ...current.thread, ...defaults } }
              : current,
          );
        } else {
          apiClient.updateEndpointData(
            threadById.GET,
            logger,
            (old) =>
              old?.success
                ? { ...old, data: { ...old.data, ...defaults } }
                : old,
            { urlPathParams: { threadId } },
          );
        }
        return null;
      };
      const saved = save();
      useComposerSelections.setState((choices) => ({
        pending: {
          ...choices.pending,
          [scopeKey]: { selection: chosen, save: saved },
        },
      }));
      try {
        return await saved;
      } finally {
        useComposerSelections.setState((choices) => {
          if (choices.pending[scopeKey]?.save !== saved) {
            return choices;
          }
          const remaining = { ...choices.pending };
          delete remaining[scopeKey];
          return { pending: remaining };
        });
      }
    },
    [
      threadId,
      scopeKey,
      writeRoot,
      localKey,
      logger,
      user,
      locale,
      toast,
      incognito,
    ],
  );
  const selectFavorite = useCallback<ComposerSelectionScope["selectFavorite"]>(
    (favorite) =>
      select({
        activeFavoriteId: favorite.id,
        selectedSkill: favorite.skillId,
        selectedModel:
          favorite.modelId ??
          ChatSettingsRepositoryClient.resolveVariantModelId({
            favoriteId: favorite.id,
            skillId: favorite.skillId,
            user,
            availability: getClientAvailability(),
          }),
      }),
    [select, user],
  );

  return threadId && scopeKey
    ? {
        selection,
        ready: !waiting && !provisional && !pending,
        pendingSave: pending?.save,
        whenKnown,
        select,
        selectFavorite,
      }
    : null;
}
