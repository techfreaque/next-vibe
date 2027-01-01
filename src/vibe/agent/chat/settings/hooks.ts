/**
 * Chat Settings Hook
 * Handles settings storage with localStorage for non-authenticated users and API for authenticated users
 */

"use client";

import { useTranslation } from "next-vibe/core/i18n/core/client";
import type { ErrorResponseType } from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import {
  sendOrLeaveToNextPage,
  takeWriteOfLastPage,
} from "next-vibe/unified-ui/hooks/next-page-write";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import {
  createContext,
  startTransition,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import type { ChatModelId } from "../../ai-stream/models";
import { getAudioQueue } from "../../ai-stream/stream/hooks/audio-queue";
import type { ViewModeValue } from "../enum";
import { useModelSelectorState } from "../hooks/model-selector-state";
import type {
  ChatSettingsGetResponseOutput,
  ChatSettingsUpdateRequestOutput,
} from "./definition";
import settingsDefinition from "./definition";
import type { ComposerSelectionScope } from "./use-thread-selection";

export const ComposerSelectionContext = createContext<
  (ComposerSelectionScope & { account: ChatSettingsGetResponseOutput }) | null
>(null);

/**
 * Why the composer has no model, as one sentence for the picker; null while it
 * has one. Its value comes from `useModelChoice`.
 */
export const ModelChoiceContext = createContext<string | null>(null);

interface UseChatSettingsReturn {
  settings: ChatSettingsGetResponseOutput | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  /** Resolves with the error when the save failed (cache already rolled back), else null. */
  updateSettings: (
    updates: Partial<ChatSettingsUpdateRequestOutput>,
  ) => Promise<ErrorResponseType | null>;
  // Convenience setters
  setActiveFavorite: (
    favoriteId: string,
    skillId: string,
    modelId: ChatModelId,
  ) => void;
  setTTSAutoplay: (autoplay: boolean) => void;
  setViewMode: (mode: typeof ViewModeValue) => void;
}

/**
 * Hook for managing chat settings
 * - Authenticated users: server storage via API
 * - Non-authenticated users: localStorage with callbacks
 */
export function useChatSettings(
  user: JwtPayloadType,
  logger: EndpointLogger,
  /** SSR-prefetched settings - pre-populates React Query cache, skips initial fetch */
  initialData?: ChatSettingsGetResponseOutput | null,
): UseChatSettingsReturn {
  const { locale } = useTranslation();
  const composer = useContext(ComposerSelectionContext);
  const modelChoice = useContext(ModelChoiceContext);
  const isAuthenticated = useMemo(
    () => user !== undefined && !user.isPublic,
    [user],
  );
  const endpointOptions = useMemo(
    () => ({
      read: {
        queryOptions: {
          enabled: true,
          refetchOnWindowFocus: false,
        },
        initialData: initialData ?? undefined,
      },
    }),
    [initialData],
  );

  // Set up endpoint - automatically uses client routes for public users
  const endpoint = useEndpoint(
    settingsDefinition,
    endpointOptions,
    logger,
    user,
  );

  // The page can apply a linked model to the shared cache before the composer
  // hydrates. Match the settings that produced its HTML on the first render,
  // then switch to the live cache as a transition: a sync update here could
  // reach lazy widgets still loading and replace their HTML with fallbacks.
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    startTransition(() => {
      setHydrated(true);
    });
  }, []);
  const accountSettings =
    !hydrated && initialData ? initialData : (endpoint.read?.data ?? null);

  const selected = composer
    ? { ...(accountSettings ?? composer.account), ...composer.selection }
    : accountSettings;
  const settings =
    selected && modelChoice !== null
      ? { ...selected, selectedModel: null }
      : selected;

  // Saves to the account (API) or, for a guest, to localStorage.
  const saveSettings = useCallback(
    async (
      updates: Partial<ChatSettingsUpdateRequestOutput>,
    ): Promise<ErrorResponseType | null> => {
      // Optimistic update: immediately update cache with submitted values
      apiClient.updateEndpointData(
        settingsDefinition.GET,
        logger,
        (oldData) => {
          if (!oldData?.success) {
            return oldData;
          }

          return {
            success: true,
            data: {
              ...oldData.data,
              ...updates,
            },
          };
        },
      );
      if (updates.selectedModel) {
        useModelSelectorState.getState().notePick();
      }

      // Send ONLY the changed fields, straight to the endpoint. Submitting
      // the shared create form sent every field it held, so a stale value
      // (or a reset racing a second quick toggle) re-sent
      // `dreamerEnabled: true` with an unrelated change and the off state
      // never stuck. The server treats absent fields as "leave as is".
      const result = await sendOrLeaveToNextPage(
        "chat-settings",
        user.isPublic ? user.leadId : user.id,
        updates,
        logger,
        (retry) =>
          apiClient.mutate(
            settingsDefinition.POST,
            logger,
            user,
            updates,
            undefined,
            locale,
            { retryPreRequestTransport: retry },
          ),
      );
      const error = result.success ? null : result;
      if (error) {
        // Roll back the optimistic update: never leave a toggle "on" that
        // the server did not save.
        await apiClient.refetchEndpoint(settingsDefinition.GET, logger);
      }
      return error;
    },
    [logger, user, locale],
  );

  useEffect(() => {
    const left = takeWriteOfLastPage("chat-settings", user, logger);
    const updates = settingsDefinition.POST.requestSchema.safeParse(left);
    if (updates.success) {
      void saveSettings(updates.data);
    }
  }, [logger, saveSettings, user]);

  // A chat keeps its own model and skill; everything else is the account's.
  const updateSettings = useCallback(
    async (
      updates: Partial<ChatSettingsUpdateRequestOutput>,
    ): Promise<ErrorResponseType | null> => {
      const { activeFavoriteId, selectedSkill, selectedModel, ...preferences } =
        updates;
      if (
        !composer ||
        (activeFavoriteId === undefined &&
          selectedSkill === undefined &&
          selectedModel === undefined)
      ) {
        return saveSettings(updates);
      }
      const error = await composer.select({
        activeFavoriteId:
          activeFavoriteId === undefined
            ? composer.selection.activeFavoriteId
            : activeFavoriteId,
        selectedSkill: selectedSkill ?? composer.selection.selectedSkill,
        selectedModel: selectedModel ?? composer.selection.selectedModel,
      });
      return error || Object.keys(preferences).length === 0
        ? error
        : saveSettings(preferences);
    },
    [composer, saveSettings],
  );

  const setTTSAutoplay = useCallback(
    (autoplay: boolean) => {
      if (autoplay) {
        getAudioQueue(logger).primeForGesture();
      }
      void updateSettings({ ttsAutoplay: autoplay });
    },
    [logger, updateSettings],
  );

  const setViewMode = useCallback(
    (mode: typeof ViewModeValue) => {
      void updateSettings({ viewMode: mode });
    },
    [updateSettings],
  );

  const setActiveFavorite = useCallback(
    (favoriteId: string, skillId: string, modelId: ChatModelId) => {
      void updateSettings({
        activeFavoriteId: favoriteId,
        selectedSkill: skillId,
        selectedModel: modelId,
      });
    },
    [updateSettings],
  );

  return {
    settings,
    isLoading: endpoint.read?.isLoading ?? false,
    isAuthenticated,
    updateSettings,
    setActiveFavorite,
    setTTSAutoplay,
    setViewMode,
  };
}
