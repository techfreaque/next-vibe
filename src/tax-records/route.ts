import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definition from "./definition";
import { TaxRecordsRepository } from "./repository";

export const { GET, POST, tools } = endpointsHandler({
  endpoint: definition,
  [Methods.GET]: {
    handler: ({ data, user, logger, locale }) =>
      TaxRecordsRepository.list(data, user.id, logger, locale),
  },
  [Methods.POST]: {
    handler: ({ data, user, logger, locale }) =>
      TaxRecordsRepository.add(data, user.id, logger, locale),
  },
});
