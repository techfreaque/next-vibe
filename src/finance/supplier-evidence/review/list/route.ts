import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import endpoint from "./definition";
import { SupplierDocumentReviewListRepository } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint,
  [Methods.GET]: {
    handler: ({ data, user, locale, logger }) =>
      SupplierDocumentReviewListRepository.list(user.id, data, logger, locale),
  },
});
