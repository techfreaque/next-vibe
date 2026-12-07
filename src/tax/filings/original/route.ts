import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import { FilingsRepository } from "../repository";
import definition from "./definition";

export const { GET, tools } = endpointsHandler({
  endpoint: definition,
  [Methods.GET]: {
    handler: ({ data, user, platform, logger, locale }) =>
      FilingsRepository.original(data, user, platform, logger, locale),
  },
});
