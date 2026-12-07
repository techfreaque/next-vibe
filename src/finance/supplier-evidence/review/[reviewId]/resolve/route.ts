import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import endpoint from "./definition";
import { SupplierDocumentReviewResolveRepository } from "./repository";

export const { GET, POST, tools } = endpointsHandler({
  endpoint,
  [Methods.GET]: {
    handler: ({ data, urlPathParams, user, locale, logger }) =>
      SupplierDocumentReviewResolveRepository.get(
        user.id,
        urlPathParams,
        data,
        logger,
        locale,
      ),
  },
  [Methods.POST]: {
    handler: ({ data, urlPathParams, user, locale, logger, platform }) =>
      SupplierDocumentReviewResolveRepository.resolve(
        user.id,
        urlPathParams,
        data,
        logger,
        locale,
        platform,
      ),
  },
});
