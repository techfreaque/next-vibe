import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { SystemMailRepository } from "./repository";

export const { GET, POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    email: undefined,
    handler: () => SystemMailRepository.read(),
  },
  [Methods.POST]: {
    email: undefined,
    handler: ({ data, user, logger, t }) =>
      SystemMailRepository.save(data, user, logger, t),
  },
});
