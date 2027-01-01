import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definition from "./definition";
import { MoveInRepository } from "./repository";

export const { GET, POST, tools } = endpointsHandler({
  endpoint: definition,
  [Methods.GET]: {
    handler: ({ data, user, logger, locale }) =>
      MoveInRepository.list(user.id, data.companyId, logger, locale),
  },
  [Methods.POST]: {
    handler: ({ data, user, logger, locale }) =>
      MoveInRepository.run(user.id, data, logger, locale),
  },
});
