import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import { ArchiveRepository } from "../repository";
import definition from "./definition";

export const { POST, tools } = endpointsHandler({
  endpoint: definition,
  [Methods.POST]: {
    handler: ({ data, user, platform, locale, logger }) =>
      ArchiveRepository.original(data, {
        actor: user.id,
        platform,
        locale,
        logger,
      }),
  },
});
