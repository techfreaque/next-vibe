/**
 * Pricelist Item Add Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { PricelistItemAddRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    handler: ({ data, urlPathParams, user, logger, locale }) =>
      PricelistItemAddRepository.addItem(
        user.id,
        urlPathParams.pricelistId,
        data,
        logger,
        locale,
      ),
  },
});
