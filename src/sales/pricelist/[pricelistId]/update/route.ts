/**
 * Pricelist Update Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { PricelistUpdateRepository } from "./repository";

export const { PATCH, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.PATCH]: {
    handler: ({ data, urlPathParams, user, logger, locale }) =>
      PricelistUpdateRepository.updatePricelist(
        user.id,
        urlPathParams.pricelistId,
        data,
        logger,
        locale,
      ),
  },
});
