import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { YearEndRepository } from "./repository";

export const { GET, POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    email: undefined,
    handler: async ({ data, user, logger, locale }) =>
      await YearEndRepository.preview(data, user, logger, locale),
  },
  [Methods.POST]: {
    email: undefined,
    handler: async ({ data, user, logger, locale, platform }) =>
      await YearEndRepository.confirm(data, user, logger, locale, platform),
  },
});
