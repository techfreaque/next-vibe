/**
 * Pricelist Item Remove Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { PricelistItemRemoveRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    handler: ({ urlPathParams, user, logger, locale }) =>
      PricelistItemRemoveRepository.removeItem(
        user.id,
        urlPathParams.pricelistId,
        urlPathParams.itemId,
        logger,
        locale,
      ),
  },
});
