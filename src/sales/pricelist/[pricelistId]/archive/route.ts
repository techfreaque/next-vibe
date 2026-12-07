/**
 * Pricelist Archive Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { PricelistArchiveRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    handler: ({ urlPathParams, user, logger, locale }) =>
      PricelistArchiveRepository.archivePricelist(
        user.id,
        urlPathParams.pricelistId,
        logger,
        locale,
      ),
  },
});
