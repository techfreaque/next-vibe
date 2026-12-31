/**
 * Shared favorites query for the composer and other chat surfaces.
 * The endpoint uses account storage for signed-in users and browser storage
 * for guests, including in the incognito chat folder.
 */

"use client";

import type { EndpointLogger } from "next-vibe/logger/types";
import { useWidgetUser } from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import {
  useEndpoint,
  type UseEndpointOptions,
} from "next-vibe/unified-ui/hooks/use-endpoint";
import { useMemo } from "react";

import favoriteDefinition, {
  type FavoriteGetResponseOutput,
} from "../[id]/definition";
import favoritesDefinition, { type FavoriteCard } from "../definition";
import { findSlot } from "../slot-rule";

export interface UseChatFavoritesReturn {
  favorites: FavoriteCard[];
  activeFavoriteId: string | null;
  isInitialLoading: boolean;
  isAuthenticated: boolean;
  endpoint: ReturnType<typeof useEndpoint<typeof favoritesDefinition>>;
}

/**
 * Hook for managing chat favorites
 * - Authenticated users: server storage via API
 * - Non-authenticated users: localStorage via callbacks
 * Optional params allow usage outside ChatProvider (e.g. ai-run widget)
 */
export function useChatFavorites(
  logger: EndpointLogger,
  overrides: {
    activeFavoriteId: string | null;
    subscribeToEvents?: boolean;
  },
): UseChatFavoritesReturn {
  const user = useWidgetUser();
  const activeFavoriteId = overrides?.activeFavoriteId ?? null;
  const subscribeToEvents = overrides.subscribeToEvents ?? false;
  const isAuthenticated = useMemo(
    () => user !== undefined && !user.isPublic,
    [user],
  );

  const endpointOptions: UseEndpointOptions<typeof favoritesDefinition> =
    useMemo(
      () =>
        ({
          subscribeToEvents,
          read: {
            queryOptions: {
              enabled: user !== undefined,
              refetchOnWindowFocus: true,
              staleTime: 0,
            },
          },
        }) satisfies UseEndpointOptions<typeof favoritesDefinition>,
      [subscribeToEvents, user],
    );

  const endpoint = useEndpoint(
    favoritesDefinition,
    endpointOptions,
    logger,
    user,
  );

  // Extract favorites from flat array
  const favorites = useMemo(() => {
    return endpoint.read?.data?.favorites ?? [];
  }, [endpoint.read?.data]);

  return {
    favorites,
    activeFavoriteId,
    isInitialLoading: !endpoint.read?.data,
    isAuthenticated,
    endpoint,
  };
}

/**
 * The full settings of the favorite an account or a chat has in use. The list
 * says first whether that favorite is saved, so an id without one is never
 * asked for. Guests get none: theirs live in the browser.
 */
export function useSavedFavorite(
  favoriteId: string | null | undefined,
  logger: EndpointLogger,
): FavoriteGetResponseOutput | undefined {
  const user = useWidgetUser();
  const { favorites } = useChatFavorites(logger, { activeFavoriteId: null });
  const savedId = user.isPublic
    ? undefined
    : findSlot(favorites, favoriteId)?.id;
  return useApiQuery({
    endpoint: favoriteDefinition.GET,
    urlPathParams: { id: savedId ?? "" },
    logger,
    user,
    options: { enabled: savedId !== undefined },
  }).data;
}
