import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definition from "./definition";
import { EcSalesRepository } from "./repository";

export const { GET, POST, tools } = endpointsHandler({
  endpoint: definition,
  [Methods.GET]: {
    handler: ({ data, user, logger, locale }) =>
      EcSalesRepository.report(data, user.id, logger, locale),
  },
  [Methods.POST]: {
    handler: ({ data, user, platform, logger, locale }) =>
      EcSalesRepository.filing(data, user.id, platform, logger, locale),
  },
});
