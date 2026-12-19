/**
 * Favorites Batch-Create API Route Handler
 */

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { FavoritesCreateBatchRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    handler: ({ data, user, logger, t, locale }) =>
      FavoritesCreateBatchRepository.createFavorites(
        data,
        user,
        logger,
        t,
        locale,
      ),
  },
});
