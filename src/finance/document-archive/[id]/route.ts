import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definition from "./definition";
import { ArchiveRecordRepository } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: definition,
  [Methods.GET]: {
    handler: ({ urlPathParams, data, user, platform, locale, logger }) =>
      ArchiveRecordRepository.get(urlPathParams.id, data.before, {
        actor: user.id,
        platform,
        locale,
        logger,
      }),
  },
});
