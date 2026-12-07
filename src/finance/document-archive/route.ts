import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definition from "./definition";
import { ArchiveRepository } from "./repository";

export const { GET, POST, tools } = endpointsHandler({
  endpoint: definition,
  [Methods.GET]: {
    handler: ({ data, user, platform, locale, logger }) =>
      ArchiveRepository.list(data, {
        actor: user.id,
        platform,
        locale,
        logger,
      }),
  },
  [Methods.POST]: {
    handler: ({ data, user, platform, locale, logger }) =>
      ArchiveRepository.register(data, {
        actor: user.id,
        platform,
        locale,
        logger,
      }),
  },
});
