import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { CortexOverviewRepository } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    email: undefined,
    handler: ({ data, user, locale, platform, logger, t }) =>
      CortexOverviewRepository.open(
        data,
        { user, locale, platform },
        logger,
        t,
      ),
  },
});
