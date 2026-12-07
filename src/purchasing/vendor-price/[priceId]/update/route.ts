/**
 * Vendor Price Update Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { VendorPriceUpdateRepository } from "./repository";

export const { PATCH, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.PATCH]: {
    email: undefined,
    handler: ({ data, urlPathParams, user, logger, locale }) =>
      VendorPriceUpdateRepository.updatePrice(
        urlPathParams.priceId,
        user.id,
        data,
        logger,
        locale,
      ),
  },
});
