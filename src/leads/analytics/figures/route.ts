import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { LeadFiguresRepository } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    dbPool: "long-running",
    handler: ({ data, logger, locale, user, platform }) =>
      LeadFiguresRepository.read({ data, logger, locale, user, platform }),
  },
});
