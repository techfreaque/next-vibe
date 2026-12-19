/**
 * Favorites Batch-Create Client-Side Route Handler
 * Mirrors route.ts with the client repository (localStorage) so a guest's
 * onboarding adds every favorite in one write.
 */

import { Methods } from "next-vibe/core/definition/enums";
import { clientEndpointsHandler } from "next-vibe/core/route/client-multi";

import { ChatFavoritesRepositoryClient } from "../repository-client";
import definitions from "./definition";

export const { POST } = clientEndpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    handler: ({ data, logger, locale }) =>
      ChatFavoritesRepositoryClient.createFavorites(
        data.favorites,
        logger,
        locale,
      ),
  },
});
