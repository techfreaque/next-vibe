import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { StudioDefaultsRepository } from "./repository";

export const { GET, POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    handler: ({ user, logger, t }) =>
      StudioDefaultsRepository.get(user, logger, t),
  },
  [Methods.POST]: {
    handler: ({ data, user, logger, t }) =>
      StudioDefaultsRepository.save(data, user, logger, t),
  },
});
