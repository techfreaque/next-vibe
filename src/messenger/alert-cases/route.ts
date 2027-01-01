import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import endpoints from "./definition";
import { AlertCasesRepository } from "./repository";

export const { GET, POST, tools } = endpointsHandler({
  endpoint: endpoints,
  [Methods.GET]: {
    email: undefined,
    handler: ({ data, locale, logger, t }) =>
      AlertCasesRepository.list(data, locale, logger, t),
  },
  [Methods.POST]: {
    email: undefined,
    handler: ({ data, logger, t }) =>
      AlertCasesRepository.close(data, logger, t),
  },
});
