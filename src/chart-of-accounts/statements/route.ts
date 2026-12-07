import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { StatementsRepository } from "./repository";

export const { GET, POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    handler: ({ data, user, platform, logger, locale }) =>
      StatementsRepository.prepare(data, user, platform, logger, locale),
  },
  [Methods.POST]: {
    handler: ({ data, user, platform, logger, locale }) =>
      StatementsRepository.export(data, user, platform, logger, locale),
  },
});
